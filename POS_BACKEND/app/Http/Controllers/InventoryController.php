<?php

namespace App\Http\Controllers;

use App\Models\Inventory;
use App\Models\InventoryHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class InventoryController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $inventories = Inventory::where('user_id', $user->id)->where('isDeleted', 0)->get();
        return response()->json($inventories);
    }

    public function store(Request $request)
    {
        $user = Auth::user();
        $request->validate([
            'inventory_name' => 'required|string',
            'current_stock' => 'required|numeric',
            'unit' => 'nullable|string',
            'price' => 'required|numeric',
            'supplier' => 'nullable|string',
        ]);

        $inventory = Inventory::create([
            'user_id' => $user->id,  // assign user
            'inventory_name' => $request->inventory_name,
            'current_stock' => $request->current_stock,
            'unit' => $request->unit ?? null,
            'price' => $request->price,
            'total_price' => $request->price * $request->current_stock,
            'supplier' => $request->supplier,
            'time' => now()->format('H:i:s'),
            'last_restocked' => now()->toDateString(),
        ]);

        // Save history for initial addition
        InventoryHistory::create([
            'inventory_id' => $inventory->inventory_id,
            'type' => 'Added',
            'quantity' => $inventory->current_stock,
            'unit' => $inventory->unit,
            'price' => $inventory->price,
            'total_price' => $inventory->total_price,
            'supplier' => $inventory->supplier,
            'time' => now()->format('H:i:s'),
            'date' => now()->toDateString(),
        ]);

        $inventory->updateStatus();

        return response()->json($inventory, 201);
    }

    public function update(Request $request, $id)
    {
        $inventory = Inventory::findOrFail($id);

        if ($request->has('inventory_name')) $inventory->inventory_name = $request->inventory_name;
        if ($request->has('price')) $inventory->price = $request->price;
        if ($request->has('supplier')) $inventory->supplier = $request->supplier;

        $inventory->total_price = $inventory->current_stock * $inventory->price;
        $inventory->time = now()->format('H:i:s');
        $inventory->save();
        $inventory->updateStatus();

        return response()->json($inventory);
    }

    public function destroy($id)
    {
        $inventory = Inventory::findOrFail($id);
        $inventory->update(['isDeleted' => 1]);
        return response()->json(['message' => 'Inventory deleted successfully']);
    }

    public function useStock(Request $request, $id)
    {
        $request->validate([
            'quantity_used' => 'required|numeric|min:1'
        ]);

        $inventory = Inventory::findOrFail($id);

        if ($request->quantity_used > $inventory->current_stock) {
            return response()->json(['message' => 'Not enough stock'], 400);
        }

        $inventory->current_stock -= $request->quantity_used;

        // $inventory->total_used += $request->quantity_used;

        $inventory->updateStatus();

        $inventory->time = now()->format('H:i:s');
        $inventory->save();

        // Record history
        InventoryHistory::create([
            'inventory_id' => $inventory->inventory_id,
            'type' => 'Used',
            'quantity' => $request->quantity_used,
            'unit' => $inventory->unit,
            'price' => $inventory->price,
            'total_price' => $request->quantity_used * $inventory->price,
            'supplier' => $inventory->supplier,
            'time' => now()->format('H:i:s'),
            'date' => now()->toDateString(),
        ]);

        return response()->json($inventory);
    }
    public function restock(Request $request, $id)
    {
        $request->validate([
            'new_stock' => 'required|numeric|min:1',
            'new_price' => 'nullable|numeric|min:0',
            'supplier' => 'nullable|string|max:255',
        ]);

        $inventory = Inventory::findOrFail($id);

        $inventory->current_stock += $request->new_stock;

        if ($request->filled('new_price')) {
            $inventory->price = $request->new_price;
        }

        // Update supplier if provided
        if ($request->filled('supplier')) {
            $inventory->supplier = $request->supplier;
        }

        $inventory->total_price = $inventory->current_stock * $inventory->price;
        $inventory->time = now()->format('H:i:s');
        $inventory->last_restocked = now()->toDateString();
        $inventory->save();
        $inventory->updateStatus();

        InventoryHistory::create([
            'inventory_id' => $inventory->inventory_id,
            'type' => 'Restocked',
            'quantity' => $request->new_stock,
            'unit' => $inventory->unit,
            'price' => $inventory->price,
            'total_price' => $request->new_stock * $inventory->price,
            'supplier' => $inventory->supplier,
            'time' => now()->format('H:i:s'),
            'date' => now()->toDateString(),
        ]);

        return response()->json($inventory);
    }

    public function history($id)
    {
        $history = DB::table('inventory_histories')
            ->join('inventories', 'inventory_histories.inventory_id', '=', 'inventories.inventory_id')
            ->where('inventories.user_id', Auth::id())
            ->where('inventory_histories.inventory_id', $id)
            ->orderBy('inventory_histories.created_at', 'desc')
            ->select(
                'inventory_histories.*',
                'inventories.unit',
                'inventories.inventory_name'
            )->get();

        return response()->json($history);
    }

    public function totalCostByPeriod(Request $request)
    {
        $period = $request->query('period', 'daily');
        $userId = Auth::id();

        $baseQuery = InventoryHistory::join('inventories', function($join) use ($userId) {
            $join->on('inventory_histories.inventory_id', '=', 'inventories.inventory_id')
                ->where('inventories.user_id', $userId);
        })->whereIn('inventory_histories.type', ['Added', 'Restocked']);

        // CURRENT PERIOD
        $currentQuery = clone $baseQuery;

        // PREVIOUS PERIOD
        $previousQuery = clone $baseQuery;

        switch ($period) {
            case 'daily':
                $currentQuery->whereDate('inventory_histories.date', now()->toDateString());
                $previousQuery->whereDate('inventory_histories.date', now()->subDay()->toDateString());
                break;

            case 'weekly':
                $currentQuery->whereBetween('inventory_histories.date', [
                    now()->startOfWeek(),
                    now()->endOfWeek()
                ]);

                $previousQuery->whereBetween('inventory_histories.date', [
                    now()->subWeek()->startOfWeek(),
                    now()->subWeek()->endOfWeek()
                ]);
                break;

            case 'monthly':
                $currentQuery->whereYear('inventory_histories.date', now()->year)
                            ->whereMonth('inventory_histories.date', now()->month);

                $previousQuery->whereYear('inventory_histories.date', now()->subMonth()->year)
                            ->whereMonth('inventory_histories.date', now()->subMonth()->month);
                break;

            case 'yearly':
                $currentQuery->whereYear('inventory_histories.date', now()->year);
                $previousQuery->whereYear('inventory_histories.date', now()->subYear()->year);
                break;
        }

        $totalCost = $currentQuery->sum('inventory_histories.total_price');
        $previousCost = $previousQuery->sum('inventory_histories.total_price');

        // Calculate percentage change
        if ($previousCost > 0) {
            $percentageChange = (($totalCost - $previousCost) / $previousCost) * 100;
        } else {
            $percentageChange = $totalCost > 0 ? 100 : 0;
        }

        return response()->json([
            'total_cost' => $totalCost,
            'previous_total_cost' => $previousCost,
            'percentage_change' => round($percentageChange, 2)
        ]);
    }

    public function outcomeChart(Request $request)
    {
        $period = $request->query('period', 'daily');
        $labels = [];
        $outcomeData = [];
        $userId = Auth::id();

        switch ($period) {
            case 'daily':
                $labels = array_map(fn($h) => str_pad($h, 2, '0', STR_PAD_LEFT) . ':00', range(0, 23));

                $histories = InventoryHistory::join('inventories', function($join) use ($userId) {
                        $join->on('inventory_histories.inventory_id', '=', 'inventories.inventory_id')
                            ->where('inventories.user_id', $userId);
                    })
                    ->selectRaw("HOUR(inventory_histories.time) as hour, SUM(inventory_histories.total_price) as total")
                    ->whereDate('inventory_histories.date', now()->toDateString())
                    ->whereIn('inventory_histories.type', ['Added', 'Restocked'])
                    ->groupBy('hour')
                    ->orderBy('hour')
                    ->get()
                    ->pluck('total', 'hour')
                    ->toArray();

                foreach (range(0, 23) as $hour) {
                    $outcomeData[] = $histories[$hour] ?? 0;
                }
                break;

            case 'weekly':
                $startOfWeek = now()->startOfWeek();
                $endOfWeek = now()->endOfWeek();

                $labels = [];
                $dates = [];
                for ($d = $startOfWeek->copy(); $d <= $endOfWeek; $d->addDay()) {
                    $labels[] = $d->format('D');
                    $dates[] = $d->format('Y-m-d');
                }

                $histories = InventoryHistory::join('inventories', function($join) use ($userId) {
                        $join->on('inventory_histories.inventory_id', '=', 'inventories.inventory_id')
                            ->where('inventories.user_id', $userId);
                    })
                    ->selectRaw("DATE(inventory_histories.date) as day, SUM(inventory_histories.total_price) as total")
                    ->whereBetween('inventory_histories.date', [$startOfWeek, $endOfWeek])
                    ->whereIn('inventory_histories.type', ['Added', 'Restocked'])
                    ->groupBy('day')
                    ->get()
                    ->pluck('total', 'day')
                    ->toArray();

                foreach ($dates as $date) {
                    $outcomeData[] = $histories[$date] ?? 0;
                }
                break;

            case 'monthly':
                $daysInMonth = now()->daysInMonth;
                $labels = range(1, $daysInMonth);

                $histories = InventoryHistory::join('inventories', function($join) use ($userId) {
                        $join->on('inventory_histories.inventory_id', '=', 'inventories.inventory_id')
                            ->where('inventories.user_id', $userId);
                    })
                    ->selectRaw("DAY(inventory_histories.date) as day, SUM(inventory_histories.total_price) as total")
                    ->whereYear('inventory_histories.date', now()->year)
                    ->whereMonth('inventory_histories.date', now()->month)
                    ->whereIn('inventory_histories.type', ['Added', 'Restocked'])
                    ->groupBy('day')
                    ->get()
                    ->pluck('total', 'day')
                    ->toArray();

                foreach ($labels as $day) {
                    $outcomeData[] = $histories[$day] ?? 0;
                }
                break;

            case 'yearly':
                $labels = array_map(fn($m) => date('M', mktime(0, 0, 0, $m, 1)), range(1, 12));

                $histories = InventoryHistory::join('inventories', function($join) use ($userId) {
                        $join->on('inventory_histories.inventory_id', '=', 'inventories.inventory_id')
                            ->where('inventories.user_id', $userId);
                    })
                    ->selectRaw("MONTH(inventory_histories.date) as month, SUM(inventory_histories.total_price) as total")
                    ->whereYear('inventory_histories.date', now()->year)
                    ->whereIn('inventory_histories.type', ['Added', 'Restocked'])
                    ->groupBy('month')
                    ->get()
                    ->pluck('total', 'month')
                    ->toArray();

                foreach (range(1, 12) as $month) {
                    $outcomeData[] = $histories[$month] ?? 0;
                }
                break;
        }

        return response()->json([
            'labels' => $labels,
            'outcome' => $outcomeData,
        ]);
    }
}
