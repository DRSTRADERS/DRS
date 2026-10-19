export const FB_PIXEL_ID = (process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID || '2097969587749730').replace(/[^0-9]/g, '')

export const pageview = () => {
  if (typeof window !== 'undefined' && (window as any).fbq) {
    ;(window as any).fbq('track', 'PageView')
  }
}

// Log standard and custom Meta Pixel events
export const event = (name: string, options: Record<string, any> = {}) => {
  if (typeof window !== 'undefined' && (window as any).fbq) {
    ;(window as any).fbq('track', name, options)
  }
}

// Convenient e-commerce event helpers
export const trackViewContent = (params: {
  content_name: string
  content_ids?: string[]
  content_type?: string
  value?: number
  currency?: string
}) => {
  event('ViewContent', {
    content_name: params.content_name,
    content_ids: params.content_ids || [],
    content_type: params.content_type || 'product',
    value: params.value,
    currency: params.currency || 'INR',
  })
}

export const trackAddToCart = (params: {
  content_name: string
  content_ids?: string[]
  content_type?: string
  value?: number
  currency?: string
}) => {
  event('AddToCart', {
    content_name: params.content_name,
    content_ids: params.content_ids || [],
    content_type: params.content_type || 'product',
    value: params.value,
    currency: params.currency || 'INR',
  })
}

export const trackInitiateCheckout = (params: {
  value?: number
  currency?: string
  num_items?: number
}) => {
  event('InitiateCheckout', {
    value: params.value,
    currency: params.currency || 'INR',
    num_items: params.num_items,
  })
}

export const trackPurchase = (params: {
  value: number
  currency?: string
  order_id?: string
  num_items?: number
}) => {
  event('Purchase', {
    value: params.value,
    currency: params.currency || 'INR',
    order_id: params.order_id,
    num_items: params.num_items,
  })
}
