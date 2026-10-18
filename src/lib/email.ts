import nodemailer from 'nodemailer'

interface SendEmailParams {
  to: string
  subject: string
  html: string
  text?: string
}

export function isEmailConfigured(): boolean {
  return !!(
    (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) ||
    (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) ||
    (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD)
  )
}

export function getEmailTransporter() {
  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT) || 587
  const user = process.env.SMTP_USER || process.env.GMAIL_USER || process.env.EMAIL_USER
  const pass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || process.env.EMAIL_PASSWORD

  if (!user || !pass) {
    return null
  }

  // If using Gmail directly
  if (user.includes('@gmail.com') || !host) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user,
        pass,
      },
    })
  }

  // Standard Custom SMTP (Hostinger, cPanel, Zoho, AWS SES, etc.)
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  })
}

export async function sendOtpEmail({
  to,
  otp,
  customerName,
}: {
  to: string
  otp: string
  customerName?: string
}): Promise<{ success: boolean; error?: string }> {
  try {
    const transporter = getEmailTransporter()
    if (!transporter) {
      console.warn('[Email] SMTP/Gmail credentials not configured in environment variables.')
      return { 
        success: false, 
        error: 'Email service credentials not configured. Please set SMTP_USER and SMTP_PASS in environment settings.' 
      }
    }

    const fromAddress = process.env.SMTP_FROM || process.env.GMAIL_USER || process.env.SMTP_USER || 'no-reply@drstraders.in'

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Password Reset OTP - DRS TRADERS</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0c071d; margin: 0; padding: 0; }
    .container { max-width: 520px; margin: 30px auto; background: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 40px rgba(0,0,0,0.15); }
    .header { background: linear-gradient(135deg, #c026d3 0%, #ec4899 50%, #f59e0b 100%); padding: 36px 20px; text-align: center; }
    .logo { font-size: 26px; font-weight: 800; color: #ffffff; letter-spacing: 2px; }
    .subtitle { color: #fdf4ff; font-size: 13px; margin-top: 4px; letter-spacing: 1px; text-transform: uppercase; }
    .body { padding: 32px 28px; color: #1f2937; line-height: 1.6; }
    .greeting { font-size: 18px; font-weight: 700; color: #111827; margin-bottom: 12px; }
    .otp-card { background: #fdf4ff; border: 2px dashed #d946ef; border-radius: 16px; padding: 22px; text-align: center; margin: 24px 0; }
    .otp-code { font-family: 'Courier New', Courier, monospace; font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #a21caf; }
    .expiry { font-size: 12px; color: #6b7280; margin-top: 8px; font-weight: 600; }
    .notice { font-size: 13px; color: #4b5563; background: #f3f4f6; border-radius: 10px; padding: 14px; margin-top: 20px; }
    .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 11px; color: #9ca3af; border-top: 1px solid #f3f4f6; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">DRS TRADERS</div>
      <div class="subtitle">Salem Silk Sarees & Quality Cocopeat</div>
    </div>
    <div class="body">
      <div class="greeting">Hello ${customerName ? customerName : 'Valued Customer'},</div>
      <p>We received a request to reset the password for your DRS TRADERS account associated with this email address.</p>
      
      <div class="otp-card">
        <div style="font-size: 12px; color: #86198f; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">Your 6-Digit Security OTP</div>
        <div class="otp-code">${otp}</div>
        <div class="expiry">⏳ Valid for 10 minutes only</div>
      </div>

      <p class="notice">
        🛡️ <strong>Security Tip:</strong> Never share this OTP code with anyone. DRS TRADERS representatives will never ask for your password or OTP code.
      </p>

      <p style="font-size: 12px; color: #6b7280; margin-top: 20px;">
        If you did not request a password reset, you can safely ignore this email. Your account remains completely secure.
      </p>
    </div>
    <div class="footer">
      DRS TRADERS • Salem, Tamil Nadu, India • Support: +91 6374966736<br>
      © ${new Date().getFullYear()} DRS TRADERS. All rights reserved.
    </div>
  </div>
</body>
</html>
`

    await transporter.sendMail({
      from: `"DRS TRADERS" <${fromAddress}>`,
      to,
      subject: `[DRS TRADERS] ${otp} is your verification code`,
      text: `Your DRS TRADERS password reset code is: ${otp}. Valid for 10 minutes. Please do not share this code with anyone.`,
      html,
    })

    console.log(`[Email] OTP successfully sent to ${to}`)
    return { success: true }
  } catch (err: any) {
    console.error('[Email] Failed to send OTP email:', err)
    return { success: false, error: err.message || 'Failed to dispatch email' }
  }
}
