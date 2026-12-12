import nodemailer from 'nodemailer'
import { prisma } from '@/lib/prisma'

function escapeHtml(raw: any): string {
  if (raw === null || raw === undefined) return ''
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export interface SendEmailParams {
  to: string
  subject: string
  html: string
  text?: string
}

export async function getEmailConfig() {
  try {
    const settings = await prisma.siteSettings.findMany({
      where: {
        key: {
          in: [
            'smtp_host',
            'smtp_port',
            'smtp_user',
            'smtp_pass',
            'smtp_from',
            'gmail_user',
            'gmail_app_password',
            'notifications_simulation_mode',
          ],
        },
      },
    })
    const map = Object.fromEntries(settings.map((s) => [s.key, s.value]))

    const host = map.smtp_host || process.env.SMTP_HOST || ''
    const port = Number(map.smtp_port || process.env.SMTP_PORT) || 587
    const user = map.smtp_user || map.gmail_user || process.env.SMTP_USER || process.env.GMAIL_USER || ''
    const pass = map.smtp_pass || map.gmail_app_password || process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || ''
    const from = map.smtp_from || process.env.SMTP_FROM || user || 'no-reply@drstraders.in'

    const isPlaceholder = !user || !pass || user.includes('your_') || pass.includes('your_')
    const isConfigured = !isPlaceholder && Boolean(user && pass)
    const isSimulation = map.notifications_simulation_mode === 'true' || !isConfigured

    return {
      host,
      port,
      user,
      pass,
      from,
      isConfigured,
      isSimulation,
    }
  } catch {
    const host = process.env.SMTP_HOST || ''
    const port = Number(process.env.SMTP_PORT) || 587
    const user = process.env.SMTP_USER || process.env.GMAIL_USER || ''
    const pass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || ''
    const isConfigured = Boolean(user && pass && !user.includes('your_'))
    return {
      host,
      port,
      user,
      pass,
      from: process.env.SMTP_FROM || user || 'no-reply@drstraders.in',
      isConfigured,
      isSimulation: !isConfigured,
    }
  }
}

export function isEmailConfigured(): boolean {
  return !!(
    (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) ||
    (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD)
  )
}

export async function getEmailTransporter() {
  const config = await getEmailConfig()
  if (!config.isConfigured || !config.user || !config.pass) return null

  if (config.user.includes('@gmail.com') || !config.host) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: config.user,
        pass: config.pass,
      },
    })
  }

  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  })
}

/**
 * Low-level email dispatcher (with Smart Simulation Mode)
 */
export async function sendEmail({
  to,
  subject,
  html,
  text,
}: SendEmailParams): Promise<{ success: boolean; messageId?: string; simulated?: boolean; error?: string }> {
  try {
    const config = await getEmailConfig()

    // Smart Simulation Mode: Logs without failing when credentials are not yet entered
    if (config.isSimulation || !config.isConfigured) {
      console.log(`[Email - Simulation Mode] To: ${to}\nSubject: ${subject}\nBody: ${text || 'HTML Content'}`)
      return {
        success: true,
        messageId: `sim_email_${Date.now()}`,
        simulated: true,
      }
    }

    const transporter = await getEmailTransporter()
    if (!transporter) {
      return {
        success: true,
        messageId: `sim_email_${Date.now()}`,
        simulated: true,
      }
    }

    const fromAddress = config.from.includes('<') ? config.from : `"DRS TRADERS" <${config.from}>`

    const info = await transporter.sendMail({
      from: fromAddress,
      to,
      subject,
      text: text || html.replace(/<[^>]*>?/gm, ''),
      html,
    })

    console.log(`[Email] Dispatched to ${to} (Message ID: ${info.messageId})`)
    return { success: true, messageId: info.messageId }
  } catch (err: any) {
    console.error('[Email] Failed to dispatch email:', err)
    return { success: false, error: err.message || 'Failed to dispatch email' }
  }
}

// ---------------------------------------------------------------------------
// HTML Email Templates
// ---------------------------------------------------------------------------

