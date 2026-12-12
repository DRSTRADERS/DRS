import { prisma } from '@/lib/prisma'

export interface SendSmsParams {
  phone: string
  message: string
  route?: 'otp' | 'q' | 'dlt'
  senderId?: string
}

export async function getSmsConfig() {
  try {
    const settings = await prisma.siteSettings.findMany({
      where: {
        key: {
          in: [
            'fast2sms_api_key',
            'twilio_account_sid',
            'twilio_auth_token',
            'twilio_phone_number',
            'notifications_simulation_mode',
          ],
        },
      },
    })
    const map = Object.fromEntries(settings.map((s) => [s.key, s.value]))

    const fast2smsKey = map.fast2sms_api_key || process.env.FAST2SMS_API_KEY || ''
    const twilioSid = map.twilio_account_sid || process.env.TWILIO_ACCOUNT_SID || ''
    const twilioToken = map.twilio_auth_token || process.env.TWILIO_AUTH_TOKEN || ''
    const twilioPhone = map.twilio_phone_number || process.env.TWILIO_PHONE_NUMBER || ''

    const isFast2sms = Boolean(fast2smsKey && !fast2smsKey.includes('your_fast2sms'))
    const isTwilio = Boolean(twilioSid && twilioToken && twilioPhone && !twilioSid.includes('your_twilio'))
    const isConfigured = isFast2sms || isTwilio
    const isSimulation = map.notifications_simulation_mode === 'true' || !isConfigured

    return {
      fast2smsKey,
      twilioSid,
      twilioToken,
      twilioPhone,
      isFast2sms,
      isTwilio,
      isConfigured,
      isSimulation,
    }
  } catch {
    const fast2smsKey = process.env.FAST2SMS_API_KEY || ''
    const twilioSid = process.env.TWILIO_ACCOUNT_SID || ''
    const isConfigured = Boolean(fast2smsKey || twilioSid)
    return {
      fast2smsKey,
      twilioSid,
      twilioToken: process.env.TWILIO_AUTH_TOKEN || '',
      twilioPhone: process.env.TWILIO_PHONE_NUMBER || '',
      isFast2sms: Boolean(fast2smsKey),
      isTwilio: Boolean(twilioSid),
      isConfigured,
      isSimulation: !isConfigured,
    }
  }
}

export function isSmsConfigured(): boolean {
  return !!(
    (process.env.FAST2SMS_API_KEY && !process.env.FAST2SMS_API_KEY.includes('your_fast2sms')) ||
    (process.env.TWILIO_ACCOUNT_SID && !process.env.TWILIO_ACCOUNT_SID.includes('your_twilio'))
  )
}

export function getSmsProvider(): string {
  if (process.env.FAST2SMS_API_KEY && !process.env.FAST2SMS_API_KEY.includes('your_fast2sms')) return 'Fast2SMS'
  if (process.env.TWILIO_ACCOUNT_SID) return 'Twilio'
  return 'Simulated / Ready'
}

export function sanitizeSmsPhone(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, '')
  return digits.slice(-10) // 10 digit Indian mobile number
}

/**
 * Dispatch SMS message across configured gateways or in Smart Simulation mode
 */
export async function sendSms({
  phone,
  message,
  route = 'q',
}: SendSmsParams): Promise<{ success: boolean; provider?: string; messageId?: string; simulated?: boolean; error?: string }> {
  const cleanPhone = sanitizeSmsPhone(phone)
  if (cleanPhone.length < 10) {
    return { success: false, error: 'Invalid phone number format. Must be at least 10 digits.' }
  }

  const config = await getSmsConfig()

  // 1. Fast2SMS live dispatch
  if (config.isFast2sms && !config.isSimulation) {
    try {
      const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          'authorization': config.fast2smsKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          route: route === 'otp' ? 'otp' : 'q',
          message,
          language: 'english',
          flash: 0,
          numbers: cleanPhone,
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (res.ok && data.return) {
        return { success: true, provider: 'Fast2SMS', messageId: data.request_id }
      }
      console.error('[SMS] Fast2SMS error:', data)
      return {
        success: false,
        provider: 'Fast2SMS',
        error: data?.message || 'Fast2SMS rejected the SMS request',
      }
    } catch (err: any) {
      console.error('[SMS] Fast2SMS exception:', err)
      return {
        success: false,
        provider: 'Fast2SMS',
        error: err?.message || 'Fast2SMS connection failed',
      }
    }
  }

  // 2. Twilio live dispatch
  if (config.isTwilio && !config.isSimulation) {
    try {
      const auth = Buffer.from(`${config.twilioSid}:${config.twilioToken}`).toString('base64')
      const targetNumber = phone.startsWith('+') ? phone : `+91${cleanPhone}`
      const body = new URLSearchParams({
        To: targetNumber,
        From: config.twilioPhone,
        Body: message,
      })

      const twilioRes = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${config.twilioSid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: body.toString(),
        }
      )

      const twilioData = await twilioRes.json().catch(() => ({}))
      if (twilioRes.ok) {
        return { success: true, provider: 'Twilio', messageId: twilioData.sid }
      }
      console.error('[SMS] Twilio error:', twilioData)
      return {
        success: false,
        provider: 'Twilio',
        error: twilioData?.message || 'Twilio rejected the SMS request',
      }
    } catch (err: any) {
      console.error('[SMS] Twilio exception:', err)
      return {
        success: false,
        provider: 'Twilio',
        error: err?.message || 'Twilio connection failed',
      }
    }
  }

  // 3. Smart Simulation Mode (Logs message cleanly when no live gateway is configured)
  console.log(`[SMS - Simulation Mode] Dispatched to ${cleanPhone}:\n"${message}"`)
  return {
    success: true,
    provider: 'Simulated Gateway (Fast2SMS / Twilio Ready)',
    messageId: `sim_sms_${Date.now()}`,
    simulated: true,
  }
}

