<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\PurchaseOrder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PurchaseOrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = PurchaseOrder::with(['supplier', 'user', 'items.product']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('supplier_id')) {
            $query->where('supplier_id', $request->supplier_id);
        }

        $purchaseOrders = $query->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 15));

        return response()->json($purchaseOrders);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'expected_date' => 'nullable|date',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_cost' => 'required|numeric|min:0',
        ]);

        $purchaseOrder = DB::transaction(function () use ($request) {
            $totalAmount = 0;
            $itemsData = [];

            foreach ($request->items as $item) {
                $total = $item['unit_cost'] * $item['quantity'];
                $totalAmount += $total;

                $itemsData[] = [
                    'product_id' => $item['product_id'],
                    'quantity' => $item['quantity'],
                    'unit_cost' => $item['unit_cost'],
                    'total' => $total,
                ];
            }

            $po = PurchaseOrder::create([
                'po_number' => PurchaseOrder::generatePoNumber(),
                'supplier_id' => $request->supplier_id,
                'user_id' => $request->user()->id,
                'total_amount' => $totalAmount,
                'status' => 'pending',
                'expected_date' => $request->expected_date,
                'notes' => $request->notes,
            ]);

            foreach ($itemsData as $itemData) {
                $po->items()->create($itemData);
            }

            return $po;
        });

        $purchaseOrder->load(['supplier', 'user', 'items.product']);

        return response()->json([
            'message' => 'Purchase order created successfully',
            'purchase_order' => $purchaseOrder,
        ], 201);
    }

    public function show(PurchaseOrder $purchaseOrder): JsonResponse
    {
        $purchaseOrder->load(['supplier', 'user', 'items.product']);

        return response()->json($purchaseOrder);
    }

    public function receive(PurchaseOrder $purchaseOrder): JsonResponse
    {
        if ($purchaseOrder->status !== 'pending') {
            return response()->json([
                'message' => 'Only pending purchase orders can be received',
            ], 400);
        }

        DB::transaction(function () use ($purchaseOrder) {
            foreach ($purchaseOrder->items as $item) {
                $item->product->increment('stock_quantity', $item->quantity);
            }

            $purchaseOrder->update([
                'status' => 'received',
                'received_date' => now(),
            ]);
        });

        return response()->json([
            'message' => 'Purchase order received successfully',
            'purchase_order' => $purchaseOrder->fresh(['supplier', 'user', 'items.product']),
        ]);
    }

    public function cancel(PurchaseOrder $purchaseOrder): JsonResponse
    {
        if ($purchaseOrder->status !== 'pending') {
            return response()->json([
                'message' => 'Only pending purchase orders can be cancelled',
            ], 400);
        }

        $purchaseOrder->update(['status' => 'cancelled']);

        return response()->json([
            'message' => 'Purchase order cancelled successfully',
            'purchase_order' => $purchaseOrder->fresh(['supplier', 'user', 'items.product']),
        ]);
    }
}
