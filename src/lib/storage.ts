// API service for local storage management
export interface Product {
  id: string;
  name: string;
  description?: string;
  image_url?: string;
  price: number;
  flipkart_link?: string;
  amazon_link?: string;
  meesho_link?: string;
  created_at: string;
}

class LocalStorageService {
  private readonly PRODUCTS_KEY = 'accessshop_products';
  private readonly ADMIN_KEY = 'accessshop_admin_session';

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    // Initialize with sample products if none exist
    if (!localStorage.getItem(this.PRODUCTS_KEY)) {
      const sampleProducts: Product[] = [
        {
          id: 'product-1',
          name: 'Wireless Headphones',
          description: 'High-quality wireless headphones with noise cancellation',
          image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
          price: 2999,
          flipkart_link: 'https://flipkart.com/sample',
          amazon_link: 'https://amazon.in/sample',
          meesho_link: 'https://meesho.com/sample',
          created_at: new Date().toISOString()
        },
        {
          id: 'product-2',
          name: 'Smartphone',
          description: 'Latest smartphone with advanced features',
          image_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500',
          price: 15999,
          flipkart_link: 'https://flipkart.com/sample2',
          amazon_link: 'https://amazon.in/sample2',
          meesho_link: 'https://meesho.com/sample2',
          created_at: new Date().toISOString()
        },
        {
          id: 'product-3',
          name: 'Laptop Backpack',
          description: 'Durable laptop backpack with multiple compartments',
          image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500',
          price: 1499,
          flipkart_link: 'https://flipkart.com/sample3',
          amazon_link: 'https://amazon.in/sample3',
          meesho_link: 'https://meesho.com/sample3',
          created_at: new Date().toISOString()
        }
      ];
      this.saveProducts(sampleProducts);
    }
  }

  // Product methods
  getAllProducts(): Product[] {
    const products = localStorage.getItem(this.PRODUCTS_KEY);
    return products ? JSON.parse(products) : [];
  }

  getProduct(id: string): Product | undefined {
    const products = this.getAllProducts();
    return products.find(product => product.id === id);
  }

  createProduct(product: Omit<Product, 'id' | 'created_at'>): Product {
    const products = this.getAllProducts();
    const newProduct: Product = {
      id: `product-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      created_at: new Date().toISOString(),
      ...product
    };

    products.push(newProduct);
    this.saveProducts(products);
    return newProduct;
  }

  updateProduct(id: string, updates: Partial<Omit<Product, 'id' | 'created_at'>>): Product | null {
    const products = this.getAllProducts();
    const index = products.findIndex(product => product.id === id);
    
    if (index === -1) return null;

    products[index] = { ...products[index], ...updates };
    this.saveProducts(products);
    return products[index];
  }

  deleteProduct(id: string): boolean {
    const products = this.getAllProducts();
    const filteredProducts = products.filter(product => product.id !== id);
    
    if (filteredProducts.length === products.length) return false;

    this.saveProducts(filteredProducts);
    return true;
  }

  private saveProducts(products: Product[]) {
    localStorage.setItem(this.PRODUCTS_KEY, JSON.stringify(products));
  }

  // Admin authentication methods
  validateAdmin(username: string, password: string): boolean {
    // Get credentials from localStorage or use defaults
    const adminCredentials = this.getAdminCredentials();
    return username === adminCredentials.username && password === adminCredentials.password;
  }

  private getAdminCredentials() {
    const saved = localStorage.getItem('accessshop_admin_credentials');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Fall back to defaults if corrupted
      }
    }
    
    // Default credentials - change these or use the Settings dialog in admin panel
    return {
      username: 'admin',
      password: 'admin123'
    };
  }

  // Method to change admin credentials
  changeAdminCredentials(currentPassword: string, newUsername: string, newPassword: string): boolean {
    const currentCredentials = this.getAdminCredentials();
    
    // Verify current password
    if (currentCredentials.password !== currentPassword) {
      return false;
    }
    
    // Save new credentials
    localStorage.setItem('accessshop_admin_credentials', JSON.stringify({
      username: newUsername,
      password: newPassword
    }));
    
    return true;
  }

  setAdminSession(isAuthenticated: boolean) {
    if (isAuthenticated) {
      localStorage.setItem(this.ADMIN_KEY, JSON.stringify({
        authenticated: true,
        timestamp: Date.now()
      }));
    } else {
      localStorage.removeItem(this.ADMIN_KEY);
    }
  }

  isAdminAuthenticated(): boolean {
    const session = localStorage.getItem(this.ADMIN_KEY);
    if (!session) return false;

    try {
      const sessionData = JSON.parse(session);
      // Session expires after 24 hours
      const isExpired = Date.now() - sessionData.timestamp > 24 * 60 * 60 * 1000;
      
      if (isExpired) {
        this.setAdminSession(false);
        return false;
      }

      return sessionData.authenticated === true;
    } catch {
      return false;
    }
  }

  adminLogout() {
    this.setAdminSession(false);
  }
}

// Singleton instance
const storageService = new LocalStorageService();

export default storageService;