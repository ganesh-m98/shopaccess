# AccessShop - E-commerce Product Aggregator

A modern React-based product discovery platform that allows users to browse products and provides direct links to major e-commerce platforms (Flipkart, Amazon, and Meesho).

## 🚀 Features

- **Public Product Browsing**: Users can view products without authentication
- **Admin Panel**: Secure admin interface for product management
- **Local Storage**: All data stored locally using browser localStorage
- **Search Functionality**: Real-time product search
- **Responsive Design**: Mobile-first design with modern UI components
- **Direct E-commerce Links**: Links to Flipkart, Amazon, and Meesho

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + shadcn/ui components
- **Routing**: React Router
- **Storage**: Browser localStorage
- **Icons**: Lucide React

## 📦 Installation & Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Steps

```bash
# 1. Navigate to project directory
cd access-shop-grid-main

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Open in browser
# Visit http://localhost:8080
```

## 🌐 Usage

### For Users
1. Visit the main page to browse products
2. Use the search functionality to find specific products
3. Click on product cards to view details and shopping links
4. No registration required for browsing

### For Admins
1. Click the "Admin" button in the header
2. Login with credentials:
   - **Username**: `admin`
   - **Password**: `admin123`
3. Add, edit, or delete products
4. Upload product images and manage store links

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ProductCard.tsx  # Product display component
│   └── ui/              # shadcn/ui components
├── pages/              # Main application pages
│   ├── Products.tsx    # Public product listing
│   └── Admin.tsx       # Admin dashboard
├── lib/                # Utilities and services
│   └── storage.ts      # Local storage service
└── App.tsx             # Main application component
```

## 🔧 Configuration

### Default Admin Credentials
- Username: `admin`
- Password: `admin123`

### Sample Data
The application comes with sample products that are automatically loaded on first run.

## 🚦 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 📊 Data Storage

All data is stored in the browser's localStorage:
- Products data: `accessshop_products`
- Admin session: `accessshop_admin_session`

## 🛡️ Security Notes

- Admin authentication is session-based (24-hour expiry)
- No sensitive data is stored permanently
- All data remains local to the user's browser
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/1835d8c3-bba3-4189-8f55-30a291fdce0b) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