function emailHeader(title: string, subtitle: string = 'Royal Silk, Banarasi & Designer Sarees · Salem') {
  return `
    <div style="background: linear-gradient(135deg, #1b0b24 0%, #3b0744 50%, #1b0b24 100%); padding: 32px 20px; text-align: center; border-radius: 16px 16px 0 0;">
      <div style="display: inline-block; padding: 4px 14px; background: rgba(245, 158, 11, 0.2); border: 1px solid rgba(245, 158, 11, 0.4); border-radius: 9999px; color: #fbbf24; font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 10px;">
        DRS TRADERS
      </div>
      <h1 style="color: #ffffff; font-size: 24px; font-weight: 800; margin: 0; font-family: 'Georgia', serif; letter-spacing: 0.5px;">${title}</h1>
      <p style="color: #e9d5ff; font-size: 12px; margin: 6px 0 0; letter-spacing: 1px;">${subtitle}</p>
    </div>
  `
}

function emailFooter() {
  return `
    <div style="background: #f9fafb; padding: 24px 20px; text-align: center; font-size: 11px; color: #6b7280; border-top: 1px solid #e5e7eb; border-radius: 0 0 16px 16px; line-height: 1.6;">
      <p style="margin: 0 0 6px; font-weight: 600; color: #374151;">DRS TRADERS · Salem, Tamil Nadu, India</p>
      <p style="margin: 0 0 8px;">Phone / WhatsApp: <a href="tel:6374966736" style="color: #a21caf; text-decoration: none; font-weight: 600;">+91 6374966736</a> · Email: <a href="mailto:drstraders07@gmail.com" style="color: #a21caf; text-decoration: none;">drstraders07@gmail.com</a></p>
      <p style="margin: 0; color: #9ca3af;">© ${new Date().getFullYear()} DRS TRADERS. All rights reserved.</p>
    </div>
  `
}

/**
 * 1. Customer Order Confirmation Email
 */
