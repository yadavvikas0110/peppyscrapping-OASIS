// Product Detail Page Handler
class ProductDetail {
    constructor() {
        this.products = [];
        this.currentProduct = null;
        this.init();
    }

    async init() {
        await this.loadProducts();
        this.loadProductFromURL();
    }

    async loadProducts() {
        try {
            const response = await fetch('ounass_products NEW FILE.json');
            this.products = await response.json();
        } catch (error) {
            console.error('Error loading products:', error);
        }
    }

    loadProductFromURL() {
        const params = new URLSearchParams(window.location.search);
        const sku = params.get('sku');

        if (!sku) {
            window.location.href = 'index.html';
            return;
        }

        this.currentProduct = this.products.find(p => p.sku === sku);

        if (!this.currentProduct) {
            window.location.href = 'index.html';
            return;
        }

        this.renderProduct();
        this.renderRecommendations();
        this.setupEventListeners();
    }

    renderProduct() {
        const product = this.currentProduct;

        // Update page title
        document.title = `${product.product_name} | PeppyScrap`;

        // Breadcrumb
        document.getElementById('breadcrumbBrand').textContent = product.brand;
        document.getElementById('breadcrumbProduct').textContent = product.product_name;

        // Badge
        const badge = document.getElementById('productBadge');
        if (product.details) {
            badge.textContent = product.details;
            badge.style.display = 'block';
        } else {
            badge.style.display = 'none';
        }

        // Main image
        document.getElementById('mainImage').src = product.image_url;
        document.getElementById('mainImage').alt = product.product_name;

        // Thumbnails
        const thumbnailStrip = document.getElementById('thumbnailStrip');
        thumbnailStrip.innerHTML = '';
        if (product.images && product.images.length > 0) {
            product.images.forEach((img, index) => {
                const thumb = document.createElement('img');
                thumb.src = img;
                thumb.className = `thumbnail${index === 0 ? ' active' : ''}`;
                thumb.alt = `${product.product_name} - Image ${index + 1}`;
                thumb.addEventListener('click', () => this.selectImage(img, thumb));
                thumbnailStrip.appendChild(thumb);
            });
        }

        // Product info
        document.getElementById('productBrand').textContent = product.brand;
        document.getElementById('productTitle').textContent = product.product_name;
        document.getElementById('productPrice').textContent = `${product.price.current.toLocaleString()} ${product.price.currency}`;
        document.getElementById('productSku').textContent = product.sku;

        // Colors
        if (product.colors && product.colors.length > 0) {
            document.getElementById('colorsSection').style.display = 'flex';
            const colorOptions = document.getElementById('colorOptions');
            colorOptions.innerHTML = '';
            product.colors.forEach((color, index) => {
                const colorEl = document.createElement('div');
                colorEl.className = `color-option${index === 0 ? ' active' : ''}`;
                colorEl.style.background = this.parseColor(color);
                colorEl.addEventListener('click', () => this.selectColor(colorEl));
                colorOptions.appendChild(colorEl);
            });
        }

        // Buy button
        document.getElementById('buyNowBtn').href = product.product_url;
    }

    selectImage(imgSrc, thumbElement) {
        document.getElementById('mainImage').src = imgSrc;
        document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
        thumbElement.classList.add('active');
    }

    selectColor(colorElement) {
        document.querySelectorAll('.color-option').forEach(c => c.classList.remove('active'));
        colorElement.classList.add('active');
    }

    parseColor(color) {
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
    }

    renderRecommendations() {
        const product = this.currentProduct;

        // Same brand products
        const sameBrand = this.products
            .filter(p => p.brand === product.brand && p.sku !== product.sku)
            .slice(0, 4);

        this.renderProductGrid('sameBrandProducts', sameBrand, 'No other products from this brand');

        // Similar products (different brand, similar price range or same category)
        const priceMin = product.price.current * 0.5;
        const priceMax = product.price.current * 1.5;

        let similar = this.products
            .filter(p =>
                p.sku !== product.sku &&
                p.brand !== product.brand &&
                (p.details === product.details || (p.price.current >= priceMin && p.price.current <= priceMax))
            )
            .slice(0, 4);

        // If not enough, fill with random products
        if (similar.length < 4) {
            const additional = this.products
                .filter(p => p.sku !== product.sku && !similar.find(s => s.sku === p.sku))
                .sort(() => Math.random() - 0.5)
                .slice(0, 4 - similar.length);
            similar = [...similar, ...additional];
        }

        this.renderProductGrid('similarProducts', similar, 'No similar products found');
    }

    renderProductGrid(containerId, products, emptyMessage) {
        const container = document.getElementById(containerId);

        if (products.length === 0) {
            container.innerHTML = `<div class="no-products">${emptyMessage}</div>`;
            return;
        }

        container.innerHTML = products.map(product => `
            <a href="product.html?sku=${encodeURIComponent(product.sku)}" class="rec-product-card">
                <div class="rec-product-image">
                    <img src="${product.image_url}" alt="${product.product_name}" loading="lazy"
                         onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"%3E%3Crect fill=\"%23131318\" width=\"100\" height=\"100\"/%3E%3Ctext x=\"50\" y=\"50\" text-anchor=\"middle\" dy=\".3em\" fill=\"%236b6b76\"%3ENo Image%3C/text%3E%3C/svg%3E'">
                </div>
                <div class="rec-product-info">
                    <div class="rec-product-brand">${product.brand}</div>
                    <h3 class="rec-product-name">${product.product_name}</h3>
                    <div class="rec-product-price">${product.price.current.toLocaleString()} ${product.price.currency}</div>
                </div>
            </a>
        `).join('');
    }

    setupEventListeners() {
        // Wishlist button
        document.getElementById('addToWishlist').addEventListener('click', () => {
            this.showToast('Added to wishlist!');
        });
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
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ProductDetail();
});
