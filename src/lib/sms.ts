/**
 * DRS TRADERS Multi-Gateway SMS Engine
 * Supports:
 *  1. Fast2SMS (Direct Indian Gateway with OTP & Quick Transactional routes)
 *  2. Twilio SMS (Global SMS delivery)
 */

export interface SendSmsParams {
  phone: string
  message: string
  route?: 'otp' | 'q' | 'dlt' // Fast2SMS routes: 'otp' (numbers/otp), 'q' (quick transactional)
  senderId?: string
}

export function isSmsConfigured(): boolean {
  return !!(
    process.env.FAST2SMS_API_KEY ||
    (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER)
  )
}

export function getSmsProvider(): 'fast2sms' | 'twilio' | 'none' {
  if (process.env.FAST2SMS_API_KEY) return 'fast2sms'
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
    return 'twilio'
  }
  return 'none'
}

/**
 * Clean phone number to 10-digit Indian standard or E.164
 */
export function sanitizeSmsPhone(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, '')
  return digits.slice(-10) // 10 digit Indian mobile number
}

/**
 * Dispatch generic SMS message across configured gateways
 */
export async function sendSms({
  phone,
  message,
  route = 'q',
}: SendSmsParams): Promise<{ success: boolean; provider?: string; messageId?: string; error?: string }> {
  const cleanPhone = sanitizeSmsPhone(phone)

  if (cleanPhone.length < 10) {
    return { success: false, error: 'Invalid phone number format' }
  }

  // 1. Primary: Fast2SMS (India High-Speed Gateway)
  if (process.env.FAST2SMS_API_KEY) {
    try {
      // POST payload to Fast2SMS Bulk V2
      const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          'authorization': process.env.FAST2SMS_API_KEY,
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

      const data = await res.json()
      if (data.return) {
        console.log(`[SMS] Fast2SMS dispatched successfully to ${cleanPhone} (Request ID: ${data.request_id})`)
        return { success: true, provider: 'Fast2SMS', messageId: data.request_id }
      } else {
        console.error('[SMS] Fast2SMS error response:', data)
        // If Fast2SMS failed, fall through to Twilio if available
      }
    } catch (err: any) {
      console.error('[SMS] Fast2SMS exception:', err)
    }
  }

  // 2. Secondary: Twilio SMS (Global Fallback)
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
    try {
      const auth = Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64')
      const targetNumber = phone.startsWith('+') ? phone : `+91${cleanPhone}`
      const body = new URLSearchParams({
        To: targetNumber,
        From: process.env.TWILIO_PHONE_NUMBER,
        Body: message,
      })

      const twilioRes = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: body.toString(),
        }
      )

      const twilioData = await twilioRes.json()
      if (twilioRes.ok) {
        console.log(`[SMS] Twilio dispatched SMS to ${targetNumber} (SID: ${twilioData.sid})`)
        return { success: true, provider: 'Twilio', messageId: twilioData.sid }
      } else {
        console.error('[SMS] Twilio error:', twilioData)
        return { success: false, provider: 'Twilio', error: twilioData?.message || 'Twilio delivery failed' }
      }
    } catch (err: any) {
      console.error('[SMS] Twilio exception:', err)
      return { success: false, error: err.message }
    }
  }

  // If no gateway is configured
  console.warn(`[SMS] No active SMS gateway configured. Simulated message to ${cleanPhone}: "${message}"`)
  return {
    success: false,
    error: 'SMS service gateway not configured. Please set FAST2SMS_API_KEY or TWILIO credentials in environment variables.',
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
}): Promise<{ success: boolean; provider?: string; error?: string }> {
  const cleanPhone = sanitizeSmsPhone(phone)

  // 1. Try Fast2SMS dedicated OTP route first
  if (process.env.FAST2SMS_API_KEY) {
    try {
      const url = `https://www.fast2sms.com/dev/bulkV2?authorization=${process.env.FAST2SMS_API_KEY}&route=otp&variables_values=${otp}&numbers=${cleanPhone}`
      const res = await fetch(url, { method: 'GET' })
      const data = await res.json()
      if (data.return) {
        console.log(`[SMS] Fast2SMS OTP route dispatched to ${cleanPhone}`)
        return { success: true, provider: 'Fast2SMS' }
      }
    } catch (err: any) {
      console.error('[SMS] Fast2SMS OTP exception:', err)
    }
  }

  // 2. Fall back to standard sendSms
  const msg = `DRS TRADERS: Your verification code is ${otp}. Valid for 10 minutes. Please do not share this code.`
  return sendSms({ phone, message: msg, route: 'otp' })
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
}): Promise<{ success: boolean; provider?: string; error?: string }> {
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
}): Promise<{ success: boolean; provider?: string; error?: string }> {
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
}): Promise<{ success: boolean; provider?: string; error?: string }> {
  const msg = `DRS TRADERS: Order ${orderNumber} has been delivered! We hope you love your purchase. Rate us at: ${process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.in'}`
  return sendSms({ phone, message: msg, route: 'q' })
}
