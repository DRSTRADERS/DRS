/**
 * DRS TRADERS Multi-Channel Notification Hub
 * Central orchestrator for WhatsApp, SMS, and Email alerts.
 * Dispatches notifications asynchronously and safely isolates failures per-channel.
 */

import { prisma } from '@/lib/prisma'
import {
  sendWhatsAppText,
  buildOrderConfirmationMessage,
  buildOwnerAlertMessage,
  buildShippedMessage,
  buildDeliveredMessage,
  buildContactAlertMessage,
  isWhatsAppConfigured,
  getWhatsAppConfig,
  sanitizeWhatsAppPhone,
} from '@/lib/whatsapp'
import {
  sendOrderPlacedSms,
  sendOrderShippedSms,
  sendOrderDeliveredSms,
  isSmsConfigured,
  getSmsConfig,
} from '@/lib/sms'
import {
  sendOrderConfirmationEmail,
  sendOwnerOrderAlertEmail,
  sendOrderShippedEmail,
  sendOrderDeliveredEmail,
  sendContactFormEmail,
  isEmailConfigured,
  getEmailConfig,
} from '@/lib/email'
import { getDeliveryEstimate } from '@/lib/utils'

interface OrderNotificationData {
  id: string
  orderNumber: string
  customerName: string
  customerPhone: string
  customerEmail?: string | null
  shippingAddr: any
  items: any[]
  subtotal: number
  shippingFee: number
  discount: number
  total: number
  paymentMode: string
  paymentStatus?: string
}

/**
 * 1. Notify Order Placed (WhatsApp + SMS + Email)
 * Dispatches to Customer AND Store Owner.
 */
export async function notifyOrderPlaced(order: OrderNotificationData) {
  try {
    // Read notification settings
    const settings = await prisma.siteSettings.findMany({
      where: {
        key: {
          in: [
            'whatsapp_notifications_enabled',
            'whatsapp_owner_number',
            'sms_notifications_enabled',
            'email_notifications_enabled',
            'shipping_standard_days',
          ],
        },
      },
    })
    const smap = Object.fromEntries(settings.map((s) => [s.key, s.value]))

    const whatsappEnabled = smap.whatsapp_notifications_enabled !== 'false'
    const smsEnabled = smap.sms_notifications_enabled !== 'false'
    const emailEnabled = smap.email_notifications_enabled !== 'false'
    const ownerNumber = smap.whatsapp_owner_number || process.env.OWNER_WHATSAPP || '916374966736'

    let addr = order.shippingAddr
    if (typeof addr === 'string') {
      try { addr = JSON.parse(addr) } catch { addr = {} }
    }

    const itemsSummary = (order.items || [])
      .map((i) => `${i.title || 'Item'} x${i.quantity || 1}`)
      .join(', ')

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.in'
    const trackingLink = `${appUrl}/track-order?orderId=${order.orderNumber}`
    const deliveryEstimate = getDeliveryEstimate(smap.shipping_standard_days || '5-7')

    // Run all dispatches in parallel, capturing each channel's outcome safely
    const results = await Promise.allSettled([
      // A. Customer WhatsApp
      (async () => {
        if (!whatsappEnabled) return { channel: 'whatsapp_customer', skipped: true }
        const text = buildOrderConfirmationMessage({
          customerName: order.customerName,
          orderId: order.orderNumber,
          itemsSummary,
          total: order.total,
          paymentMode: order.paymentMode,
          city: addr.city || '',
          pincode: addr.pincode || '',
          deliveryEstimate,
          trackingLink,
        })
        const res = await sendWhatsAppText({ to: order.customerPhone, body: text })
        try {
          await prisma.whatsAppLog.create({
            data: {
              orderId: order.id,
              type: 'customer',
              template: 'order_confirmation',
              phone: order.customerPhone,
              status: res.success ? 'sent' : 'failed',
              error: res.error,
            },
          })
        } catch (dbErr) {
          console.warn('[Notifications] Log error:', dbErr)
        }
        return { channel: 'whatsapp_customer', ...res }
      })(),

      // B. Store Owner WhatsApp Alert
      (async () => {
        if (!whatsappEnabled) return { channel: 'whatsapp_owner', skipped: true }
        const text = buildOwnerAlertMessage({
          orderId: order.orderNumber,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          itemsSummary,
          total: order.total,
          paymentMode: order.paymentMode,
          city: addr.city || '',
          pincode: addr.pincode || '',
        })
        const res = await sendWhatsAppText({ to: ownerNumber, body: text })
        try {
          await prisma.whatsAppLog.create({
            data: {
              orderId: order.id,
              type: 'owner',
              template: 'owner_alert',
              phone: ownerNumber,
              status: res.success ? 'sent' : 'failed',
              error: res.error,
            },
          })
        } catch (dbErr) {
          console.warn('[Notifications] Log error:', dbErr)
        }
        return { channel: 'whatsapp_owner', ...res }
      })(),

      // C. Customer SMS Confirmation
      (async () => {
        if (!smsEnabled) return { channel: 'sms_customer', skipped: true }
        const res = await sendOrderPlacedSms({
          phone: order.customerPhone,
          orderNumber: order.orderNumber,
          total: order.total,
          customerName: order.customerName,
        })
        return { channel: 'sms_customer', ...res }
      })(),

      // D. Customer Email Receipt
      (async () => {
        if (!emailEnabled || !order.customerEmail) return { channel: 'email_customer', skipped: true }
        const res = await sendOrderConfirmationEmail({
          order,
          customerEmail: order.customerEmail,
          customerName: order.customerName,
        })
        return { channel: 'email_customer', ...res }
      })(),

      // E. Store Owner Email Notification
      (async () => {
        if (!emailEnabled) return { channel: 'email_owner', skipped: true }
        const res = await sendOwnerOrderAlertEmail({ order })
        return { channel: 'email_owner', ...res }
      })(),
    ])

    console.log(`[Notifications] Order #${order.orderNumber} dispatch results:`, results)
    return results
  } catch (error) {
    console.error(`[Notifications] Failed to orchestrate order notifications:`, error)
  }
}