export async function sendOrderConfirmationEmail({
  order,
  customerEmail,
  customerName,
}: {
  order: any
  customerEmail?: string
  customerName?: string
}): Promise<{ success: boolean; error?: string }> {
  const to = customerEmail || order.customerEmail
  if (!to) {
    return { success: false, error: 'No customer email address provided' }
  }

  const name = customerName || order.customerName || 'Valued Customer'
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.in'
  const trackingLink = `${appUrl}/track-order?orderId=${order.orderNumber}`

  let items = order.items || []
  if (typeof items === 'string') {
    try { items = JSON.parse(items) } catch { items = [] }
  }

  let shippingAddr = order.shippingAddr || {}
  if (typeof shippingAddr === 'string') {
    try { shippingAddr = JSON.parse(shippingAddr) } catch { shippingAddr = {} }
  }

  const itemsHtml = items.map((item: any) => `
    <tr>
      <td style="padding: 12px 8px; border-bottom: 1px solid #f3f4f6; font-size: 13px; color: #111827;">
        <strong>${escapeHtml(item.title)}</strong>
        ${item.variant ? `<div style="font-size: 11px; color: #6b7280; margin-top: 2px;">Variant: ${escapeHtml(typeof item.variant === 'string' ? item.variant : JSON.stringify(item.variant))}</div>` : ''}
      </td>
      <td style="padding: 12px 8px; border-bottom: 1px solid #f3f4f6; font-size: 13px; color: #374151; text-align: center;">
        x${item.quantity}
      </td>
      <td style="padding: 12px 8px; border-bottom: 1px solid #f3f4f6; font-size: 13px; font-weight: 700; color: #111827; text-align: right;">
        ₹${(item.price * item.quantity).toLocaleString('en-IN')}
      </td>
    </tr>
  `).join('')

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Order Confirmation - DRS TRADERS</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f3f4f6; margin: 0; padding: 24px 12px;">
  <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.06); overflow: hidden;">
    ${emailHeader('Order Placed Successfully! 🎉', 'Order #' + escapeHtml(String(order.orderNumber || '')))}
    
    <div style="padding: 28px 24px;">
      <p style="font-size: 15px; color: #1f2937; margin: 0 0 16px;">
        Hello <strong>${escapeHtml(name)}</strong>,
      </p>
      <p style="font-size: 13px; color: #4b5563; line-height: 1.6; margin: 0 0 20px;">
        Thank you for shopping with <strong>DRS TRADERS</strong>! We are delighted to confirm that your order has been received and is now being carefully prepared by our team in Salem, Tamil Nadu.
      </p>

      <!-- Order Details Card -->
      <div style="background: #faf5ff; border: 1px solid #f3e8ff; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
        <table style="width: 100%; font-size: 12px; color: #4b5563;">
          <tr>
            <td style="padding: 4px 0;"><strong>Order Number:</strong></td>
            <td style="padding: 4px 0; font-family: monospace; font-weight: 700; color: #7e22ce;">${escapeHtml(String(order.orderNumber || ''))}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0;"><strong>Payment Method:</strong></td>
            <td style="padding: 4px 0; text-transform: uppercase; font-weight: 600;">${escapeHtml(String(order.paymentMode || 'COD'))}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0;"><strong>Payment Status:</strong></td>
            <td style="padding: 4px 0; font-weight: 600; color: ${order.paymentStatus === 'paid' ? '#059669' : '#d97706'}; text-transform: capitalize;">${escapeHtml(String(order.paymentStatus || 'Pending'))}</td>
          </tr>
        </table>
      </div>

      <!-- Items Table -->
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <thead>
          <tr style="border-bottom: 2px solid #e5e7eb;">
            <th style="padding: 8px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #6b7280;">Item</th>
            <th style="padding: 8px; text-align: center; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #6b7280;">Qty</th>
            <th style="padding: 8px; text-align: right; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #6b7280;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>

      <!-- Summary -->
      <div style="border-top: 2px solid #f3f4f6; padding-top: 12px; margin-bottom: 24px;">
        <table style="width: 100%; font-size: 13px; color: #374151;">
          <tr>
            <td style="padding: 4px 0;">Subtotal:</td>
            <td style="padding: 4px 0; text-align: right;">₹${(order.subtotal || 0).toLocaleString('en-IN')}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0;">Shipping:</td>
            <td style="padding: 4px 0; text-align: right; color: ${order.shippingFee === 0 ? '#059669' : '#374151'};">
              ${order.shippingFee === 0 ? 'FREE' : `₹${order.shippingFee}`}
            </td>
          </tr>
          ${order.discount ? `
          <tr>
            <td style="padding: 4px 0; color: #059669;">Discount Applied:</td>
            <td style="padding: 4px 0; text-align: right; color: #059669; font-weight: 600;">-₹${order.discount.toLocaleString('en-IN')}</td>
          </tr>` : ''}
          <tr style="border-top: 1px solid #e5e7eb; font-size: 16px; font-weight: 800; color: #111827;">
            <td style="padding: 8px 0;">Total Amount:</td>
            <td style="padding: 8px 0; text-align: right; color: #a21caf;">₹${(order.total || 0).toLocaleString('en-IN')}</td>
          </tr>
        </table>
      </div>

      <!-- Shipping Address -->
      <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 14px; margin-bottom: 24px;">
        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #6b7280; margin-bottom: 6px;">Delivery Address</div>
        <div style="font-size: 13px; color: #1f2937; line-height: 1.5;">
          <strong>${escapeHtml(shippingAddr.name || name)}</strong><br>
          ${escapeHtml(shippingAddr.line1 || '')} ${escapeHtml(shippingAddr.line2 || '')}<br>
          ${escapeHtml(shippingAddr.city || '')}, ${escapeHtml(shippingAddr.state || '')} - <strong>${escapeHtml(shippingAddr.pincode || '')}</strong><br>
          📱 Phone: ${escapeHtml(shippingAddr.phone || order.customerPhone)}
        </div>
      </div>

      <!-- Track Button CTA -->
      <div style="text-align: center; margin: 30px 0 10px;">
        <a href="${trackingLink}" style="display: inline-block; background: linear-gradient(135deg, #c026d3 0%, #a21caf 100%); color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 12px; font-weight: 700; font-size: 14px; box-shadow: 0 4px 14px rgba(162, 28, 175, 0.35);">
          Track Your Order Live 🔍
        </a>
      </div>
    </div>

    ${emailFooter()}
  </div>
