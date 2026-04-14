# Sales & Inventory Management System

A full-stack Sales and Inventory Management System built with **Laravel** (backend API) and **React Native / Expo** (mobile frontend), using **MySQL** as the database.

## Tech Stack

- **Backend:** Laravel 10 (PHP 8.1+)
- **Frontend:** React Native with Expo
- **Database:** MySQL
- **Authentication:** Laravel Sanctum (Token-based)

## Project Structure

```
sales-inventory-system/
├── app/                    # Laravel application
│   ├── Http/Controllers/Api/  # API Controllers
│   └── Models/             # Eloquent Models
├── database/
│   ├── migrations/         # Database migrations
│   └── seeders/            # Database seeders
├── routes/
│   └── api.php             # API routes
├── mobile/                 # React Native (Expo) app
│   ├── src/
│   │   ├── screens/        # App screens
│   │   ├── services/       # API service layer
│   │   ├── context/        # React Context (Auth)
│   │   └── navigation/     # Navigation setup
│   └── App.js              # Entry point
└── README.md
```

## Features

### Backend API
- **Authentication** – Register, Login, Logout (Laravel Sanctum)
- **Dashboard** – Sales summary, top products, low stock alerts
- **Products** – Full CRUD with category and supplier relationships
- **Categories** – Manage product categories
- **Suppliers** – Manage product suppliers
- **Customers** – Manage customer records
- **Sales** – Create sales with multiple items, auto stock deduction, cancel sales
- **Purchase Orders** – Create, receive, and cancel purchase orders with stock updates
- **Inventory** – View stock levels, adjust inventory, track adjustment history, low stock alerts

### Mobile App (React Native)
- **Login / Register** screens with token-based authentication
- **Dashboard** – Overview of today's/monthly sales, product count, low stock alerts, recent sales, top products
- **Products** – List, search, add, edit, delete products with category selection
- **Sales** – View sales history, create new sales with cart, select customer, payment method
- **Inventory** – View stock levels, filter low stock, adjust inventory, view adjustment history
- **More** – Manage categories, suppliers, and customers (CRUD)

## Setup Instructions

### Prerequisites
- PHP 8.1+
- Composer
- MySQL
- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)

### Backend Setup

1. **Clone the repository:**
   ```bash
   git clone <repo-url>
   cd sales-inventory-system
   ```

2. **Install PHP dependencies:**
   ```bash
   composer install
   ```

3. **Configure environment:**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

4. **Update `.env` with your MySQL credentials:**
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=sales_inventory_db
   DB_USERNAME=your_username
   DB_PASSWORD=your_password
   ```

5. **Create the database:**
   ```sql
   CREATE DATABASE sales_inventory_db;
   ```

6. **Run migrations and seed data:**
   ```bash
   php artisan migrate
   php artisan db:seed
   ```

7. **Start the development server:**
   ```bash
   php artisan serve --host=0.0.0.0 --port=8000
   ```

### Default Login Credentials
- **Email:** admin@example.com
- **Password:** password123

### Mobile App Setup

1. **Navigate to mobile directory:**
   ```bash
   cd mobile
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure API URL:**
   Edit `src/services/api.js` and update `API_URL`:
   - Android Emulator: `http://10.0.2.2:8000/api`
   - iOS Simulator: `http://localhost:8000/api`
   - Physical Device: `http://<your-ip>:8000/api`

4. **Start the Expo development server:**
   ```bash
   npx expo start
   ```

5. **Run on device/emulator:**
   - Press `a` for Android emulator
   - Press `i` for iOS simulator
   - Scan QR code with Expo Go app for physical device

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/register` | Register new user |
| POST | `/api/login` | Login |
| POST | `/api/logout` | Logout (auth required) |
| GET | `/api/user` | Get current user |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Get dashboard stats |

### Categories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | List categories |
| POST | `/api/categories` | Create category |
| GET | `/api/categories/{id}` | Get category |
| PUT | `/api/categories/{id}` | Update category |
| DELETE | `/api/categories/{id}` | Delete category |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List products |
| POST | `/api/products` | Create product |
| GET | `/api/products/{id}` | Get product |
| PUT | `/api/products/{id}` | Update product |
| DELETE | `/api/products/{id}` | Delete product |

### Sales
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sales` | List sales |
| POST | `/api/sales` | Create sale |
| GET | `/api/sales/{id}` | Get sale details |
| POST | `/api/sales/{id}/cancel` | Cancel sale |

### Purchase Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/purchase-orders` | List purchase orders |
| POST | `/api/purchase-orders` | Create purchase order |
| GET | `/api/purchase-orders/{id}` | Get purchase order |
| POST | `/api/purchase-orders/{id}/receive` | Receive purchase order |
| POST | `/api/purchase-orders/{id}/cancel` | Cancel purchase order |

### Inventory
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/inventory` | List inventory |
| POST | `/api/inventory/adjust` | Adjust stock |
| GET | `/api/inventory/adjustments` | List adjustments |
| GET | `/api/inventory/low-stock` | List low stock items |

### Customers & Suppliers
Full CRUD endpoints available at `/api/customers` and `/api/suppliers`.

## Database Schema

- **users** – System users (authentication)
- **categories** – Product categories
- **suppliers** – Product suppliers
- **customers** – Customer records
- **products** – Product catalog with stock tracking
- **sales** – Sales transactions
- **sale_items** – Individual items in each sale
- **purchase_orders** – Purchase orders to suppliers
- **purchase_order_items** – Items in purchase orders
- **inventory_adjustments** – Stock adjustment history

## License

This project is open-sourced software.