/**
 * 2. Notify Order Shipped (WhatsApp + SMS + Email)
 */
export async function notifyOrderShipped(
  order: OrderNotificationData,
  details: { courierName?: string; trackingNumber?: string }
) {
  try {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.in'
    const trackingLink = `${appUrl}/track-order?orderId=${order.orderNumber}`
    const courier = details.courierName || 'Courier Partner'
    const tracking = details.trackingNumber || 'Tracking Live'

    await Promise.allSettled([
      // WhatsApp
      (async () => {
        const text = buildShippedMessage({
          customerName: order.customerName,
          orderId: order.orderNumber,
          courierName: courier,
          trackingNumber: tracking,
          trackingLink,
          deliveryEstimate: getDeliveryEstimate('5-7'),
        })
        const res = await sendWhatsAppText({ to: order.customerPhone, body: text })
        try {
          await prisma.whatsAppLog.create({
            data: {
              orderId: order.id,
              type: 'customer',
              template: 'order_shipped',
              phone: order.customerPhone,
              status: res.success ? 'sent' : 'failed',
              error: res.error,
            },
          })
        } catch {}
      })(),

      // SMS
      sendOrderShippedSms({
        phone: order.customerPhone,
        orderNumber: order.orderNumber,
        courierName: courier,
        trackingNumber: tracking,
      }),

      // Email
      order.customerEmail
        ? sendOrderShippedEmail({
            order,
            customerEmail: order.customerEmail,
            customerName: order.customerName,
            courierName: courier,
            trackingNumber: tracking,
          })
        : Promise.resolve(null),
    ])
  } catch (err) {
    console.error('[Notifications] Failed to notify order shipped:', err)
  }
}

/**
 * 3. Notify Order Delivered (WhatsApp + SMS + Email)
 */
export async function notifyOrderDelivered(order: OrderNotificationData) {
  try {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.in'

    await Promise.allSettled([
      // WhatsApp
      (async () => {
        const text = buildDeliveredMessage({
          customerName: order.customerName,
          orderId: order.orderNumber,
          shopLink: appUrl,
        })
        const res = await sendWhatsAppText({ to: order.customerPhone, body: text })
        try {
          await prisma.whatsAppLog.create({
            data: {
              orderId: order.id,
              type: 'customer',
              template: 'delivered',
              phone: order.customerPhone,
              status: res.success ? 'sent' : 'failed',
              error: res.error,
            },
          })
        } catch {}
      })(),

      // SMS
      sendOrderDeliveredSms({
        phone: order.customerPhone,
        orderNumber: order.orderNumber,
      }),

      // Email
      order.customerEmail
        ? sendOrderDeliveredEmail({
            order,
            customerEmail: order.customerEmail,
            customerName: order.customerName,
          })
        : Promise.resolve(null),
    ])
  } catch (err) {
    console.error('[Notifications] Failed to notify order delivered:', err)
  }
}

/**
 * 4. Notify Website Contact Lead (Email + WhatsApp to Owner)
 */
export async function notifyContactInquiry(lead: {
  name: string
  phone: string
  email?: string
  message: string
}) {
  const ownerNumber = process.env.OWNER_WHATSAPP || '916374966736'

  await Promise.allSettled([
    // Email to Owner
    sendContactFormEmail(lead),

    // WhatsApp Alert to Owner
    (async () => {
      const body = buildContactAlertMessage(lead)
      await sendWhatsAppText({ to: ownerNumber, body })
    })(),
  ])
}

/**
 * Diagnostic status for all 3 channels (reads both Database SiteSettings and Environment Variables)
 */
export async function getLiveNotificationChannelsStatus() {
  const [wa, sms, email] = await Promise.all([
    getWhatsAppConfig(),
    getSmsConfig(),
    getEmailConfig(),
  ])

  return {
    whatsapp: {
      configured: wa.isConfigured && !wa.isSimulation,
      phoneId: wa.phoneId ? 'Configured' : 'Missing',
      token: wa.token ? 'Configured' : 'Missing',
    },
    sms: {
      configured: sms.isConfigured && !sms.isSimulation,
      fast2sms: sms.isFast2sms,
      twilio: sms.isTwilio,
    },
    email: {
      configured: email.isConfigured && !email.isSimulation,
      smtp: Boolean(email.host && !email.user.includes('@gmail.com')),
      gmail: Boolean(email.isConfigured && (email.user.includes('@gmail.com') || !email.host)),
    },
  }
}

export function getNotificationChannelsStatus() {
  return {
    whatsapp: {
      configured: isWhatsAppConfigured(),
      phoneId: process.env.WHATSAPP_PHONE_NUMBER_ID ? 'Configured' : 'Missing',
      token: process.env.WHATSAPP_ACCESS_TOKEN ? 'Configured' : 'Missing',
    },
    sms: {
      configured: isSmsConfigured(),
      fast2sms: !!process.env.FAST2SMS_API_KEY,
      twilio: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN),
    },
    email: {
      configured: isEmailConfigured(),
      smtp: !!(process.env.SMTP_HOST && process.env.SMTP_USER),
      gmail: !!(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD),
    },
  }
}
