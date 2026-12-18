let allProductsCache = [];
let currentCategory = 'All';
let currentSearch = '';
let currentSort = 'featured';

async function loadProducts() {
  const grid = document.getElementById('productGrid');
  const titleEl = document.getElementById('sectionTitle');
  const metaEl = document.getElementById('resultsCount');

  grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;"><p>Loading products...</p></div>';

  const params = new URLSearchParams();
  if (currentSearch) params.set('search', currentSearch);
  if (currentCategory && currentCategory !== 'All') params.set('category', currentCategory);
  if (currentSort) params.set('sort', currentSort);

  try {
    const data = await apiRequest(`/products?${params.toString()}`);
    allProductsCache = data.products || [];

    if (currentSearch) {
      titleEl.textContent = `Results for "${currentSearch}"`;
    } else if (currentCategory !== 'All') {
      titleEl.textContent = currentCategory;
    } else {
      titleEl.textContent = 'Featured Products';
    }

    metaEl.textContent = `${data.count} item${data.count === 1 ? '' : 's'} found`;
    renderProductGrid(grid, allProductsCache);
  } catch (err) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h2>Unable to load products</h2><p>${escapeHTML(err.message)}</p></div>`;
  }
}

function renderProductGrid(container, products) {
  if (!products.length) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;">
        <h2>No matching products found</h2>
        <p>Try clearing your search or switching to another category.</p>
        <button class="btn btn-primary" onclick="resetFilters()">View All Products</button>
      </div>
    `;
    return;
  }

  container.innerHTML = products
    .map((p) => {
      const discount = calcDiscount(p.price, p.original_price);
      const encodedName = escapeHTML(p.name);
      return `
        <article class="product-card">
          ${p.badge ? `<span class="product-badge">${escapeHTML(p.badge)}</span>` : ''}
          <a href="product.html?id=${p.id}" class="product-img-wrap">
            <img src="${escapeHTML(p.image_url)}" alt="${encodedName}" loading="lazy" />
          </a>
          <div class="product-body">
            <div class="product-brand">${escapeHTML(p.brand || p.category)}</div>
            <a href="product.html?id=${p.id}" class="product-title">${encodedName}</a>
            <div class="product-rating">
              <span class="stars">${renderStars(p.rating)}</span>
              <span>${Number(p.rating).toFixed(1)}</span>
              <span class="review-count">(${p.reviews_count.toLocaleString('en-IN')})</span>
            </div>
            <div class="price-row">
              <span class="price-current">${formatINR(p.price)}</span>
              ${p.original_price > p.price ? `<span class="price-mrp">${formatINR(p.original_price)}</span>` : ''}
              ${discount > 0 ? `<span class="price-discount">-${discount}%</span>` : ''}
            </div>
            <div class="delivery-note"><strong>FREE Delivery</strong> by Tomorrow</div>
            <div class="product-actions">
              <button class="btn btn-primary btn-block" onclick="handleQuickAdd(${p.id})">Add to Cart</button>
              <a href="product.html?id=${p.id}" class="btn btn-outline">View</a>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

async function handleQuickAdd(productId) {
  const product = allProductsCache.find((p) => p.id === productId);
  const snapshot = product
    ? {
        name: product.name,
        brand: product.brand,
        category: product.category,
        price: product.price,
        original_price: product.original_price,
        image_url: product.image_url,
        stock: product.stock
      }
    : null;
  await addToCartGlobal(productId, 1, snapshot);
}

function setCategoryFilter(category) {
  currentCategory = category;
  document.querySelectorAll('.nav-sub-link[data-category]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.category.toLowerCase() === category.toLowerCase());
  });
  const select = document.getElementById('navSearchCategory');
  if (select) {
    select.value = category;
  }
  loadProducts();
  document.getElementById('productsSection')?.scrollIntoView({ behavior: 'smooth' });
}

function resetFilters() {
  currentCategory = 'All';
  currentSearch = '';
  currentSort = 'featured';
  const input = document.getElementById('navSearchInput');
  if (input) input.value = '';
  const select = document.getElementById('navSearchCategory');
  if (select) select.value = 'All';
  const sortEl = document.getElementById('sortSelect');
  if (sortEl) sortEl.value = 'featured';
  document.querySelectorAll('.nav-sub-link[data-category]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.category === 'All');
  });
  window.history.replaceState({}, '', 'index.html');
  loadProducts();
}

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  currentSearch = params.get('search') || '';
  currentCategory = params.get('category') || 'All';

  const input = document.getElementById('navSearchInput');
  if (input && currentSearch) input.value = currentSearch;

  const select = document.getElementById('navSearchCategory');
  if (select) select.value = currentCategory;

  document.querySelectorAll('.nav-sub-link[data-category]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.category.toLowerCase() === currentCategory.toLowerCase());
    btn.addEventListener('click', () => setCategoryFilter(btn.dataset.category));
  });

  const sortSelect = document.getElementById('sortSelect');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      loadProducts();
    });
  }

  loadProducts();
});
