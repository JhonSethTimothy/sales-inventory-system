<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\InventoryAdjustment;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InventoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Product::with(['category', 'supplier']);

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        if ($request->boolean('low_stock')) {
            $query->whereColumn('stock_quantity', '<=', 'reorder_level');
        }

        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        $products = $query->orderBy('name')
            ->paginate($request->get('per_page', 15));

        return response()->json($products);
    }

    public function adjust(Request $request): JsonResponse
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'adjustment' => 'required|integer|not_in:0',
            'type' => 'required|in:addition,subtraction,correction',
            'reason' => 'nullable|string|max:255',
        ]);

        $product = Product::findOrFail($request->product_id);

        $adjustment = DB::transaction(function () use ($request, $product) {
            $quantityBefore = $product->stock_quantity;
            $adjustmentValue = $request->adjustment;

            if ($request->type === 'subtraction') {
                $adjustmentValue = -abs($adjustmentValue);
            } elseif ($request->type === 'addition') {
                $adjustmentValue = abs($adjustmentValue);
            }

            $quantityAfter = $quantityBefore + $adjustmentValue;

            if ($quantityAfter < 0) {
                throw new \Exception('Adjustment would result in negative stock quantity');
            }

            $product->update(['stock_quantity' => $quantityAfter]);

            return InventoryAdjustment::create([
                'product_id' => $product->id,
                'user_id' => $request->user()->id,
                'quantity_before' => $quantityBefore,
                'quantity_after' => $quantityAfter,
                'adjustment' => $adjustmentValue,
                'type' => $request->type,
                'reason' => $request->reason,
            ]);
        });

        $adjustment->load('product');

        return response()->json([
            'message' => 'Inventory adjusted successfully',
            'adjustment' => $adjustment,
        ]);
    }

    public function adjustments(Request $request): JsonResponse
    {
        $query = InventoryAdjustment::with(['product', 'user']);

        if ($request->has('product_id')) {
            $query->where('product_id', $request->product_id);
        }

        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        $adjustments = $query->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 15));

        return response()->json($adjustments);
    }

    public function lowStock(Request $request): JsonResponse
    {
        $products = Product::with(['category', 'supplier'])
            ->whereColumn('stock_quantity', '<=', 'reorder_level')
            ->where('is_active', true)
            ->orderBy('stock_quantity')
            ->paginate($request->get('per_page', 15));

        return response()->json($products);
    }
}
