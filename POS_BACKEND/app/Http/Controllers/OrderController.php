<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

class OrderController extends Controller
{
    private function sendTelegramNotification($order)
    {
        $botToken = env("TELEGRAM_BOT_TOKEN");
        $chatId = env("TELEGRAM_CHAT_ID");

        $itemsText = "";
        foreach ($order->items as $item) {
            $itemsText .= $item->product->product_name . " x" . $item->quantity . " - $" . $item->price . "\n";
        }

        $message = "📅 <i>Date:</i> " . now()->format("d-m-y h:i A") . "\n"; // 12-hour format
        $message .= "━━━━━━━━━━━━━━━━━━━━\n";
        $message  .= "🛒 <b>New Order Completed!</b>\n";
        $message .= "━━━━━━━━━━━━━━━━━━━━\n";
        $message .= "📦 <b>Order ID:</b> ORD-" . $order->order_id . "\n";
        $message .= "✅ <b>Status:</b> Completed\n";
        $message .= "💵 <b>Total:</b> $" . number_format($order->total_amount, 2) . "\n";
        $message .= "🏷️ <b>Promotion:</b> " . ($order->promotion ?? "None") . "\n";
        $message .= "💳 <b>Payment:</b> " . $order->payment_type . "\n";
        $message .= "━━━━━━━━━━━━━━━━━━━━\n";
        $message .= "🧾 <b>Items</b>\n\n";
        foreach ($order->items as $item) {
            $message .= "• <b>" . $item->product->product_name . "</b> x" . $item->quantity . 
                        " — $" . $item->price . "\n";
        }

        Http::post("https://api.telegram.org/bot{$botToken}/sendMessage", [
            "chat_id" => $chatId,
            "text" => $message,
            "parse_mode" => "HTML",
        ]);
    }

    public function totalSales()
    {
        $totalSales = Order::where('status', 'completed')
            ->where('user_id', Auth::id()) // only for authenticated user
            ->sum('total_amount');

        return response()->json([
            'total_sales' => $totalSales
        ]);
    }

    // today sort data
    public function dashboardToday()
    {
        $today = Carbon::today()->toDateString();
        $yesterday = Carbon::yesterday()->toDateString();

        // Today's orders
        $ordersToday = Order::with('items.product')
            ->where('user_id', Auth::id())
            ->where('status', 'completed')
            ->whereDate('order_date', $today)
            ->get();

        // Today's total sales
        $todaySales = $ordersToday->sum('total_amount');

        // Yesterday's total sales
        $yesterdaySales = Order::where('status', 'completed')
            ->where('user_id', Auth::id())
            ->whereDate('order_date', $yesterday)
            ->sum('total_amount');

        // Percentage change
        $percentageChange = $yesterdaySales == 0
            ? ($todaySales > 0 ? 100 : 0)
            : (($todaySales - $yesterdaySales) / $yesterdaySales) * 100;

        // Best selling product today
        $bestSelling = OrderItem::select('product_id', DB::raw('SUM(quantity) as total_sold'))
            ->whereHas('order', function($q) use ($today) {
                $q->where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereDate('order_date', $today);
            })
            ->groupBy('product_id')
            ->orderByDesc('total_sold')
            ->with('product')
            ->first();

        return response()->json([
            'today_sales' => $todaySales,
            'yesterday_sales' => $yesterdaySales,
            'percentage_change' => round($percentageChange, 2),
            'orders_today' => $ordersToday,
            'best_selling_today' => $bestSelling,
        ]);
    }

    // sort sale by period (daily, weekly, etc)
    public function salesByPeriod(Request $request)
    {
        $period = $request->query('period', 'daily');
        $now = Carbon::now();

        if ($period === 'daily') {
            $current = Order::where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereDate('order_date', $now->toDateString())
                ->sum('total_amount');

            $previous = Order::where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereDate('order_date', (clone $now)->subDay()->toDateString())
                ->sum('total_amount');
        } 
        elseif ($period === 'weekly') {
            $startOfWeek = (clone $now)->startOfWeek();
            $endOfWeek   = (clone $now)->endOfWeek();

            $current = Order::where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereBetween('order_date', [$startOfWeek, $endOfWeek])
                ->sum('total_amount');

            $lastWeekStart = (clone $now)->subWeek()->startOfWeek();
            $lastWeekEnd   = (clone $now)->subWeek()->endOfWeek();

            $previous = Order::where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereBetween('order_date', [$lastWeekStart, $lastWeekEnd])
                ->sum('total_amount');
        } 
        elseif ($period === 'monthly') {
            $current = Order::where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereYear('order_date', $now->year)
                ->whereMonth('order_date', $now->month)
                ->sum('total_amount');

            $lastMonth = (clone $now)->subMonth();
            $previous = Order::where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereYear('order_date', $lastMonth->year)
                ->whereMonth('order_date', $lastMonth->month)
                ->sum('total_amount');
        } 
        elseif ($period === 'yearly') {
            $current = Order::where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereYear('order_date', $now->year)
                ->sum('total_amount');

            $lastYear = (clone $now)->subYear();
            $previous = Order::where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereYear('order_date', $lastYear->year)
                ->sum('total_amount');
        }

        $percentageChange = ($previous == 0)
            ? ($current > 0 ? 100 : 0)
            : (($current - $previous) / $previous) * 100;

        return response()->json([
            'total_sales' => $current,
            'percentage_change' => round($percentageChange, 2)
        ]);
    }

