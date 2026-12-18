let checkoutCart = { items: [], subtotal: 0, totalItems: 0 };

async function initCheckout() {
  if (!Store.getToken()) {
    window.location.href = 'auth.html?redirect=checkout.html';
    return;
  }

  const user = Store.getUser();
  if (user) {
    const nameInput = document.getElementById('shipName');
    const phoneInput = document.getElementById('shipPhone');
    if (nameInput && !nameInput.value) nameInput.value = user.name || '';
    if (phoneInput && !phoneInput.value) phoneInput.value = user.phone || '';
  }

  try {
    checkoutCart = await apiRequest('/cart');
    if (!checkoutCart.items.length) {
      document.getElementById('checkoutContainer').innerHTML = `
        <div class="empty-state">
          <h2>Your cart is empty</h2>
          <p>Add some products before proceeding to checkout.</p>
          <a href="index.html" class="btn btn-primary">Browse Products</a>
        </div>
      `;
      return;
    }

    const promoCode = (localStorage.getItem('shopzone_promo') || '').toUpperCase();
    const subtotal = checkoutCart.subtotal;
    const discount = promoCode === 'SAVE10' ? Math.round(subtotal * 0.1) : 0;
    const shipping = subtotal >= 999 ? 0 : 49;
    const total = Math.max(0, subtotal - discount + shipping);

    document.getElementById('checkoutItems').innerHTML = checkoutCart.items
      .map(
        (i) => `
        <div style="display:flex;justify-content:space-between;gap:10px;font-size:0.88rem;margin-bottom:10px;">
          <span>${escapeHTML(i.name)} &times; ${i.quantity}</span>
          <strong>${formatINR(i.price * i.quantity)}</strong>
        </div>
      `
      )
      .join('');

    document.getElementById('coSubtotal').textContent = formatINR(subtotal);
    document.getElementById('coShipping').textContent = shipping === 0 ? 'FREE' : formatINR(shipping);
    document.getElementById('coTotal').textContent = formatINR(total);

    if (discount > 0) {
      document.getElementById('coDiscountRow').style.display = 'flex';
      document.getElementById('coDiscount').textContent = '-' + formatINR(discount);
    }
  } catch (err) {
    document.getElementById('checkoutAlert').innerHTML = `<div class="alert alert-error">${escapeHTML(err.message)}</div>`;
  }

  document.getElementById('checkoutForm').addEventListener('submit', handlePlaceOrder);
}

async function handlePlaceOrder(e) {
  e.preventDefault();
  const alertBox = document.getElementById('checkoutAlert');
  const submitBtn = document.getElementById('placeOrderBtn');
  alertBox.innerHTML = '';

  const payload = {
    shipping_name: document.getElementById('shipName').value.trim(),
    shipping_phone: document.getElementById('shipPhone').value.trim(),
    shipping_address: document.getElementById('shipAddress').value.trim(),
    shipping_city: document.getElementById('shipCity').value.trim(),
    shipping_pincode: document.getElementById('shipPincode').value.trim(),
    payment_method: document.querySelector('input[name="paymentMethod"]:checked')?.value || 'COD',
    promo_code: localStorage.getItem('shopzone_promo') || ''
  };

  submitBtn.disabled = true;
  submitBtn.textContent = 'Placing Order...';

  try {
    const data = await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    localStorage.removeItem('shopzone_promo');
    updateCartBadge(0);

    document.getElementById('checkoutContainer').innerHTML = `
      <div class="empty-state">
        <div style="font-size:3rem;color:var(--success);margin-bottom:8px;">&#10004;</div>
        <h2>Thank you, your order is placed!</h2>
        <p>Order Number: <strong>${escapeHTML(data.order.order_number)}</strong></p>
        <p>Total Amount: <strong>${formatINR(data.order.total_amount)}</strong> (${escapeHTML(data.order.payment_method)})</p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:14px;">
          <a href="orders.html" class="btn btn-primary">View My Orders</a>
          <a href="index.html" class="btn btn-outline">Continue Shopping</a>
        </div>
      </div>
    `;
  } catch (err) {
    alertBox.innerHTML = `<div class="alert alert-error">${escapeHTML(err.message)}</div>`;
    submitBtn.disabled = false;
    submitBtn.textContent = 'Place Your Order';
  }
}

document.addEventListener('DOMContentLoaded', initCheckout);
