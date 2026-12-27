/**
 * Normalize a Shopify `orders/create` (or `orders/paid`) webhook payload
 * into the flat shape automation workflows usually need for WhatsApp alerts,
 * sheets, or CRM sync. Defensive: missing fields become null/empty instead
 * of throwing, because webhook payloads vary by store setup.
 *
 * Usage:
 *   const order = parseShopifyOrder(req.body);
 *   // { id, orderNumber, total, currency, paymentStatus, customer, items, ... }
 */
export function parseShopifyOrder(payload = {}) {
  const customer = payload.customer ?? {};
  const shipping = payload.shipping_address ?? {};
  const items = Array.isArray(payload.line_items) ? payload.line_items : [];

  const customerName =
    [customer.first_name, customer.last_name].filter(Boolean).join(" ") ||
    shipping.name ||
    null;

  return {
    id: payload.id ?? null,
    orderNumber: payload.order_number ?? payload.number ?? null,
    name: payload.name ?? null,
    total: payload.total_price != null ? Number(payload.total_price) : null,
    subtotal: payload.subtotal_price != null ? Number(payload.subtotal_price) : null,
    currency: payload.currency ?? null,
    paymentStatus: payload.financial_status ?? null,
    fulfillmentStatus: payload.fulfillment_status ?? "unfulfilled",
    createdAt: payload.created_at ?? null,
    customer: {
      name: customerName,
      email: customer.email ?? payload.email ?? null,
      phone: customer.phone ?? shipping.phone ?? payload.phone ?? null,
    },
    shippingCity: shipping.city ?? null,
    shippingCountry: shipping.country_code ?? shipping.country ?? null,
    items: items.map((item) => ({
      title: item.title ?? null,
      variant: item.variant_title ?? null,
      quantity: item.quantity ?? 0,
      price: item.price != null ? Number(item.price) : null,
      sku: item.sku ?? null,
    })),
    itemCount: items.reduce((sum, item) => sum + (item.quantity ?? 0), 0),
    note: payload.note ?? null,
    tags: payload.tags
      ? String(payload.tags).split(",").map((tag) => tag.trim()).filter(Boolean)
      : [],
  };
}
