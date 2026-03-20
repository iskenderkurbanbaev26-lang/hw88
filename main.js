const loadBtn = document.getElementById('loadBtn');
const searchInput = document.getElementById('searchInput');
const sortBtn = document.getElementById('sortBtn');
const productsContainer = document.getElementById('products');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');
let displayedProducts = [];  
let isSortedAsc = true;     
const API_URL = 'https://fakestoreapi.com/products';
const DEBOUNCE_DELAY = 300;
document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 Приложение готово!');
  setupEventListeners();
});
function setupEventListeners() {
  loadBtn.addEventListener('click', fetchProducts);
  let searchTimeout;
  searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      handleSearch(e.target.value);
    }, DEBOUNCE_DELAY);
  });
  sortBtn.addEventListener('click', toggleSort);
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchInput.blur();
  });
}
async function fetchProducts() {
  showLoading(true);
  hideError();
  loadBtn.disabled = true;
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('Пустой ответ от сервера');
    }
    allProducts = data;
    displayedProducts = [...allProducts];
    renderProducts(displayedProducts);
    enableControls(true);
    console.log(`✅ Загружено товаров: ${data.length}`);
  } catch (error) {
    showError(`❌ Ошибка: ${error.message}`);
    console.error('🔴 Ошибка загрузки:', error);
    
  } finally {
    showLoading(false);
    loadBtn.disabled = false;
  }
}
function renderProducts(products) {
  productsContainer.innerHTML = '';
  if (!products || products.length === 0) {
    productsContainer.innerHTML = `
      <div class="empty-state">
        <h3>😕 Товары не найдены</h3>
        <p>Попробуйте изменить поисковый запрос</p>
      </div>
    `;
    return;
  }
  products.forEach(product => {
    const card = createProductCard(product);
    productsContainer.appendChild(card);
  });
}
function createProductCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card';
  card.dataset.id = product.id;
  const safeTitle = escapeHtml(product.title);
  const safeDesc = escapeHtml(product.description);
  const safeCategory = escapeHtml(product.category);
  card.innerHTML = `
    <img 
      src="${escapeHtml(product.image)}" 
      alt="${safeTitle}" 
      class="product-image"
      onerror="this.src='https://via.placeholder.com/200x180?text=No+Image'"
      loading="lazy"
    >
    <div class="product-category">${safeCategory}</div>
    <h3 class="product-title">${safeTitle}</h3>
    <div class="product-price">$${product.price.toFixed(2)}</div>
    <p class="product-description">${safeDesc}</p>
    <div class="product-rating">
      ⭐ ${product.rating?.rate || 'N/A'} 
      <small>(${product.rating?.count || 0} оценок)</small>
    </div>
  `;
  return card;
}
function handleSearch(query) {
  const lowerQuery = query.toLowerCase().trim();
  displayedProducts = allProducts.filter(product => 
    product.title.toLowerCase().includes(lowerQuery)
  );
  if (!sortBtn.disabled) {
    applyCurrentSort();
  } else {
    renderProducts(displayedProducts);
  }
}
function toggleSort() {
  if (displayedProducts.length === 0) return;
  isSortedAsc = !isSortedAsc;
  applyCurrentSort();
}
function applyCurrentSort() {
  displayedProducts.sort((a, b) => {
    return isSortedAsc 
      ? a.price - b.price 
      : b.price - a.price;
  });
  sortBtn.classList.toggle('asc', isSortedAsc);
  sortBtn.classList.toggle('desc', !isSortedAsc);
  renderProducts(displayedProducts);
}
function showLoading(show) {
  loadingEl.classList.toggle('active', show);
}
function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.add('active');
}
function hideError() {
  errorEl.classList.remove('active');
  errorEl.textContent = '';
}
function enableControls(enable) {
  searchInput.disabled = !enable;
  sortBtn.disabled = !enable;
  if (enable) {
    searchInput.focus();
  }
}
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
window.app = {
  getProducts: () => allProducts,
  reload: fetchProducts,
  clear: () => {
    allProducts = [];
    displayedProducts = [];
    productsContainer.innerHTML = '';
    enableControls(false);
  }
};