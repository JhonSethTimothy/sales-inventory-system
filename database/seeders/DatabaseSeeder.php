<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Customer;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create default admin user
        User::create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => Hash::make('password123'),
        ]);

        // Create categories
        $categories = [
            ['name' => 'Electronics', 'description' => 'Electronic devices and accessories'],
            ['name' => 'Food & Beverages', 'description' => 'Food items and drinks'],
            ['name' => 'Office Supplies', 'description' => 'Office and school supplies'],
            ['name' => 'Clothing', 'description' => 'Apparel and garments'],
            ['name' => 'Health & Beauty', 'description' => 'Health and beauty products'],
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }

        // Create suppliers
        $suppliers = [
            ['name' => 'Tech Supplies Inc.', 'contact_person' => 'John Doe', 'email' => 'john@techsupplies.com', 'phone' => '09171234567', 'address' => 'Manila, Philippines'],
            ['name' => 'Fresh Foods Co.', 'contact_person' => 'Jane Smith', 'email' => 'jane@freshfoods.com', 'phone' => '09181234567', 'address' => 'Cebu, Philippines'],
            ['name' => 'Office World', 'contact_person' => 'Bob Wilson', 'email' => 'bob@officeworld.com', 'phone' => '09191234567', 'address' => 'Davao, Philippines'],
        ];

        foreach ($suppliers as $supplier) {
            Supplier::create($supplier);
        }

        // Create customers
        $customers = [
            ['name' => 'Maria Santos', 'email' => 'maria@email.com', 'phone' => '09201234567', 'address' => 'Quezon City, Philippines'],
            ['name' => 'Pedro Cruz', 'email' => 'pedro@email.com', 'phone' => '09211234567', 'address' => 'Makati, Philippines'],
            ['name' => 'Ana Reyes', 'email' => 'ana@email.com', 'phone' => '09221234567', 'address' => 'Pasig, Philippines'],
        ];

        foreach ($customers as $customer) {
            Customer::create($customer);
        }

        // Create products
        $products = [
            ['name' => 'Laptop', 'sku' => 'ELEC-001', 'category_id' => 1, 'supplier_id' => 1, 'cost_price' => 25000, 'selling_price' => 35000, 'stock_quantity' => 50, 'reorder_level' => 10, 'unit' => 'pcs'],
            ['name' => 'Wireless Mouse', 'sku' => 'ELEC-002', 'category_id' => 1, 'supplier_id' => 1, 'cost_price' => 300, 'selling_price' => 500, 'stock_quantity' => 200, 'reorder_level' => 30, 'unit' => 'pcs'],
            ['name' => 'USB Cable', 'sku' => 'ELEC-003', 'category_id' => 1, 'supplier_id' => 1, 'cost_price' => 50, 'selling_price' => 100, 'stock_quantity' => 500, 'reorder_level' => 50, 'unit' => 'pcs'],
            ['name' => 'Bottled Water', 'sku' => 'FOOD-001', 'category_id' => 2, 'supplier_id' => 2, 'cost_price' => 10, 'selling_price' => 20, 'stock_quantity' => 1000, 'reorder_level' => 100, 'unit' => 'bottles'],
            ['name' => 'Instant Coffee', 'sku' => 'FOOD-002', 'category_id' => 2, 'supplier_id' => 2, 'cost_price' => 5, 'selling_price' => 12, 'stock_quantity' => 500, 'reorder_level' => 50, 'unit' => 'sachets'],
            ['name' => 'Ballpen', 'sku' => 'OFFC-001', 'category_id' => 3, 'supplier_id' => 3, 'cost_price' => 8, 'selling_price' => 15, 'stock_quantity' => 300, 'reorder_level' => 50, 'unit' => 'pcs'],
            ['name' => 'Notebook', 'sku' => 'OFFC-002', 'category_id' => 3, 'supplier_id' => 3, 'cost_price' => 25, 'selling_price' => 45, 'stock_quantity' => 200, 'reorder_level' => 30, 'unit' => 'pcs'],
            ['name' => 'Bond Paper (Ream)', 'sku' => 'OFFC-003', 'category_id' => 3, 'supplier_id' => 3, 'cost_price' => 180, 'selling_price' => 250, 'stock_quantity' => 100, 'reorder_level' => 20, 'unit' => 'reams'],
        ];

        foreach ($products as $product) {
            Product::create($product);
        }
    }
}
