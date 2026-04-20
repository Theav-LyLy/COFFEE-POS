import { X } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../services/api";

function InventoryDetail({ setOpen, inventoryId }) {
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedType, setSelectedType] = useState("");

  useEffect(() => {
    if (!inventoryId) return;
    setLoading(true);
    api
      .get(`/inventories/${inventoryId}/history`)
      .then((res) => {
        setHistory(res.data);
        setFilteredHistory(res.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [inventoryId]);

  // Filter logic
  useEffect(() => {
    let filtered = [...history];

    if (selectedDate) {
      filtered = filtered.filter((row) => row.date === selectedDate);
    }

    if (selectedType) {
      filtered = filtered.filter((row) => row.type === selectedType);
    }

    setFilteredHistory(filtered);
  }, [selectedDate, selectedType, history]);

  const SkeletonRow = () => (
    <tr className="animate-pulse">
      {Array.from({ length: 7 }).map((_, i) => (
        <td key={i} className="px-2 py-3">
          <div className="bg-gray-200 h-4 w-20 rounded" />
        </td>
      ))}
    </tr>
  );

  function convertToAMPM(timeString) {
    if (!timeString) return "";
    const [hours, minutes] = timeString.split(":");
    const h = parseInt(hours);
    const suffix = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 || 12;
    return `${hour12.toString().padStart(2, "0")}:${minutes} ${suffix}`;
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl max-h-[600px] p-6 relative flex flex-col">
        <div className="sticky top-0 z-20 bg-white pb-4 flex items-center">
          <h2 className="text-xl font-semibold flex-1">
            Inventory Detail - {history[0]?.inventory_name?.toUpperCase()}
          </h2>
          <button
            onClick={() => setOpen(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="sticky top-0 z-20 bg-white pb-4 flex gap-x-4 items-center">
          {/* Date Picker */}
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full border border-blue-600 rounded-md px-4 py-2 text-sm text-gray-700 focus:outline-none transition max-w-72"
          />

          {/* Type Dropdown */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="flex border border-blue-600 text-blue-600 w-full md:w-32 p-2 rounded-md bg-transparent cursor-pointer"
          >
            <option value="">All Types</option>
            <option value="Added">Added</option>
            <option value="Used">Used</option>
            <option value="Restocked">Restocked</option>
          </select>
        </div>

        <div className="overflow-y-auto flex-1">
          <table className="min-w-full">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr>
                <th className="px-2 py-3 text-left text-sm font-semibold border-b">
                  Type
                </th>
                <th className="px-2 py-3 text-left text-sm font-semibold border-b">
                  Quantity
                </th>
                <th className="px-2 py-3 text-left text-sm font-semibold border-b">
                  Price
                </th>
                <th className="px-2 py-3 text-left text-sm font-semibold border-b whitespace-nowrap">
                  Total Cost
                </th>
                <th className="px-2 py-3 text-left text-sm font-semibold border-b">
                  Supplier
                </th>
                <th className="px-2 py-3 text-left text-sm font-semibold border-b">
                  Time
                </th>
                <th className="px-2 py-3 text-left text-sm font-semibold border-b">
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 5 }).map((_, index) => (
                    <SkeletonRow key={index} />
                  ))
                : filteredHistory.map((row) => (
                    <tr key={row.id} className="hover:bg-blue-50 transition">
                      <td className="px-2 py-3 text-sm capitalize whitespace-nowrap">{row.type}</td>
                      <td className="px-2 py-3 text-sm whitespace-nowrap">{Number(row.quantity).toFixed(2)} {row.unit}</td>
                      <td className="px-2 py-3 text-sm whitespace-nowrap">${Number(row.price).toFixed(2)}</td>
                      <td className="px-2 py-3 text-sm whitespace-nowrap">${Number(row.total_price).toFixed(2)}</td>
                      <td className="px-2 py-3 text-sm whitespace-nowrap">{row.supplier}</td>
                      <td className="px-2 py-3 text-sm whitespace-nowrap">{convertToAMPM(row.time)}</td>
                      <td className="px-2 py-3 text-sm whitespace-nowrap">{row.date}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default InventoryDetail;
