let cartState = { items: [], subtotal: 0, totalItems: 0 };
let appliedPromo = localStorage.getItem('shopzone_promo') || '';

async function loadCart() {
  const listEl = document.getElementById('cartItemsList');
  const summaryEl = document.getElementById('cartSummaryCard');

  if (Store.getToken()) {
    try {
      cartState = await apiRequest('/cart');
    } catch (err) {
      listEl.innerHTML = `<div class="alert alert-error">${escapeHTML(err.message)}</div>`;
      return;
    }
  } else {
    const items = Store.getGuestCart();
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
    cartState = { items, subtotal, totalItems };
  }

  updateCartBadge(cartState.totalItems);

  if (!cartState.items.length) {
    listEl.innerHTML = `
      <div class="empty-state" style="box-shadow:none;padding:36px 12px;">
        <h2>Your ShopZone Cart is empty</h2>
        <p>Browse our latest deals and add items to get started.</p>
        <a href="index.html" class="btn btn-primary">Shop Now</a>
      </div>
    `;
    summaryEl.style.display = 'none';
    return;
  }

  summaryEl.style.display = 'block';
  listEl.innerHTML = cartState.items
    .map(
      (item) => `
      <div class="cart-item">
        <a href="product.html?id=${item.product_id}">
          <img src="${escapeHTML(item.image_url)}" alt="${escapeHTML(item.name)}" />
        </a>
        <div>
          <a href="product.html?id=${item.product_id}" class="cart-item-title">${escapeHTML(item.name)}</a>
          <div class="delivery-note"><strong>In Stock</strong> &bull; Eligible for FREE Delivery</div>
          <div class="cart-item-controls">
            <div class="qty-stepper">
              <button onclick="changeQty(${item.product_id}, ${item.quantity - 1})">&minus;</button>
              <span>${item.quantity}</span>
              <button onclick="changeQty(${item.product_id}, ${item.quantity + 1})">+</button>
            </div>
            <button class="btn btn-danger" onclick="removeItem(${item.product_id})">Remove</button>
          </div>
        </div>
        <div style="text-align:right;">
          <div class="price-current" style="font-size:1.15rem;">${formatINR(item.price * item.quantity)}</div>
          <div class="section-meta">${formatINR(item.price)} each</div>
        </div>
      </div>
    `
    )
    .join('');

  renderSummary();
}

function renderSummary() {
  const subtotal = cartState.subtotal;
  const discount = appliedPromo === 'SAVE10' ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal >= 999 ? 0 : 49;
  const total = Math.max(0, subtotal - discount + shipping);

  document.getElementById('summaryItemCount').textContent = cartState.totalItems;
  document.getElementById('summarySubtotal').textContent = formatINR(subtotal);
  document.getElementById('summaryShipping').textContent = shipping === 0 ? 'FREE' : formatINR(shipping);
  document.getElementById('summaryTotal').textContent = formatINR(total);

  const discountRow = document.getElementById('summaryDiscountRow');
  if (discount > 0) {
    discountRow.style.display = 'flex';
    document.getElementById('summaryDiscount').textContent = '-' + formatINR(discount);
  } else {
    discountRow.style.display = 'none';
  }

  const promoInput = document.getElementById('promoInput');
  if (promoInput && appliedPromo) promoInput.value = appliedPromo;
}

async function changeQty(productId, newQty) {
  if (Store.getToken()) {
    try {
      await apiRequest(`/cart/${productId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity: newQty })
      });
      await loadCart();
    } catch (err) {
      showToast(err.message);
    }
  } else {
    let cart = Store.getGuestCart();
    if (newQty <= 0) {
      cart = cart.filter((i) => i.product_id !== productId);
    } else {
      const target = cart.find((i) => i.product_id === productId);
      if (target) target.quantity = newQty;
    }
    Store.setGuestCart(cart);
    await loadCart();
  }
}

async function removeItem(productId) {
  await changeQty(productId, 0);
  showToast('Item removed from cart.');
}

function applyPromo() {
  const input = document.getElementById('promoInput');
  const code = (input?.value || '').trim().toUpperCase();
  const msg = document.getElementById('promoMsg');

  if (code === 'SAVE10') {
    appliedPromo = 'SAVE10';
    localStorage.setItem('shopzone_promo', 'SAVE10');
    msg.innerHTML = `<span style="color:var(--success);font-weight:600;">Coupon SAVE10 applied! (10% off)</span>`;
    renderSummary();
  } else if (!code) {
    appliedPromo = '';
    localStorage.removeItem('shopzone_promo');
    msg.textContent = '';
    renderSummary();
  } else {
    msg.innerHTML = `<span style="color:var(--danger);">Invalid code. Try SAVE10.</span>`;
  }
}

function proceedToCheckout() {
  if (!Store.getToken()) {
    window.location.href = 'auth.html?redirect=checkout.html';
    return;
  }
  window.location.href = 'checkout.html';
}

document.addEventListener('DOMContentLoaded', loadCart);
