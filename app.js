// PeppyScrap - Luxury Fashion Store
// Product listing with dynamic loading, sections and filtering

class ProductStore {
    constructor() {
        this.products = [];
        this.filteredProducts = [];
        this.displayedCount = 0;
        this.itemsPerPage = 12;
        this.cart = [];
        this.activeFilters = {
            brand: '',
            price: '',
            sort: 'default',
            search: '',
            category: ''
        };

        this.init();
    }

    async init() {
        await this.loadProducts();
        this.populateBrandFilter();
        this.setupEventListeners();
        this.renderAllSections();
        this.applyFilters();
        this.updateStats();
        this.setupHeroCards();
    }

    async loadProducts() {
        try {
            const response = await fetch('ounass_products NEW FILE.json');
            this.products = await response.json();
            console.log(`Loaded ${this.products.length} products`);
        } catch (error) {
            console.error('Error loading products:', error);
        }
    }

    renderAllSections() {
        this.renderBrands();
        this.renderCategories();
        this.renderNewArrivals();
        this.renderPremiumPicks();
        this.renderExclusive();
        this.renderBudgetFriendly();
    }

    renderBrands() {
        const brandsGrid = document.getElementById('brandsGrid');
        if (!brandsGrid) return;

        // Count products per brand and get top brands
        const brandCounts = {};
        this.products.forEach(p => {
            brandCounts[p.brand] = (brandCounts[p.brand] || 0) + 1;
        });

        // Get top 6 brands by product count
        const topBrands = Object.entries(brandCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 6);

        brandsGrid.innerHTML = topBrands.map(([brand, count]) => {
            const sampleProduct = this.products.find(p => p.brand === brand);
            return `
                <div class="brand-card" data-brand="${brand}">
                    <div class="brand-initial">${brand.charAt(0)}</div>
                    <div class="brand-name">${brand}</div>
                    <div class="brand-count">${count} Products</div>
                </div>
            `;
        }).join('');

        // Add click handlers
        brandsGrid.querySelectorAll('.brand-card').forEach(card => {
            card.addEventListener('click', () => {
                const brand = card.dataset.brand;
                document.getElementById('brandFilter').value = brand;
                this.activeFilters.brand = brand;
                this.applyFilters();
                document.getElementById('all-products').scrollIntoView({ behavior: 'smooth' });
            });
        });
    }

