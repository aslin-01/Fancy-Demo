const STORAGE_PRODUCTS_KEY = 'cf_db_products_cache_v1';
const STORAGE_CATEGORIES_KEY = 'cf_db_categories_cache_v1';
const LEGACY_STORAGE_KEYS = ['cf_products_list_v5', 'cf_categories_list_v5'];
const API_URL = 'http://localhost:5000/api';

class ProductService {
  constructor() {
    this.subscribers = new Set();
    this.clearLegacyCache();
    this.products = this.loadProducts();
    this.categories = this.loadCategories();
    this.productsLoaded = false;
    this.syncWithBackend();
  }

  clearLegacyCache() {
    if (typeof window === 'undefined') return;
    try {
      LEGACY_STORAGE_KEYS.forEach((k) => window.localStorage.removeItem(k));
    } catch { }
  }

  // Load previously synced DB products cache (empty array until DB syncs)
  loadProducts() {
    if (typeof window === 'undefined') return [];
    try {
      const stored = window.localStorage.getItem(STORAGE_PRODUCTS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse cached products:', e);
    }
    return [];
  }

  deriveCategoriesFromProducts(productsList) {
    const map = new Map();
    (productsList || []).forEach((p) => {
      if (p.isActive === false) return;
      const catName = String(p.category || '').trim();
      if (!catName) return;
      const key = catName.toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          name: catName,
          slug: catName,
          image: p.image || '',
          isActive: true,
        });
      }
    });
    return Array.from(map.values());
  }

  loadCategories() {
    if (typeof window === 'undefined') return [];
    try {
      const stored = window.localStorage.getItem(STORAGE_CATEGORIES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse cached categories:', e);
    }
    return [];
  }

  saveProducts(list) {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(list));
    } catch (e) {
      console.warn('Products cache exceeded localStorage quota, skipping cache write:', e);
    }
  }

  saveCategories(list) {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_CATEGORIES_KEY, JSON.stringify(list));
    } catch (e) {
      console.error('Failed to save categories to localStorage:', e);
    }
  }

  notify() {
    this.subscribers.forEach((cb) => {
      try {
        cb({
          products: [...this.products],
          categories: [...this.categories],
          productsLoaded: this.productsLoaded,
        });
      } catch (err) {
        console.error('Subscriber notify error:', err);
      }
    });
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  // Backend sync helper — strict DB source of truth
  async syncWithBackend() {
    if (this._syncPromise) return this._syncPromise;
    this._syncPromise = (async () => {
      try {
        const [prodRes, catRes] = await Promise.allSettled([
          fetch(`${API_URL}/products?view=summary`, {
            cache: 'no-cache',
            signal: AbortSignal.timeout(35000),
          }),
          fetch(`${API_URL}/attributes/categories`, {
            cache: 'no-cache',
            signal: AbortSignal.timeout(30000),
          }),
        ]);

        let updated = false;

        if (prodRes.status === 'fulfilled' && prodRes.value.ok) {
          const json = await prodRes.value.json();
          const serverProducts = json.data || json;
          if (Array.isArray(serverProducts)) {
            this.products = serverProducts.map((p) => {
              const resolvedImg =
                p.image ||
                (Array.isArray(p.gallery) && p.gallery[0]) ||
                (Array.isArray(p.images) && p.images[0]) ||
                (Array.isArray(p.colors) && p.colors[0]?.images && p.colors[0].images[0]) ||
                '';
              return {
                ...p,
                id: p._id || p.id,
                image: resolvedImg,
                gallery: Array.isArray(p.gallery) ? p.gallery : Array.isArray(p.images) ? p.images : [],
                images: Array.isArray(p.images) ? p.images : Array.isArray(p.gallery) ? p.gallery : [],
                colors: Array.isArray(p.colors) ? p.colors : [],
                isActive: p.isActive !== false,
                inStock: p.inStock !== false,
              };
            });
            this.saveProducts(this.products);
            updated = true;
          }
        }

        let loadedServerCategories = false;
        if (catRes.status === 'fulfilled' && catRes.value.ok) {
          const catJson = await catRes.value.json();
          const serverCats = catJson.data || catJson;
          if (Array.isArray(serverCats) && serverCats.length > 0) {
            this.categories = serverCats.map((c) => {
              const matchingProd = this.products.find(
                (p) => p.category && c.name && p.category.toLowerCase() === c.name.toLowerCase()
              );
              return {
                ...c,
                image: c.image || matchingProd?.image || '',
                isActive: c.isActive !== false,
              };
            });
            this.saveCategories(this.categories);
            loadedServerCategories = true;
            updated = true;
          }
        }

        if (!loadedServerCategories) {
          this.categories = this.deriveCategoriesFromProducts(this.products);
          this.saveCategories(this.categories);
          updated = true;
        }

        this.productsLoaded = true;
        if (updated || this.productsLoaded) {
          this.notify();
        }
      } catch {
        this.productsLoaded = true;
        this.notify();
      } finally {
        this._syncPromise = null;
      }
    })();
    return this._syncPromise;
  }

  // --- Products API ---

  getAllProducts() {
    return [...this.products];
  }

  getActiveProducts() {
    return this.products.filter((p) => p.isActive !== false && p.inStock !== false);
  }

  getProductById(id) {
    if (!id) return null;
    const strId = String(id).toLowerCase();
    return this.products.find(
      (p) => String(p.id).toLowerCase() === strId ||
        String(p._id).toLowerCase() === strId ||
        String(p.sku).toLowerCase() === strId
    ) || null;
  }

  async addProduct(data) {
    const slug = (data.name || 'product')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const uniqueId = `${slug}-${Date.now().toString().slice(-4)}`;
    const uniqueSku = data.sku || `CF-${(data.category || 'SAR').slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    const newProduct = {
      id: uniqueId,
      _id: uniqueId,
      sku: uniqueSku,
      name: data.name.trim(),
      category: data.category || '',
      subcategory: data.subcategory || '',
      fabric: data.fabric || '',
      color: data.color || '',
      occasion: data.occasion || '',
      price: Number(data.price) || 0,
      mrp: Number(data.mrp) || Math.round(Number(data.price) * 1.25),
      rating: Number(data.rating) || 5.0,
      reviews: Number(data.reviews) || 1,
      image: data.image || '',
      images: Array.isArray(data.images) && data.images.length > 0 ? data.images : (data.image ? [data.image] : []),
      description: data.description || '',
      length: data.length || '',
      blousePiece: data.blousePiece || '',
      washCare: data.washCare || '',
      inStock: data.inStock !== false,
      isActive: data.isActive !== false,
      isBestSeller: Boolean(data.isBestSeller),
      isNew: Boolean(data.isNew),
      brand: data.brand || 'CF Handlooms',
      stock: data.stock !== undefined ? Number(data.stock) : 15,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.products = [newProduct, ...this.products];
    this.saveProducts(this.products);
    this.notify();

    try {
      fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct),
      }).catch(() => { });
    } catch { }

    return newProduct;
  }

  async updateProduct(id, updates) {
    const targetIndex = this.products.findIndex((p) => p.id === id || p._id === id);
    if (targetIndex === -1) {
      throw new Error(`Product with ID "${id}" not found`);
    }

    const current = this.products[targetIndex];
    const updatedProduct = {
      ...current,
      ...updates,
      price: updates.price !== undefined ? Number(updates.price) : current.price,
      mrp: updates.mrp !== undefined ? Number(updates.mrp) : current.mrp,
      stock: updates.stock !== undefined ? Number(updates.stock) : current.stock,
      inStock: updates.inStock !== undefined ? Boolean(updates.inStock) : current.inStock,
      isActive: updates.isActive !== undefined ? Boolean(updates.isActive) : current.isActive,
      updatedAt: new Date().toISOString(),
    };

    if (updates.image && (!updates.images || updates.images.length === 0)) {
      updatedProduct.images = [updates.image];
    }

    this.products[targetIndex] = updatedProduct;
    this.saveProducts(this.products);
    this.notify();

    try {
      fetch(`${API_URL}/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProduct),
      }).catch(() => { });
    } catch { }

    return updatedProduct;
  }

  async deleteProduct(id) {
    const target = this.products.find((p) => p.id === id || p._id === id);
    if (!target) return false;

    this.products = this.products.filter((p) => p.id !== id && p._id !== id);
    this.saveProducts(this.products);
    this.notify();

    try {
      fetch(`${API_URL}/products/${id}`, {
        method: 'DELETE',
      }).catch(() => { });
    } catch { }

    return true;
  }

  async toggleProductStatus(id) {
    const p = this.getProductById(id);
    if (!p) return null;
    const newStatus = p.isActive === false ? true : false;
    return await this.updateProduct(p.id, { isActive: newStatus });
  }

  // --- Categories API ---

  getAllCategories() {
    return [...this.categories];
  }

  async addCategory(data) {
    const slug = data.slug || data.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
    const existing = this.categories.find((c) => c.slug.toLowerCase() === slug.toLowerCase());
    if (existing) {
      throw new Error(`Category with slug "${slug}" already exists`);
    }

    const newCategory = {
      name: data.name.trim(),
      slug: slug,
      image: data.image || '',
      description: data.description || '',
      isActive: data.isActive !== false,
      createdAt: new Date().toISOString(),
    };

    this.categories = [...this.categories, newCategory];
    this.saveCategories(this.categories);
    this.notify();

    return newCategory;
  }

  async updateCategory(slug, updates) {
    const idx = this.categories.findIndex((c) => c.slug === slug);
    if (idx === -1) {
      throw new Error(`Category "${slug}" not found`);
    }

    const current = this.categories[idx];
    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    if (updates.name && updates.name !== current.name) {
      this.products = this.products.map((p) =>
        p.category === current.name || p.category === current.slug
          ? { ...p, category: updates.name }
          : p
      );
      this.saveProducts(this.products);
    }

    this.categories[idx] = updated;
    this.saveCategories(this.categories);
    this.notify();

    return updated;
  }

  async deleteCategory(slug) {
    this.categories = this.categories.filter((c) => c.slug !== slug);
    this.saveCategories(this.categories);
    this.notify();
    return true;
  }
}

export const productService = new ProductService();
