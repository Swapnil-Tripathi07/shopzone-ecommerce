// Shared API helper, auth state, currency formatter, navbar & cart badge logic
const API_BASE = '/api';

const Store = {
  getToken: () => localStorage.getItem('shopzone_token'),
  setToken: (token) => localStorage.setItem('shopzone_token', token),
  clearToken: () => localStorage.removeItem('shopzone_token'),

  getUser: () => {
    try {
      return JSON.parse(localStorage.getItem('shopzone_user') || 'null');
    } catch {
      return null;
    }
  },
  setUser: (user) => localStorage.setItem('shopzone_user', JSON.stringify(user)),
  clearUser: () => localStorage.removeItem('shopzone_user'),

  // Guest cart stored locally when not logged in
  getGuestCart: () => {
    try {
      return JSON.parse(localStorage.getItem('shopzone_guest_cart') || '[]');
    } catch {
      return [];
    }
  },
  setGuestCart: (items) => localStorage.setItem('shopzone_guest_cart', JSON.stringify(items)),
  clearGuestCart: () => localStorage.removeItem('shopzone_guest_cart'),

  logout: () => {
    Store.clearToken();
    Store.clearUser();
    window.location.href = 'index.html';
  }
};

async function apiRequest(endpoint, options = {}) {
  const token = Store.getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }
  return data;
}

function formatINR(amount) {
  return '₹' + Number(amount || 0).toLocaleString('en-IN');
}

function calcDiscount(price, originalPrice) {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

function renderStars(rating = 4.5) {
  const full = Math.round(rating);
  return '★'.repeat(Math.min(5, full)) + '☆'.repeat(Math.max(0, 5 - full));
}

function escapeHTML(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

async function addToCartGlobal(productId, quantity = 1, productSnapshot = null) {
  if (Store.getToken()) {
    try {
      const data = await apiRequest('/cart', {
        method: 'POST',
        body: JSON.stringify({ productId, quantity })
      });
      updateCartBadge(data.totalItems);
      showToast('Added to cart!');
      return true;
    } catch (err) {
      showToast(err.message);
      return false;
    }
  } else {
    // Guest cart fallback in localStorage
    const cart = Store.getGuestCart();
    const existing = cart.find((item) => item.product_id === Number(productId));
    if (existing) {
      existing.quantity += Number(quantity);
    } else if (productSnapshot) {
      cart.push({ ...productSnapshot, product_id: Number(productId), quantity: Number(quantity) });
    }
    Store.setGuestCart(cart);
    const total = cart.reduce((sum, i) => sum + i.quantity, 0);
    updateCartBadge(total);
    showToast('Added to cart!');
    return true;
  }
}

async function syncGuestCartToServer() {
  if (!Store.getToken()) return;
  const guestCart = Store.getGuestCart();
  if (!guestCart.length) return;
  for (const item of guestCart) {
    try {
      await apiRequest('/cart', {
        method: 'POST',
        body: JSON.stringify({ productId: item.product_id, quantity: item.quantity })
      });
    } catch {
      // Ignore individual sync failures
    }
  }
  Store.clearGuestCart();
}

function updateCartBadge(count) {
  const badge = document.getElementById('cartBadge');
  if (badge) {
    badge.textContent = count || 0;
  }
}

async function loadCartBadge() {
  if (Store.getToken()) {
    try {
      const data = await apiRequest('/cart');
      updateCartBadge(data.totalItems);
    } catch {
      updateCartBadge(0);
    }
  } else {
    const guestCart = Store.getGuestCart();
    const total = guestCart.reduce((sum, i) => sum + i.quantity, 0);
    updateCartBadge(total);
  }
}

function initNavbar() {
  const user = Store.getUser();
  const accountLink = document.getElementById('navAccountLink');
  if (accountLink) {
    if (user) {
      const firstName = user.name.split(' ')[0];
      accountLink.innerHTML = `<span class="line-1">Hello, ${escapeHTML(firstName)}</span><span class="line-2">Sign Out</span>`;
      accountLink.href = '#';
      accountLink.onclick = (e) => {
        e.preventDefault();
        Store.logout();
      };
    } else {
      accountLink.innerHTML = `<span class="line-1">Hello, sign in</span><span class="line-2">Account &amp; Lists</span>`;
      accountLink.href = 'auth.html';
    }
  }

  const searchForm = document.getElementById('navSearchForm');
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = (document.getElementById('navSearchInput')?.value || '').trim();
      const cat = document.getElementById('navSearchCategory')?.value || 'All';
      const params = new URLSearchParams();
      if (q) params.set('search', q);
      if (cat && cat !== 'All') params.set('category', cat);
      window.location.href = `index.html${params.toString() ? '?' + params.toString() : ''}#productsSection`;
    });
  }

  loadCartBadge();
}

document.addEventListener('DOMContentLoaded', initNavbar);