    renderCategories() {
        const categoriesGrid = document.getElementById('categoriesGrid');
        if (!categoriesGrid) return;

        const categories = [
            {
                name: 'New Season',
                filter: 'NEW SEASON',
                icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>`
            },
            {
                name: 'New Designer',
                filter: 'NEW DESIGNER',
                icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>`
            },
            {
                name: 'Exclusive',
                filter: 'EXCLUSIVE',
                icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
            },
            {
                name: 'Premium',
                filter: 'PREMIUM',
                icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>`
            }
        ];

        categoriesGrid.innerHTML = categories.map(cat => {
            const categoryProducts = cat.filter === 'PREMIUM'
                ? this.products.filter(p => p.price.current >= 2000)
                : this.products.filter(p => p.details === cat.filter);

            const count = categoryProducts.length;
            const sampleImages = categoryProducts.slice(0, 4).map(p => p.image_url);

            return `
                <div class="category-card" data-category="${cat.filter}">
                    <div class="category-bg">
                        ${sampleImages.map(img => `<img src="${img}" alt="" loading="lazy">`).join('')}
                    </div>
                    <div class="category-overlay">
                        <div class="category-icon">${cat.icon}</div>
                        <div class="category-name">${cat.name}</div>
                        <div class="category-count">${count} Products</div>
                    </div>
                </div>
            `;
        }).join('');

        // Add click handlers
        categoriesGrid.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', () => {
                const category = card.dataset.category;
                if (category === 'PREMIUM') {
                    document.getElementById('priceFilter').value = '2000+';
                    this.activeFilters.price = '2000+';
                } else {
                    const categoryFilter = document.getElementById('categoryFilter');
                    if (categoryFilter) {
                        categoryFilter.value = category;
                    }
                    this.activeFilters.category = category;
                }
                this.applyFilters();
                document.getElementById('all-products').scrollIntoView({ behavior: 'smooth' });
            });
        });
    }

    renderNewArrivals() {
        const grid = document.getElementById('newArrivalsGrid');
        if (!grid) return;

        // New Season products
        const newArrivals = this.products
            .filter(p => p.details === 'NEW SEASON')
            .slice(0, 8);

        grid.innerHTML = newArrivals.map((product, index) =>
            this.createProductCardHTML(product, index)
        ).join('');

        this.attachProductCardListeners(grid);
    }

    renderPremiumPicks() {
        const grid = document.getElementById('premiumPicksGrid');
        if (!grid) return;

        // High-priced products
        const premiumPicks = this.products
            .filter(p => p.price.current >= 2000)
            .sort((a, b) => b.price.current - a.price.current)
            .slice(0, 4);

        grid.innerHTML = premiumPicks.map((product, index) =>
            this.createProductCardHTML(product, index)
        ).join('');

        this.attachProductCardListeners(grid);
    }

    renderExclusive() {
        const grid = document.getElementById('exclusiveGrid');
        if (!grid) return;

        // Exclusive products
        const exclusive = this.products
            .filter(p => p.details === 'EXCLUSIVE')
            .slice(0, 8);

        // If not enough exclusive, add NEW DESIGNER
        if (exclusive.length < 8) {
            const newDesigner = this.products
                .filter(p => p.details === 'NEW DESIGNER')
                .slice(0, 8 - exclusive.length);
            exclusive.push(...newDesigner);
        }

        grid.innerHTML = exclusive.map((product, index) =>
            this.createProductCardHTML(product, index)
        ).join('');

        this.attachProductCardListeners(grid);
    }

    renderBudgetFriendly() {
        const grid = document.getElementById('budgetGrid');
        if (!grid) return;

        // Products under AED 500
        const budgetProducts = this.products
            .filter(p => p.price.current <= 500)
            .sort((a, b) => a.price.current - b.price.current)
            .slice(0, 4);

        grid.innerHTML = budgetProducts.map((product, index) =>
            this.createProductCardHTML(product, index)
        ).join('');

        this.attachProductCardListeners(grid);
    }

    createProductCardHTML(product, index) {
        const colorDots = this.parseColors(product.colors);

        return `
            <div class="product-card" data-sku="${product.sku}" style="animation-delay: ${(index % 12) * 0.05}s">
                ${product.details ? `<span class="product-badge">${product.details}</span>` : ''}
                <div class="product-image">
                    <img src="${product.image_url}" alt="${product.product_name}" loading="lazy" 
                         onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"%3E%3Crect fill=\"%23131318\" width=\"100\" height=\"100\"/%3E%3Ctext x=\"50\" y=\"50\" text-anchor=\"middle\" dy=\".3em\" fill=\"%236b6b76\"%3ENo Image%3C/text%3E%3C/svg%3E'">
                    <div class="product-overlay">
                        <a href="${product.product_url}" class="product-btn buy-now-btn" target="_blank" onclick="event.stopPropagation()">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline; vertical-align: middle; margin-right: 6px;">
                                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                                <line x1="3" y1="6" x2="21" y2="6"></line>
                                <path d="M16 10a4 4 0 0 1-8 0"></path>
                            </svg>
                            Buy Now
                        </a>
                        <button class="product-btn quick-view-btn">Quick View</button>
                    </div>
                </div>
                <div class="product-info">
                    <div class="product-brand">${product.brand}</div>
                    <h3 class="product-name">${product.product_name}</h3>
                    <div class="product-price">
                        <span class="current-price">${product.price.current.toLocaleString()}</span>
                        <span class="currency">${product.price.currency}</span>
                    </div>
                    ${colorDots.length > 0 ? `
                        <div class="product-colors">
                            ${colorDots.map(color => `<span class="color-dot" style="background: ${color}"></span>`).join('')}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    attachProductCardListeners(container) {
        container.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.buy-now-btn')) {
                    const sku = card.dataset.sku;
                    window.location.href = `product.html?sku=${encodeURIComponent(sku)}`;
                }
            });
        });
    }

    populateBrandFilter() {
        const brands = [...new Set(this.products.map(p => p.brand))].sort();
        const brandSelect = document.getElementById('brandFilter');

        if (brandSelect) {
            brands.forEach(brand => {
                const option = document.createElement('option');
                option.value = brand;
                option.textContent = brand;
                brandSelect.appendChild(option);
            });
        }
    }

    setupEventListeners() {
        // Search
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            let searchTimeout;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    this.activeFilters.search = e.target.value.toLowerCase();
                    this.applyFilters();
                    if (e.target.value) {
                        document.getElementById('all-products').scrollIntoView({ behavior: 'smooth' });
                    }
                }, 300);
            });
        }

        // Filters
        const brandFilter = document.getElementById('brandFilter');
        if (brandFilter) {
            brandFilter.addEventListener('change', (e) => {
                this.activeFilters.brand = e.target.value;
                this.applyFilters();
            });
        }

        const priceFilter = document.getElementById('priceFilter');
        if (priceFilter) {
            priceFilter.addEventListener('change', (e) => {
                this.activeFilters.price = e.target.value;
                this.applyFilters();
            });
        }

        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.activeFilters.category = e.target.value;
                this.applyFilters();
            });
        }

        const sortFilter = document.getElementById('sortFilter');
        if (sortFilter) {
            sortFilter.addEventListener('change', (e) => {
                this.activeFilters.sort = e.target.value;
                this.applyFilters();
            });
        }

        // Reset filters
        const resetBtn = document.getElementById('resetFilters');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.resetFilters();
            });
        }

        // Load more
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                this.loadMore();
            });
        }

        // Smooth scroll for nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href && href.startsWith('#')) {
                    e.preventDefault();
                    const target = document.querySelector(href);
                    if (target) {
                        target.scrollIntoView({ behavior: 'smooth' });
                    }
                }
            });
        });
    }

    applyFilters() {
        let filtered = [...this.products];

        // Search filter
        if (this.activeFilters.search) {
            const search = this.activeFilters.search;
            filtered = filtered.filter(p =>
                p.product_name.toLowerCase().includes(search) ||
                p.brand.toLowerCase().includes(search)
            );
        }

        // Brand filter
        if (this.activeFilters.brand) {
            filtered = filtered.filter(p => p.brand === this.activeFilters.brand);
        }

        // Category filter
        if (this.activeFilters.category) {
            filtered = filtered.filter(p => p.details === this.activeFilters.category);
        }

        // Price filter
        if (this.activeFilters.price) {
            const [min, max] = this.activeFilters.price.split('-');
            if (max === '+') {
                filtered = filtered.filter(p => p.price.current >= parseInt(min));
            } else if (max) {
                filtered = filtered.filter(p =>
                    p.price.current >= parseInt(min) && p.price.current <= parseInt(max)
                );
            }
        }

        // Sort
        switch (this.activeFilters.sort) {
            case 'price-low':
                filtered.sort((a, b) => a.price.current - b.price.current);
                break;
            case 'price-high':
                filtered.sort((a, b) => b.price.current - a.price.current);
                break;
            case 'name':
                filtered.sort((a, b) => a.product_name.localeCompare(b.product_name));
                break;
        }

        this.filteredProducts = filtered;
        this.displayedCount = 0;
        this.renderProducts(true);
        this.updateResultsCount();
    }

    renderProducts(reset = false) {
        const grid = document.getElementById('productsGrid');
        const loadMoreBtn = document.getElementById('loadMoreBtn');

        if (!grid) return;

        if (reset) {
            grid.innerHTML = '';
            this.displayedCount = 0;
        }

        const startIndex = this.displayedCount;
        const endIndex = Math.min(startIndex + this.itemsPerPage, this.filteredProducts.length);
        const productsToRender = this.filteredProducts.slice(startIndex, endIndex);

        if (productsToRender.length === 0 && reset) {
            grid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: var(--text-muted);">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom: 16px; opacity: 0.5;">
                        <circle cx="11" cy="11" r="8"></circle>
                        <path d="m21 21-4.35-4.35"></path>
                    </svg>
                    <p style="font-size: 1.1rem; margin-bottom: 8px;">No products found</p>
                    <p style="font-size: 0.9rem;">Try adjusting your filters or search term</p>
                </div>
            `;
            if (loadMoreBtn) loadMoreBtn.style.display = 'none';
            return;
        }

        productsToRender.forEach((product, index) => {
            const cardHTML = this.createProductCardHTML(product, startIndex + index);
            grid.insertAdjacentHTML('beforeend', cardHTML);
        });

        // Attach listeners to new cards
        const newCards = grid.querySelectorAll('.product-card:not([data-listener])');
        newCards.forEach(card => {
            card.setAttribute('data-listener', 'true');
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.buy-now-btn')) {
                    const sku = card.dataset.sku;
                    window.location.href = `product.html?sku=${encodeURIComponent(sku)}`;
                }
            });
        });

