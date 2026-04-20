<?php

namespace App\Http\Controllers;

use App\Models\OrderItem;
use App\Models\Product;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    // sort 
    public function totalSoldByPeriod(Request $request)
    {
        $period = $request->query('period', 'daily');
        $now = Carbon::now();

        // Current period
        $currentQuery = OrderItem::whereHas('order', function($q) use ($period, $now) {
            $q->where('status', 'completed');

            if ($period === 'daily') {
                $q->where('user_id', Auth::id())->whereDate('order_date', $now->toDateString());
            } elseif ($period === 'weekly') {
                $q->where('user_id', Auth::id())->whereBetween('order_date', [
                    (clone $now)->startOfWeek(),
                    (clone $now)->endOfWeek()
                ]);
            } elseif ($period === 'monthly') {
                $q->where('user_id', Auth::id())->whereYear('order_date', $now->year)
                ->whereMonth('order_date', $now->month);
            } elseif ($period === 'yearly') {
                $q->where('user_id', Auth::id())->whereYear('order_date', $now->year);
            }
        });
        $currentTotal = $currentQuery->sum('quantity');

        // Previous period
        $previousQuery = OrderItem::whereHas('order', function($q) use ($period, $now) {
            $q->where('status', 'completed');

            if ($period === 'daily') {
                $q->where('user_id', Auth::id())->whereDate('order_date', $now->copy()->subDay()->toDateString());
            } elseif ($period === 'weekly') {
                $q->where('user_id', Auth::id())->whereBetween('order_date', [
                    (clone $now)->subWeek()->startOfWeek(),
                    (clone $now)->subWeek()->endOfWeek()
                ]);
            } elseif ($period === 'monthly') {
                $q->where('user_id', Auth::id())->whereYear('order_date', $now->copy()->subMonth()->year)
                ->whereMonth('order_date', $now->copy()->subMonth()->month);
            } elseif ($period === 'yearly') {
                $q->where('user_id', Auth::id())->whereYear('order_date', $now->copy()->subYear()->year);
            }
        });
        $previousTotal = $previousQuery->sum('quantity');

        // Percentage change
        $percentageChange = $previousTotal == 0
            ? ($currentTotal > 0 ? 100 : 0)
            : (($currentTotal - $previousTotal) / $previousTotal) * 100;

        return response()->json([
            'period' => $period,
            'total_sold' => $currentTotal,
            'percentage_change' => round($percentageChange, 2)
        ]);
    }

    public function categorySalesByPeriod(Request $request)
    {
        $period = $request->query('period', 'daily');
        $now = Carbon::now();

        $orderItems = OrderItem::with('product')
            ->whereHas('order', function($q) use ($period, $now) {
                $q->where('status', 'completed');

                if ($period === 'daily') {
                    $q->where('user_id', Auth::id())->whereDate('order_date', $now->toDateString());
                } elseif ($period === 'weekly') {
                    $q->where('user_id', Auth::id())->whereBetween('order_date', [
                        (clone $now)->startOfWeek(),
                        (clone $now)->endOfWeek()
                    ]);
                } elseif ($period === 'monthly') {
                    $q->where('user_id', Auth::id())->whereYear('order_date', $now->year)
                    ->whereMonth('order_date', $now->month);
                } elseif ($period === 'yearly') {
                    $q->where('user_id', Auth::id())->whereYear('order_date', $now->year);
                }
            })
            ->get();

        // GROUP BY CATEGORY
        $categorySales = [];

        foreach ($orderItems as $item) {
            $category = $item->product->product_category ?? "Unknown";

            if (!isset($categorySales[$category])) {
                $categorySales[$category] = 0;
            }

            $categorySales[$category] += $item->quantity;
        }

        // FORMAT & SORT
        $sorted = collect($categorySales)
            ->map(fn($sales, $category) => ["category" => $category, "sales" => $sales])
            ->sortByDesc("sales")
            ->values();

        return response()->json($sorted);
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $user = Auth::user();
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        $products = Product::where('user_id', $user->id)->where('isDeleted', 0)->get()->map(function ($product) {
        if ($product->product_image) {
            $product->product_image = asset('storage/' . $product->product_image);
        }
        return $product;
    });

        return response()->json($products);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $user = Auth::user();
        $validated = $request->validate([
            'product_name' => 'required|string|max:255',
            'product_category' => 'required|string|max:255',
            'product_price' => 'required|numeric',
            'product_image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        $validated['user_id'] = $user->id;  // assign user
        if ($request->hasFile('product_image')) {
            $validated['product_image'] = $request->file('product_image')->store('products', 'public');
        }

        $product = Product::create($validated);

        return response()->json([
            ...$product->toArray(),
            'product_image' => $product->product_image ? asset('storage/' . $product->product_image) : null,
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return Product::findOrFail($id);
        // $product = Product::where('id', $id)
        //     ->where('isDelete', 0)
        //     ->firstOrFail();
        // return $product;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $product = Product::findOrFail($id);
        $validated = $request->validate([
            'product_name' => 'sometimes|required|string|max:255',
            'product_category' => 'sometimes|required|string|max:255',
            'product_price' => 'sometimes|required|numeric',
            'product_image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        if($request->hasFile("product_image")) {
            if($product->product_image) {
                Storage::disk("public")->delete($product->product_image);
            }

            $validated['product_image'] = $request->file('product_image')->store('products', 'public');
        }

        $product->update($validated);
        return response()->json($product, 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $product = Product::findOrFail($id);
        $product->update(['isDeleted' => 1]);
        return response()->json(['message' => 'Product deleted successfully']);
    }
}