    // sort sale by period (daily, weekly, etc)
    public function ordersByPeriod(Request $request)
    {
        $period = $request->query('period', 'daily');
        $now = Carbon::now();

        if ($period === 'daily') {
            $current = Order::where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereDate('order_date', $now->toDateString())
                ->count();

            $previous = Order::where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereDate('order_date', (clone $now)->subDay()->toDateString())
                ->count();
        } 
        elseif ($period === 'weekly') {
            $startOfWeek = (clone $now)->startOfWeek();
            $endOfWeek   = (clone $now)->endOfWeek();

            $current = Order::where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereBetween('order_date', [$startOfWeek, $endOfWeek])
                ->count();

            $lastWeekStart = (clone $now)->subWeek()->startOfWeek();
            $lastWeekEnd   = (clone $now)->subWeek()->endOfWeek();

            $previous = Order::where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereBetween('order_date', [$lastWeekStart, $lastWeekEnd])
                ->count();
        } 
        elseif ($period === 'monthly') {
            $current = Order::where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereYear('order_date', $now->year)
                ->whereMonth('order_date', $now->month)
                ->count();

            $lastMonth = (clone $now)->subMonth();
            $previous = Order::where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereYear('order_date', $lastMonth->year)
                ->whereMonth('order_date', $lastMonth->month)
                ->count();
        } 
        elseif ($period === 'yearly') {
            $current = Order::where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereYear('order_date', $now->year)
                ->count();

            $lastYear = (clone $now)->subYear();
            $previous = Order::where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereYear('order_date', $lastYear->year)
                ->count();
        }

        $percentageChange = ($previous == 0)
            ? ($current > 0 ? 100 : 0)
            : (($current - $previous) / $previous) * 100;

        return response()->json([
            'total_orders' => $current,
            'percentage_change' => round($percentageChange, 2)
        ]);
    }

    // sort sales chart
    public function salesChart(Request $request)
    {
        $period = $request->query('period', 'daily');
        $now = Carbon::now();

        $labels = [];
        $sales = [];
        $orders = [];

        // DAILY - using order_time column (time stored separately)
        if ($period === 'daily') {
            $date = $now->toDateString();
            // initialize arrays
            for ($h = 0; $h < 24; $h++) {
                $labels[] = sprintf("%02d:00", $h);
                $sales[$h] = 0;
                $orders[$h] = 0;
            }

            // one aggregated query to get sums and counts by hour
            $rows = DB::table('orders')
                ->selectRaw('HOUR(order_time) as hour, SUM(total_amount) as total_sales, COUNT(*) as total_orders')
                ->where('status', 'completed')
                ->where('user_id', Auth::id())
                ->whereDate('order_date', $date)
                ->groupBy('hour')
                ->get();

            foreach ($rows as $r) {
                $hour = (int) $r->hour;
                $sales[$hour] = (float) $r->total_sales;
                $orders[$hour] = (int) $r->total_orders;
            }

            // keep numeric-indexed arrays for JSON response
            $sales = array_values($sales);
            $orders = array_values($orders);
        }

        // WEEKLY → Monday → Sunday
        if ($period === 'weekly') {
            $start = $now->copy()->startOfWeek();
            for ($i=0; $i<7; $i++) {
                $day = $start->copy()->addDays($i);
                $labels[] = $day->format("D"); // Mon, Tue, Wed...

                $sales[] = Order::where('status','completed')
                    ->where('user_id', Auth::id())
                    ->whereDate('order_date', $day)
                    ->sum('total_amount');

                $orders[] = Order::where('status','completed')
                    ->where('user_id', Auth::id())
                    ->whereDate('order_date', $day)
                    ->count();
            }
        }

        // MONTHLY → 1 → 30/31
        if ($period === 'monthly') {
            $daysInMonth = $now->daysInMonth;

            for ($d=1; $d <= $daysInMonth; $d++) {
                $date = $now->copy()->day($d);
                $labels[] = $date->format("d");

                $sales[] = Order::where('status','completed')
                    ->where('user_id', Auth::id())
                    ->whereDate('order_date', $date)
                    ->sum('total_amount');

                $orders[] = Order::where('status','completed')
                    ->where('user_id', Auth::id())
                    ->whereDate('order_date', $date)
                    ->count();
            }
        }

        // YEARLY → Jan → Dec
        if ($period === 'yearly') {
            for ($m=1; $m<=12; $m++) {
                $labels[] = Carbon::create()->month($m)->format("M"); // Jan Feb...

                $sales[] = Order::where('status','completed')
                    ->where('user_id', Auth::id())
                    ->whereYear('order_date', $now->year)
                    ->whereMonth('order_date', $m)
                    ->sum('total_amount');

                $orders[] = Order::where('status','completed')
                    ->where('user_id', Auth::id())
                    ->whereYear('order_date', $now->year)
                    ->whereMonth('order_date', $m)
                    ->count();
            }
        }

        return response()->json([
            'labels' => $labels,
            'sales' => $sales,
            'orders' => $orders,
        ]);
    }
    