        this.displayedCount = endIndex;

        // Show/hide load more button
        if (loadMoreBtn) {
            if (this.displayedCount >= this.filteredProducts.length) {
                loadMoreBtn.style.display = 'none';
            } else {
                loadMoreBtn.style.display = 'block';
            }
        }
    }

    parseColors(colors) {
        if (!colors || colors.length === 0) return [];

        return colors.slice(0, 4).map(color => {
            if (color.startsWith('RGB')) {
                return color.replace('RGB', 'rgb');
            }
            const colorMap = {
                'White': '#ffffff',
                'Black': '#000000',
                'Brown': '#8B4513',
                'Grey': '#808080',
                'Blue': '#0066cc',
                'Green': '#228B22',
                'Red': '#cc0000',
                'Yellow': '#ffd700',
                'Orange': '#ff8c00',
                'Pink': '#ff69b4',
                'Purple': '#800080'
            };
            return colorMap[color] || color;
        });
    }

    loadMore() {
        this.renderProducts(false);
    }

    showToast(message) {
        const existing = document.querySelector('.toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 2500);
    }

    resetFilters() {
        this.activeFilters = {
            brand: '',
            price: '',
            sort: 'default',
            search: '',
            category: ''
        };

        const searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.value = '';

        const brandFilter = document.getElementById('brandFilter');
        if (brandFilter) brandFilter.value = '';

        const priceFilter = document.getElementById('priceFilter');
        if (priceFilter) priceFilter.value = '';

        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) categoryFilter.value = '';

        const sortFilter = document.getElementById('sortFilter');
        if (sortFilter) sortFilter.value = 'default';

        this.applyFilters();
    }

    updateResultsCount() {
        const count = this.filteredProducts.length;
        const resultsCount = document.getElementById('resultsCount');
        if (resultsCount) {
            resultsCount.textContent = `Showing ${Math.min(this.displayedCount, count)} of ${count} product${count !== 1 ? 's' : ''}`;
        }
    }

    updateStats() {
        const productCount = document.getElementById('productCount');
        if (productCount) productCount.textContent = this.products.length;

        const uniqueBrands = [...new Set(this.products.map(p => p.brand))].length;
        const brandCount = document.getElementById('brandCount');
        if (brandCount) brandCount.textContent = uniqueBrands;
    }

    setupHeroCards() {
        const heroCards = document.querySelectorAll('.hero-card');
        const featuredProducts = this.products.slice(0, 3);

        heroCards.forEach((card, index) => {
            if (featuredProducts[index]) {
                card.style.backgroundImage = `url(${featuredProducts[index].image_url})`;
            }
        });
    }
}

// Initialize the store when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ProductStore();
});
