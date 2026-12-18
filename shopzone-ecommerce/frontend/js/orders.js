async function loadOrders() {
  const container = document.getElementById('ordersContainer');

  if (!Store.getToken()) {
    container.innerHTML = `
      <div class="empty-state">
        <h2>Sign in to view your orders</h2>
        <p>Track deliveries, review past purchases, and manage your account.</p>
        <a href="auth.html?redirect=orders.html" class="btn btn-primary">Sign In / Register</a>
      </div>
    `;
    return;
  }

  try {
    const data = await apiRequest('/orders');
    const orders = data.orders || [];

    if (!orders.length) {
      container.innerHTML = `
        <div class="empty-state">
          <h2>No orders yet</h2>
          <p>Looks like you haven't placed an order with ShopZone yet.</p>
          <a href="index.html" class="btn btn-primary">Start Shopping</a>
        </div>
      `;
      return;
    }

    container.innerHTML = orders
      .map((order) => {
        const dateStr = new Date(order.created_at).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        });

        const itemsHTML = (order.items || [])
          .map(
            (item) => `
            <div class="order-item-row">
              <img src="${escapeHTML(item.product_image)}" alt="${escapeHTML(item.product_name)}" />
              <div style="flex:1;">
                <a href="product.html?id=${item.product_id}" style="font-weight:600;color:var(--text-main);">
                  ${escapeHTML(item.product_name)}
                </a>
                <div class="section-meta">Qty: ${item.quantity} &bull; ${formatINR(item.price)} each</div>
              </div>
              <strong>${formatINR(item.price * item.quantity)}</strong>
            </div>
          `
          )
          .join('');

        return `
          <div class="order-card">
            <div class="order-header">
              <div>ORDER PLACED <strong>${dateStr}</strong></div>
              <div>TOTAL <strong>${formatINR(order.total_amount)}</strong></div>
              <div>SHIP TO <strong>${escapeHTML(order.shipping_name)}, ${escapeHTML(order.shipping_city)}</strong></div>
              <div>ORDER # <strong>${escapeHTML(order.order_number)}</strong></div>
              <div><span class="status-pill">${escapeHTML(order.status)}</span></div>
            </div>
            <div class="order-body">
              ${itemsHTML}
              <div class="section-meta" style="margin-top:10px;">
                Payment: <strong>${escapeHTML(order.payment_method)}</strong> &bull;
                Delivering to: ${escapeHTML(order.shipping_address)}, ${escapeHTML(order.shipping_city)} - ${escapeHTML(order.shipping_pincode)}
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  } catch (err) {
    container.innerHTML = `<div class="alert alert-error">${escapeHTML(err.message)}</div>`;
  }
}

document.addEventListener('DOMContentLoaded', loadOrders);
