const WHATSAPP_API_URL = `https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`

export interface WhatsAppTextMessage {
  to: string
  body: string
}

export interface WhatsAppTemplateMessage {
  to: string
  templateName: string
  languageCode?: string
  components?: any[]
}

/**
 * Check if WhatsApp Cloud API credentials are configured in environment
 */
export function isWhatsAppConfigured(): boolean {
  return !!(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID)
}

/**
 * Clean phone number to E.164 standard without plus symbol (e.g. 919876543210)
 */
export function sanitizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, '')
  if (digits.length === 10) {
    return `91${digits}` // Default to India (+91)
  }
  return digits
}

/**
 * Send standard freeform text message via Meta WhatsApp Cloud API
 */
export async function sendWhatsAppText({ to, body }: WhatsAppTextMessage): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    if (!isWhatsAppConfigured()) {
      console.warn('[WhatsApp] API not configured (WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_NUMBER_ID missing). Logged message instead.')
      return { 
        success: false, 
        error: 'WhatsApp API credentials not configured in environment variables' 
      }
    }

    const phone = sanitizeWhatsAppPhone(to)

    const response = await fetch(WHATSAPP_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: phone,
        type: 'text',
        text: { preview_url: true, body },
      }),
    })

    const data = await response.json()
    if (!response.ok) {
      console.error('[WhatsApp] Meta API error response:', data)
      return { 
        success: false, 
        error: data?.error?.message || data?.error?.error_user_msg || 'Meta WhatsApp API request failed' 
      }
    }

    const messageId = data?.messages?.[0]?.id
    return { success: true, messageId }
  } catch (error: any) {
    console.error('[WhatsApp] Send exception:', error)
    return { success: false, error: error.message || 'Network exception while contacting WhatsApp API' }
  }
}

/**
 * Send pre-approved Meta WhatsApp Template message
 */
export async function sendWhatsAppTemplate({
  to,
  templateName,
  languageCode = 'en_US',
  components = [],
}: WhatsAppTemplateMessage): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    if (!isWhatsAppConfigured()) {
      return { success: false, error: 'WhatsApp API credentials not configured' }
    }

    const phone = sanitizeWhatsAppPhone(to)

    const response = await fetch(WHATSAPP_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: phone,
        type: 'template',
        template: {
          name: templateName,
          language: { code: languageCode },
          components,
        },
      }),
    })

    const data = await response.json()
    if (!response.ok) {
      console.error('[WhatsApp] Template error:', data)
      return { success: false, error: data?.error?.message || 'Failed to dispatch template' }
    }

    return { success: true, messageId: data?.messages?.[0]?.id }
  } catch (error: any) {
    console.error('[WhatsApp] Template exception:', error)
    return { success: false, error: error.message }
  }
}

// ---------------------------------------------------------------------------
// Pre-crafted WhatsApp Message Templates (Order Lifecycle & Customer Care)
// ---------------------------------------------------------------------------

export function buildOrderConfirmationMessage(data: {
  customerName: string
  orderId: string
  itemsSummary: string
  total: number
  paymentMode?: string
  city: string
  pincode: string
  deliveryEstimate: string
  trackingLink: string
}): string {
  const mode = data.paymentMode?.toUpperCase() || 'COD'
  return `Hi ${data.customerName}! 🎉

Thank you for shopping with *DRS TRADERS*! Your order has been placed successfully.

📦 *Order ID:* ${data.orderId}
🛍️ *Items:* ${data.itemsSummary}
💰 *Total Amount:* ₹${data.total.toLocaleString('en-IN')} (${mode})
📍 *Shipping to:* ${data.city}, ${data.pincode}
🚚 *Estimated Delivery:* ${data.deliveryEstimate}

🔍 *Track Your Order Live:*
${data.trackingLink}

_DRS TRADERS — Salem Silk Sarees & Quality Cocopeat_
📞 Need help? Reply directly to this chat or call +91 6374966736`
}

export function buildOwnerAlertMessage(data: {
  orderId: string
  customerName: string
  customerPhone: string
  itemsSummary: string
  total: number
  paymentMode: string
  city: string
  pincode: string
}): string {
  return `🚨 *NEW CUSTOMER ORDER RECEIVED!*

📦 *Order Number:* ${data.orderId}
👤 *Customer:* ${data.customerName}
📱 *Phone:* +${sanitizeWhatsAppPhone(data.customerPhone)}
🛍️ *Items Ordered:* ${data.itemsSummary}
💰 *Total Amount:* ₹${data.total.toLocaleString('en-IN')}
💳 *Payment Mode:* ${data.paymentMode.toUpperCase()}
📍 *Destination:* ${data.city}, ${data.pincode}

👉 Please login to DRS TRADERS Admin Console to pack and process.`
}

export function buildShippedMessage(data: {
  customerName: string
  orderId: string
  courierName: string
  trackingNumber: string
  trackingLink: string
  deliveryEstimate: string
}): string {
  return `Hi ${data.customerName}! 🚚

Great news! Your package from *DRS TRADERS* has been dispatched and is on its way to you!

📦 *Order ID:* ${data.orderId}
🚀 *Courier Partner:* ${data.courierName}
🔍 *Tracking AWB:* ${data.trackingNumber}
📅 *Expected Delivery:* ${data.deliveryEstimate}

🔗 *Live Order Tracking:*
${data.trackingLink}

_DRS TRADERS | Salem, Tamil Nadu_
📞 For questions: +91 6374966736`
}

export function buildOutForDeliveryMessage(data: {
  customerName: string
  orderId: string
  address: string
  trackingLink: string
}): string {
  return `Hi ${data.customerName}! 🎁

Your order from *DRS TRADERS* is *out for delivery today*!

📦 *Order ID:* ${data.orderId}
📍 *Delivering to:* ${data.address}

Please keep your phone reachable. Our delivery executive will contact you shortly.

🔗 *Track Shipment:*
${data.trackingLink}

_DRS TRADERS | Support: +91 6374966736_`
}

export function buildDeliveredMessage(data: {
  customerName: string
  orderId: string
  shopLink: string
}): string {
  return `Hi ${data.customerName}! ✅

Your order *${data.orderId}* has been successfully delivered!

We hope you absolutely love your purchase. If you have a minute, please share your valuable feedback!
⭐⭐⭐⭐⭐

🛍️ *Shop Again with Special Offers:*
${data.shopLink}

Thank you for choosing DRS TRADERS! 💕
Instagram: @drs_traders | Phone: +91 6374966736`
}

export function buildContactAlertMessage(data: {
  name: string
  phone: string
  email?: string
  message: string
}): string {
  return `💬 *NEW WEBSITE INQUIRY / LEAD*

👤 *Name:* ${data.name}
📱 *Phone:* ${data.phone}
${data.email ? `✉️ *Email:* ${data.email}\n` : ''}📝 *Message:*
"${data.message}"

Sent via DRS TRADERS Contact Page.`
}

export function buildOtpMessage(otp: string): string {
  return `[DRS TRADERS] Your verification OTP is *${otp}*. Valid for 10 minutes. For your security, do not share this code with anyone.`
}

/**
 * Generate click-to-chat WhatsApp link
 */
export function generateWhatsAppChatLink(phone: string = '916374966736', text: string = ''): string {
  const clean = sanitizeWhatsAppPhone(phone)
  const encoded = encodeURIComponent(text)
  return `https://wa.me/${clean}${encoded ? `?text=${encoded}` : ''}`
}