</body>
</html>
  `

  return sendEmail({
    to,
    subject: `Order Confirmed! #${order.orderNumber} - DRS TRADERS`,
    html,
  })
}

/**
 * 2. Store Owner Alert Email (drstraders07@gmail.com)
 */
export async function sendOwnerOrderAlertEmail({
  order,
}: {
  order: any
}): Promise<{ success: boolean; error?: string }> {
  const ownerEmail = process.env.OWNER_EMAIL || 'drstraders07@gmail.com'
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.in'

  let items = order.items || []
  if (typeof items === 'string') {
    try { items = JSON.parse(items) } catch { items = [] }
  }

  let shippingAddr = order.shippingAddr || {}
  if (typeof shippingAddr === 'string') {
    try { shippingAddr = JSON.parse(shippingAddr) } catch { shippingAddr = {} }
  }

  const itemsList = items.map((i: any) => `• ${escapeHtml(i.title)} (x${i.quantity}) - ₹${i.price * i.quantity}`).join('<br>')

  const html = `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f3f4f6; padding: 20px;">
  <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e5e7eb;">
    <div style="background: #111827; padding: 24px; text-align: center; color: white;">
      <h2 style="margin: 0; color: #fbbf24; font-size: 20px;">🚨 NEW CUSTOMER ORDER</h2>
      <p style="margin: 4px 0 0; font-size: 13px; color: #9ca3af;">Order Number: ${escapeHtml(order.orderNumber)}</p>
    </div>
    <div style="padding: 24px; font-size: 14px; color: #1f2937; line-height: 1.6;">
      <p><strong>Customer Name:</strong> ${escapeHtml(order.customerName)}</p>
      <p><strong>Phone:</strong> <a href="tel:${escapeHtml(order.customerPhone)}" style="color: #059669; font-weight: bold;">+91 ${escapeHtml(order.customerPhone)}</a> (<a href="https://wa.me/91${escapeHtml((order.customerPhone || '').replace(/[^0-9]/g, ''))}" style="color: #25d366;">WhatsApp Chat</a>)</p>
      <p><strong>Email:</strong> ${escapeHtml(order.customerEmail || 'Not provided')}</p>
      <p><strong>Total Amount:</strong> <span style="font-size: 18px; font-weight: bold; color: #c026d3;">₹${(order.total || 0).toLocaleString('en-IN')}</span> (${escapeHtml((order.paymentMode || 'COD').toUpperCase())})</p>
      
      <div style="background: #f9fafb; padding: 14px; border-radius: 10px; margin: 16px 0;">
        <strong>Items:</strong><br>
        ${itemsList}
      </div>

      <div style="background: #f9fafb; padding: 14px; border-radius: 10px; margin: 16px 0;">
        <strong>Shipping Address:</strong><br>
        ${escapeHtml(shippingAddr.line1 || '')}, ${escapeHtml(shippingAddr.city || '')}, ${escapeHtml(shippingAddr.state || '')} - ${escapeHtml(shippingAddr.pincode || '')}
      </div>

      <div style="text-align: center; margin-top: 24px;">
        <a href="${appUrl}/admin/orders/${order.id}" style="background: #111827; color: white; padding: 12px 24px; text-decoration: none; border-radius: 10px; font-weight: bold; display: inline-block;">
          Open Order in Admin Panel 📦
        </a>
      </div>
    </div>
  </div>
</body>
</html>
  `

  return sendEmail({
    to: ownerEmail,
    subject: `🚨 [New Order] ₹${(order.total || 0).toLocaleString('en-IN')} - ${order.customerName} (${order.orderNumber})`,
    html,
  })
}

/**
 * 3. Customer Order Shipped Email
 */
