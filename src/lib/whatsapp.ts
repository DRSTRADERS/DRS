const WHATSAPP_API_URL = `https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`

interface WhatsAppTextMessage {
  to: string
  body: string
}

export async function sendWhatsAppText({ to, body }: WhatsAppTextMessage): Promise<{ success: boolean; error?: string }> {
  try {
    if (!process.env.WHATSAPP_ACCESS_TOKEN || !process.env.WHATSAPP_PHONE_NUMBER_ID) {
      console.warn('[WhatsApp] API not configured. Skipping notification.')
      return { success: false, error: 'WhatsApp API not configured' }
    }

    const phone = to.startsWith('+') ? to.replace('+', '') : to.startsWith('91') ? to : `91${to}`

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
        text: { preview_url: false, body },
      }),
    })

    const data = await response.json()
    if (!response.ok) {
      console.error('[WhatsApp] API error:', data)
      return { success: false, error: data?.error?.message || 'Unknown error' }
    }
    return { success: true }
  } catch (error: any) {
    console.error('[WhatsApp] Exception:', error)
    return { success: false, error: error.message }
  }
}

export function buildOrderConfirmationMessage(data: {
  customerName: string
  orderId: string
  itemsSummary: string
  total: number
  city: string
  pincode: string
  deliveryEstimate: string
  trackingLink: string
}): string {
  return `Hi ${data.customerName}! 🎉

Your order has been placed successfully!

📦 Order ID: ${data.orderId}
🛍️ Items: ${data.itemsSummary}
💰 Total: ₹${data.total}
📍 Shipping to: ${data.city}, ${data.pincode}

Estimated delivery: ${data.deliveryEstimate}

Track your order: ${data.trackingLink}

Thank you for shopping with DRS TRADERS! 🌟
For support: +91 6374966736`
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
  return `🛒 NEW ORDER RECEIVED!

📦 Order ID: ${data.orderId}
👤 Customer: ${data.customerName}
📱 Phone: +91 ${data.customerPhone}
🛍️ Items: ${data.itemsSummary}
💰 Total: ₹${data.total}
💳 Payment: ${data.paymentMode.toUpperCase()}
📍 Location: ${data.city}, ${data.pincode}

Login to admin panel to process the order.`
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

Great news! Your order is on its way!

📦 Order ID: ${data.orderId}
🚀 Courier: ${data.courierName}
🔍 Tracking: ${data.trackingNumber}

Track your order: ${data.trackingLink}

Expected delivery: ${data.deliveryEstimate}

DRS TRADERS | Salem, Tamil Nadu
📞 +91 6374966736`
}

export function buildOutForDeliveryMessage(data: {
  customerName: string
  orderId: string
  address: string
  trackingLink: string
}): string {
  return `Hi ${data.customerName}! 🎁

Your order is out for delivery today!

📦 Order ID: ${data.orderId}
📍 Delivery to: ${data.address}

Please keep your phone handy. Our delivery partner will contact you.

Track: ${data.trackingLink}

DRS TRADERS | +91 6374966736`
}

export function buildDeliveredMessage(data: {
  customerName: string
  orderId: string
  shopLink: string
}): string {
  return `Hi ${data.customerName}! ✅

Your order has been delivered!

📦 Order ID: ${data.orderId}

We hope you love your purchase! 💕

Please share your feedback!
⭐⭐⭐⭐⭐

Shop again: ${data.shopLink}

DRS TRADERS | +91 6374966736
📸 Tag us @drs_traders`
}
