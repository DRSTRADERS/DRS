interface SendSmsParams {
  phone: string
  otp: string
}

export async function sendOtpSms({
  phone,
  otp,
}: SendSmsParams): Promise<{ success: boolean; provider?: string; error?: string }> {
  const cleanPhone = phone.replace(/[^0-9]/g, '').slice(-10) // 10 digit Indian number

  // 1. Try Fast2SMS if configured
  if (process.env.FAST2SMS_API_KEY) {
    try {
      const url = `https://www.fast2sms.com/dev/bulkV2?authorization=${process.env.FAST2SMS_API_KEY}&route=otp&variables_values=${otp}&numbers=${cleanPhone}`
      const res = await fetch(url, { method: 'GET' })
      const data = await res.json()
      if (data.return) {
        console.log(`[SMS] Fast2SMS dispatched OTP to ${cleanPhone}`)
        return { success: true, provider: 'Fast2SMS' }
      } else {
        console.error('[SMS] Fast2SMS error:', data)
      }
    } catch (err: any) {
      console.error('[SMS] Fast2SMS exception:', err)
    }
  }

  // 2. Try Twilio if configured
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
    try {
      const auth = Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64')
      const targetNumber = phone.startsWith('+') ? phone : `+91${cleanPhone}`
      const body = new URLSearchParams({
        To: targetNumber,
        From: process.env.TWILIO_PHONE_NUMBER,
        Body: `DRS TRADERS: Your verification code is ${otp}. Valid for 10 minutes.`,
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
      if (twilioRes.ok) {
        console.log(`[SMS] Twilio dispatched OTP to ${targetNumber}`)
        return { success: true, provider: 'Twilio' }
      }
    } catch (err: any) {
      console.error('[SMS] Twilio exception:', err)
    }
  }

  return {
    success: false,
    error: 'SMS service gateway not configured. Please set FAST2SMS_API_KEY or TWILIO credentials in environment settings.',
  }
}