export async function sendOrderShippedEmail({
  order,
  customerEmail,
  customerName,
  courierName,
  trackingNumber,
}: {
  order: any
  customerEmail?: string
  customerName?: string
  courierName?: string
  trackingNumber?: string
}): Promise<{ success: boolean; error?: string }> {
  const to = customerEmail || order.customerEmail
  if (!to) return { success: false, error: 'No customer email provided' }

  const name = customerName || order.customerName || 'Customer'
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.in'
  const trackingLink = `${appUrl}/track-order?orderId=${order.orderNumber}`

  const html = `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f3f4f6; margin: 0; padding: 24px 12px;">
  <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06);">
    ${emailHeader('Your Order is On Its Way! 🚚', 'Dispatched with Care')}
    
    <div style="padding: 28px 24px;">
      <p style="font-size: 15px; color: #1f2937; margin: 0 0 16px;">
        Hello <strong>${escapeHtml(name)}</strong>,
      </p>
      <p style="font-size: 13px; color: #4b5563; line-height: 1.6; margin: 0 0 20px;">
        Great news! Your package for Order <strong>#${escapeHtml(String(order.orderNumber || ''))}</strong> has been handed over to our courier partner and is en route to your delivery address.
      </p>

      <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 12px; padding: 18px; margin-bottom: 24px;">
        <table style="width: 100%; font-size: 13px; color: #065f46;">
          <tr>
            <td style="padding: 4px 0;"><strong>Courier Partner:</strong></td>
            <td style="padding: 4px 0; font-weight: 700;">${escapeHtml(courierName || 'Express Logistics')}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0;"><strong>Tracking Number (AWB):</strong></td>
            <td style="padding: 4px 0; font-family: monospace; font-weight: 700;">${escapeHtml(trackingNumber || 'Available Online')}</td>
          </tr>
        </table>
      </div>

      <div style="text-align: center; margin: 30px 0 10px;">
        <a href="${trackingLink}" style="display: inline-block; background: #059669; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 12px; font-weight: 700; font-size: 14px; box-shadow: 0 4px 14px rgba(5, 150, 105, 0.35);">
          Track Shipment Status 🔍
        </a>
      </div>
    </div>

    ${emailFooter()}
  </div>
</body>
</html>
  `

  return sendEmail({
    to,
    subject: `Your Order #${order.orderNumber} Has Shipped! 🚚 - DRS TRADERS`,
    html,
  })
}

/**
 * 4. Customer Order Delivered Email
 */
export async function sendOrderDeliveredEmail({
  order,
  customerEmail,
  customerName,
}: {
  order: any
  customerEmail?: string
  customerName?: string
}): Promise<{ success: boolean; error?: string }> {
  const to = customerEmail || order.customerEmail
  if (!to) return { success: false, error: 'No customer email provided' }

  const name = customerName || order.customerName || 'Customer'
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.in'

  const html = `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f3f4f6; margin: 0; padding: 24px 12px;">
  <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06);">
    ${emailHeader('Package Delivered! ✅', 'Thank you for choosing DRS TRADERS')}
    
    <div style="padding: 28px 24px; text-align: center;">
      <p style="font-size: 16px; color: #1f2937; margin: 0 0 12px;">
        Hello <strong>${escapeHtml(name)}</strong>,
      </p>
      <p style="font-size: 13px; color: #4b5563; line-height: 1.6; margin: 0 0 24px;">
        Your order <strong>#${escapeHtml(String(order.orderNumber || ''))}</strong> has been successfully delivered! We hope you love your quality products from DRS TRADERS.
      </p>

      <div style="background: #faf5ff; border: 1px solid #f3e8ff; border-radius: 16px; padding: 24px; margin-bottom: 24px;">
        <div style="font-size: 24px; margin-bottom: 8px;">⭐⭐⭐⭐⭐</div>
        <h3 style="margin: 0 0 6px; font-size: 15px; color: #581c87;">How was your experience?</h3>
        <p style="font-size: 12px; color: #6b7280; margin: 0 0 16px;">Your feedback helps us serve you better!</p>
        <a href="${appUrl}" style="display: inline-block; background: #a21caf; color: white; padding: 10px 22px; text-decoration: none; border-radius: 10px; font-size: 13px; font-weight: bold;">
          Visit Our Store & Review
        </a>
      </div>
    </div>

    ${emailFooter()}
  </div>
</body>
</html>
  `

  return sendEmail({
    to,
    subject: `Order #${order.orderNumber} Delivered Successfully! - DRS TRADERS`,
    html,
  })
}

