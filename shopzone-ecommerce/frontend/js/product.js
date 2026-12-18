let currentProduct = null;

async function loadProductDetails() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const container = document.getElementById('productDetailContainer');

  if (!id) {
    container.innerHTML = `<div class="empty-state"><h2>Product not specified</h2><a href="index.html" class="btn btn-primary">Back to Home</a></div>`;
    return;
  }

  try {
    const data = await apiRequest(`/products/${id}`);
    currentProduct = data.product;
    const p = currentProduct;
    const discount = calcDiscount(p.price, p.original_price);

    document.title = `${p.name} | ShopZone`;
    document.getElementById('breadcrumb').innerHTML = `
      <a href="index.html">Home</a> &rsaquo;
      <a href="index.html?category=${encodeURIComponent(p.category)}#productsSection">${escapeHTML(p.category)}</a> &rsaquo;
      <span>${escapeHTML(p.name)}</span>
    `;

    const specRows = Object.entries(p.specs || {})
      .map(([k, v]) => `<tr><th>${escapeHTML(k)}</th><td>${escapeHTML(v)}</td></tr>`)
      .join('');

    const qtyOptions = Array.from({ length: Math.min(10, Math.max(1, p.stock)) }, (_, i) => {
      const n = i + 1;
      return `<option value="${n}">${n}</option>`;
    }).join('');

    container.innerHTML = `
      <div class="detail-card">
        <div class="detail-image-box">
          <img src="${escapeHTML(p.image_url)}" alt="${escapeHTML(p.name)}" />
        </div>

        <div class="detail-info">
          <div class="detail-brand">${escapeHTML(p.brand || p.category)}</div>
          <h1>${escapeHTML(p.name)}</h1>
          <div class="product-rating">
            <span class="stars">${renderStars(p.rating)}</span>
            <strong>${Number(p.rating).toFixed(1)}</strong>
            <span class="review-count">${p.reviews_count.toLocaleString('en-IN')} ratings</span>
          </div>

          <div class="detail-price-box">
            <div class="price-row">
              ${discount > 0 ? `<span class="price-discount" style="font-size:1.3rem;">-${discount}%</span>` : ''}
              <span class="price-current">${formatINR(p.price)}</span>
            </div>
            ${p.original_price > p.price ? `<div class="price-mrp">M.R.P.: ${formatINR(p.original_price)} (Inclusive of all taxes)</div>` : ''}
          </div>

          <p class="detail-desc">${escapeHTML(p.description)}</p>

          ${specRows ? `<h3 style="margin-bottom:8px;font-size:1rem;">Key Specifications</h3><table class="specs-table">${specRows}</table>` : ''}
        </div>

        <aside class="buy-box">
          <div class="price-current">${formatINR(p.price)}</div>
          <div class="delivery-note"><strong>FREE Delivery</strong> on orders above ₹999. Order within 4 hrs for next-day dispatch.</div>
          ${p.stock > 0 ? `<div class="stock-ok">In Stock (${p.stock} left)</div>` : `<div class="stock-out">Currently Unavailable</div>`}

          ${p.stock > 0 ? `
            <div class="qty-select">
              <label for="detailQty"><strong>Quantity:</strong></label>
              <select id="detailQty">${qtyOptions}</select>
            </div>
            <button class="btn btn-primary btn-block" onclick="handleDetailAddToCart(false)">Add to Cart</button>
            <button class="btn btn-orange btn-block" onclick="handleDetailAddToCart(true)">Buy Now</button>
          ` : ''}

          <ul class="buy-perks">
            <li>&#10003; 7 Days Replacement Guarantee</li>
            <li>&#10003; Cash on Delivery Available</li>
            <li>&#10003; Secure Encrypted Payments</li>
            <li>&#10003; Sold &amp; Fulfilled by ShopZone</li>
          </ul>
        </aside>
      </div>
    `;

    renderRelatedProducts(data.related || []);
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><h2>Product not found</h2><p>${escapeHTML(err.message)}</p><a href="index.html" class="btn btn-primary">Continue Shopping</a></div>`;
  }
}

async function handleDetailAddToCart(goToCheckout = false) {
  if (!currentProduct) return;
  const qty = Number(document.getElementById('detailQty')?.value || 1);
  const snapshot = {
    name: currentProduct.name,
    brand: currentProduct.brand,
    category: currentProduct.category,
    price: currentProduct.price,
    original_price: currentProduct.original_price,
    image_url: currentProduct.image_url,
    stock: currentProduct.stock
  };

  const ok = await addToCartGlobal(currentProduct.id, qty, snapshot);
  if (ok && goToCheckout) {
    window.location.href = Store.getToken() ? 'checkout.html' : 'auth.html?redirect=checkout.html';
  }
}

function renderRelatedProducts(products) {
  const wrap = document.getElementById('relatedSection');
  const grid = document.getElementById('relatedGrid');
  if (!products.length) {
    wrap.style.display = 'none';
    return;
  }

  wrap.style.display = 'block';
  grid.innerHTML = products
    .map(
      (p) => `
      <article class="product-card">
        <a href="product.html?id=${p.id}" class="product-img-wrap">
          <img src="${escapeHTML(p.image_url)}" alt="${escapeHTML(p.name)}" loading="lazy" />
        </a>
        <div class="product-body">
          <div class="product-brand">${escapeHTML(p.brand || p.category)}</div>
          <a href="product.html?id=${p.id}" class="product-title">${escapeHTML(p.name)}</a>
          <div class="price-row">
            <span class="price-current">${formatINR(p.price)}</span>
          </div>
          <a href="product.html?id=${p.id}" class="btn btn-outline btn-block" style="margin-top:auto;">View Details</a>
        </div>
      </article>
    `
    )
    .join('');
}

document.addEventListener('DOMContentLoaded', loadProductDetails);