/**
 * Dispatch Security OTP SMS
 */
export async function sendOtpSms({
  phone,
  otp,
}: {
  phone: string
  otp: string
}): Promise<{ success: boolean; provider?: string; simulated?: boolean; error?: string }> {
  const cleanPhone = sanitizeSmsPhone(phone)
  if (cleanPhone.length < 10) {
    return { success: false, error: 'Invalid phone number format. Must be at least 10 digits.' }
  }
  const config = await getSmsConfig()

  if (config.isFast2sms && !config.isSimulation) {
    try {
      const url = `https://www.fast2sms.com/dev/bulkV2?authorization=${encodeURIComponent(config.fast2smsKey)}&route=otp&variables_values=${encodeURIComponent(otp)}&numbers=${cleanPhone}`
      const res = await fetch(url, { method: 'GET' })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.return) {
        return { success: true, provider: 'Fast2SMS' }
      }
      return {
        success: false,
        provider: 'Fast2SMS',
        error: data?.message || 'Fast2SMS OTP delivery failed',
      }
    } catch (err: any) {
      return {
        success: false,
        provider: 'Fast2SMS',
        error: err?.message || 'Fast2SMS OTP connection failed',
      }
    }
  }

  const msg = `DRS TRADERS: Your verification code is ${otp}. Valid for 10 minutes. Please do not share this code.`
  return sendSms({ phone, message: msg, route: 'q' })
}

/**
 * Dispatch Order Placed SMS
 */
export async function sendOrderPlacedSms({
  phone,
  orderNumber,
  total,
  customerName,
}: {
  phone: string
  orderNumber: string
  total: number
  customerName: string
}): Promise<{ success: boolean; provider?: string; simulated?: boolean; error?: string }> {
  const name = customerName.split(' ')[0] || 'Customer'
  const msg = `Hi ${name}, your order ${orderNumber} for Rs.${Math.round(total)} at DRS TRADERS is confirmed! Track live at: ${process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.in'}/track-order?orderId=${orderNumber}`
  return sendSms({ phone, message: msg, route: 'q' })
}

/**
 * Dispatch Order Shipped SMS
 */
export async function sendOrderShippedSms({
  phone,
  orderNumber,
  courierName,
  trackingNumber,
}: {
  phone: string
  orderNumber: string
  courierName?: string
  trackingNumber?: string
}): Promise<{ success: boolean; provider?: string; simulated?: boolean; error?: string }> {
  const courier = courierName || 'Courier'
  const awb = trackingNumber ? ` (AWB: ${trackingNumber})` : ''
  const msg = `DRS TRADERS: Order ${orderNumber} has been dispatched via ${courier}${awb}. Track: ${process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.in'}/track-order?orderId=${orderNumber}`
  return sendSms({ phone, message: msg, route: 'q' })
}

/**
 * Dispatch Order Delivered SMS
 */
export async function sendOrderDeliveredSms({
  phone,
  orderNumber,
}: {
  phone: string
  orderNumber: string
}): Promise<{ success: boolean; provider?: string; simulated?: boolean; error?: string }> {
  const msg = `DRS TRADERS: Order ${orderNumber} has been delivered! We hope you love your purchase. Rate us at: ${process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.in'}`
  return sendSms({ phone, message: msg, route: 'q' })
}