/**
 * 5. Contact Form Inquiry Email (to Store Owner)
 */
export async function sendContactFormEmail({
  name,
  email,
  phone,
  message,
}: {
  name: string
  email?: string
  phone: string
  message: string
}): Promise<{ success: boolean; error?: string }> {
  const ownerEmail = process.env.OWNER_EMAIL || 'drstraders07@gmail.com'

  const html = `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f3f4f6; padding: 20px;">
  <div style="max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e5e7eb;">
    <div style="background: linear-gradient(135deg, #2563eb, #1d4ed8); padding: 24px; text-align: center; color: white;">
      <h2 style="margin: 0; font-size: 20px;">💬 Website Contact Form Inquiry</h2>
      <p style="margin: 4px 0 0; font-size: 12px; color: #bfdbfe;">DRS TRADERS Lead Alert</p>
    </div>
    <div style="padding: 24px; font-size: 14px; color: #1f2937; line-height: 1.6;">
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Phone:</strong> <a href="tel:${escapeHtml(phone)}" style="color: #2563eb; font-weight: bold;">${escapeHtml(phone)}</a> (<a href="https://wa.me/91${escapeHtml(phone.replace(/[^0-9]/g, ''))}" style="color: #25d366;">WhatsApp</a>)</p>
      ${email ? `<p><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>` : ''}
      
      <div style="background: #f9fafb; border-left: 4px solid #2563eb; padding: 14px; border-radius: 4px; margin: 18px 0;">
        <strong style="display: block; font-size: 11px; text-transform: uppercase; color: #6b7280; margin-bottom: 4px;">Message:</strong>
        "${escapeHtml(message).replace(/\n/g, '<br>')}"
      </div>
    </div>
    <div style="background: #f9fafb; padding: 14px; text-align: center; font-size: 11px; color: #9ca3af; border-top: 1px solid #f3f4f6;">
      Sent from DRS TRADERS Contact Page
    </div>
  </div>
</body>
</html>
  `

  return sendEmail({
    to: ownerEmail,
    subject: `💬 [Website Inquiry] from ${name} (${phone})`,
    html,
  })
}

/**
 * 6. OTP Security Verification Email
 */
export async function sendOtpEmail({
  to,
  otp,
  customerName,
}: {
  to: string
  otp: string
  customerName?: string
}): Promise<{ success: boolean; messageId?: string; simulated?: boolean; error?: string }> {
  const html = `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0c071d; margin: 0; padding: 24px 12px;">
  <div style="max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 40px rgba(0,0,0,0.15);">
    ${emailHeader('Security Verification Code', 'DRS TRADERS Authentication')}
    <div style="padding: 32px 28px; color: #1f2937; line-height: 1.6;">
      <div style="font-size: 18px; font-weight: 700; color: #111827; margin-bottom: 12px;">Hello ${escapeHtml(customerName || 'Valued Customer')},</div>
      <p style="font-size: 14px; color: #4b5563;">Use the verification code below to complete your action on DRS TRADERS.</p>
      
      <div style="background: #fdf4ff; border: 2px dashed #d946ef; border-radius: 16px; padding: 22px; text-align: center; margin: 24px 0;">
        <div style="font-size: 12px; color: #86198f; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">Your 6-Digit Code</div>
        <div style="font-family: 'Courier New', Courier, monospace; font-size: 38px; font-weight: 800; letter-spacing: 8px; color: #a21caf; margin: 8px 0;">${escapeHtml(otp)}</div>
        <div style="font-size: 12px; color: #6b7280; font-weight: 600;">⏳ Valid for 10 minutes only</div>
      </div>

      <p style="font-size: 13px; color: #4b5563; background: #f3f4f6; border-radius: 10px; padding: 14px; margin-top: 20px;">
        🛡️ <strong>Security Tip:</strong> Never share this OTP code with anyone. DRS TRADERS will never ask for your password or OTP.
      </p>
    </div>
    ${emailFooter()}
  </div>
</body>
</html>
  `

  return sendEmail({
    to,
    subject: `[DRS TRADERS] ${otp} is your verification code`,
    html,
  })
}