    public function markComplete($id)
    {
        $order = Order::with("items.product")->find($id);

        if (!$order) {
            return response()->json(["message" => "Order not found"], 404);
        }

        if ($order->status !== "Completed") {

            // Update to Completed
            $order->update(["status" => "Completed"]);

            // Increase total sold
            foreach ($order->items as $item) {
                $item->product->increment("total_sold", $item->quantity);
            }

            // Send Telegram notification
            $this->sendTelegramNotification($order);
        }

        return response()->json(["message" => "Order marked completed"]);
    }

    public function markCancelled($id)
    {
        $order = Order::with("items.product")->find($id);

        if (!$order) {
            return response()->json(["message" => "Order not found"], 404);
        }

        // If cancel after completed → rollback total_sold
        if ($order->status === "Completed") {
            foreach ($order->items as $item) {
                $item->product->decrement("total_sold", $item->quantity);
            }
        }

        $order->update(["status" => "Cancelled"]);

        return response()->json(["message" => "Order marked cancelled"]);
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $userId = Auth::id();
        $orders = Order::select(
                'order_id',
                'order_date',
                'order_time',
                'total_amount',
                'promotion',
                'status',
                'payment_type',
                'cash_received',
                'change_amount',
                DB::raw("(ROW_NUMBER() OVER (ORDER BY order_id)) as user_order_number")
            )
            ->where('user_id', $userId)
            ->with('items.product')
            ->latest()
            ->get();

        return response()->json($orders);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'cart' => 'required|array|min:1',
            'total' => 'required|numeric|min:0',
            'promotion' => 'nullable|string',
            'payment_method' => 'required|string',
            'cash_received' => 'nullable|numeric',
            'change_amount' => 'nullable|numeric',
        ]);

        try {
            DB::beginTransaction();

            // Create order record
            $order = Order::create([
                'user_id' => Auth::id(),
                'total_amount' => $validated['total'],
                'promotion' => $validated['promotion'] ?? 'Normal',
                'payment_type' => $validated['payment_method'],
                'cash_received' => $validated['cash_received'] ?? null,
                'change_amount' => $validated['change_amount'] ?? null,
                'status' => 'Pending',
            ]);

            // Add order items
            foreach ($validated['cart'] as $item) {
                OrderItem::create([
                    'order_id' => $order->order_id,
                    'product_id' => $item['id'],
                    'quantity' => $item['qty'],
                    'price' => $item['price'],
                ]);

                // // Update product total sold
                // Product::where('product_id', $item['id'])
                //     ->increment('total_sold', $item['qty']);
            }

            DB::commit();
            return response()->json(['message' => 'Order created successfully'], 201);
        } catch (\Throwable $th) {
            DB::rollBack();
            return response()->json(['error' => $th->getMessage()], 500);
        }
    }
    

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $userId = Auth::id();

        $order = Order::select(
                'orders.*',
                // DB::raw("(ROW_NUMBER() OVER (ORDER BY order_id)) as user_order_number"),
                DB::raw("ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_id) as user_order_number")
            )
            ->where('orders.user_id', $userId)
            ->where('orders.order_id', $id)
            ->with('items.product')
            ->find($id);

        if (!$order) {
            return response()->json(['message' => 'Order not found'], 404);
        }

        return response()->json($order);
    }
}
