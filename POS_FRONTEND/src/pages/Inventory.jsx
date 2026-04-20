import {
  Edit,
  Eye,
  LucideTrendingDown,
  Package,
  Search,
  Trash2,
  TrendingUp,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import AddInventory from "../components/AddInventory";
import EditInventory from "../components/EditInventory";
import InventoryDetail from "../components/InventoryDetail";
import RestockInventory from "../components/RestockInventory";
import Header from "../layouts/Header";
import { deleteInventory, getInventories } from "../services/inventoryApi";

function Inventory() {
  const [open, setOpen] = useState(false);
  const [restockOpen, setRestockOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);
  const [inventories, setInventories] = useState([]);
  const [selectedInventory, setSelectedInventory] = useState(null);
  const [searchInventory, setSearchInventory] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch inventories
  const fetchInventories = async () => {
    setLoading(true);
    try {
      const res = await getInventories();
      setInventories(res.data);
    } catch (err) {
      console.error("Error fetching inventories", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventories();
  }, []);

  // Delete inventory
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        await deleteInventory(id);
        setInventories((prev) => prev.filter((i) => i.inventory_id !== id));
        Swal.fire({
          title: "Deleted!",
          text: "Your product has been deleted.",
          icon: "success",
          confirmButtonColor: "#2563eb",
        });
      } catch (err) {
        console.error("Error deleting product: ", err);
        Swal.fire({
          title: "Error!",
          text: "Failed to delete product. Please try again.",
          icon: "error",
          confirmButtonColor: "#dc2626",
        });
      }
    }
  };

  function convertToAMPM(timeString) {
    if (!timeString) return "";
    const [hours, minutes] = timeString.split(":");
    const h = parseInt(hours);
    const suffix = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 || 12;
    return `${hour12.toString().padStart(2, "0")}:${minutes} ${suffix}`;
  }

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  // Skeleton row for loading
  const SkeletonRow = () => (
    <tr className="animate-pulse">
      {Array.from({ length: 10 }).map((_, idx) => (
        <td key={idx} className="px-2 py-3">
          <div className="bg-gray-200 h-4 w-20 rounded" />
        </td>
      ))}
    </tr>
  );

  // ✅ Search Filter
  const filteredInventory = searchInventory
    ? inventories.filter((i) =>
        i.inventory_name
          .toLowerCase()
          .includes(searchInventory.trim().toLowerCase())
      )
    : inventories;

  // ✅ Reset to page 1 when searching
  useEffect(() => {
    setCurrentPage(1);
  }, [searchInventory]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredInventory.slice(
    indexOfFirstItem,
    indexOfLastItem
  );
  const totalPages = Math.ceil(filteredInventory.length / itemsPerPage);

  return (
    <div>
      <Header />
      <div className="px-4">
        {/* Dashboard cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div className="bg-white p-4 rounded">
            <div className="flex justify-between items-center">
              <h1>Out of Stock</h1>
              <div className="bg-red-500 text-white p-1 rounded">
                <XCircle />
              </div>
            </div>
            {loading ? (
              <div className="bg-gray-200 animate-pulse h-7 w-32 rounded" />
            ) : (
              <h1 className="text-xl font-bold">
                {inventories.filter((i) => i.status === "out of stock").length}
              </h1>
            )}
          </div>
          <div className="bg-white p-4 rounded">
            <div className="flex justify-between items-center">
              <h1>Critical Stock</h1>
              <div className="bg-orange-500 text-white p-1 rounded">
                <TriangleAlert />
              </div>
            </div>
            {loading ? (
              <div className="bg-gray-200 animate-pulse h-7 w-32 rounded" />
            ) : (
              <h1 className="text-xl font-bold">
                {inventories.filter((i) => i.status === "Critical").length}
              </h1>
            )}
          </div>
          <div className="bg-white p-4 rounded">
            <div className="flex justify-between items-center">
              <h1>Low Stock</h1>
              <div className="bg-yellow-500 text-white p-1 rounded">
                <LucideTrendingDown />
              </div>
            </div>
            {loading ? (
              <div className="bg-gray-200 animate-pulse h-7 w-32 rounded" />
            ) : (
              <h1 className="text-xl font-bold">
                {inventories.filter((i) => i.status === "Low").length}
              </h1>
            )}
          </div>
          <div className="bg-white p-4 rounded">
            <div className="flex justify-between items-center">
              <h1>Well Stocked</h1>
              <div className="bg-green-500 text-white p-1 rounded">
                <TrendingUp />
              </div>
            </div>
            {loading ? (
              <div className="bg-gray-200 animate-pulse h-7 w-32 rounded" />
            ) : (
              <h1 className="text-xl font-bold">
                {inventories.filter((i) => i.status === "Normal").length}
              </h1>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="bg-white p-4 rounded shadow mb-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 bg-blue-50 p-2 w-full md:max-w-72 border border-blue-200 rounded-md">
            <Search className="w-4 h-4" />
            <input
              type="text"
              value={searchInventory}
              onChange={(e) => setSearchInventory(e.target.value)}
              className="bg-transparent focus:outline-none w-full"
              placeholder="Search inventory..."
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setOpen(true)}
              className="bg-blue-600 text-white px-2 py-1.5 rounded-md"
            >
              Add Inventory
            </button>
            {open && (
              <AddInventory
                setOpen={setOpen}
                onInventoryAdded={fetchInventories}
              />
            )}
            <button
              onClick={() => setRestockOpen(true)}
              className="bg-blue-600 text-white px-2 py-1.5 rounded-md"
            >
              Restock Items
            </button>
            {restockOpen && (
              <RestockInventory
                setOpen={setRestockOpen}
                onRestocked={fetchInventories}
              />
            )}
          </div>
        </div>

        {/* Popups */}
        {updateOpen && selectedInventory && (
          <EditInventory
            inventoryId={selectedInventory.inventory_id}
            setOpen={setUpdateOpen}
            onUpdated={fetchInventories}
          />
        )}

        {openDetail && selectedInventory && (
          <InventoryDetail
            inventoryId={selectedInventory.inventory_id}
            setOpen={setOpenDetail}
          />
        )}

        {/* Inventory Table */}
        <div className="bg-white mt-4 p-6 rounded-lg h-fit">
          <div className="flex items-center gap-2">
            <Package className="w-6 h-6" />
            <h1 className="text-lg">Stock Levels</h1>
          </div>
          <p className="text-sm text-gray-500">
            {filteredInventory.length} items found
          </p>

          <div className="overflow-x-auto mt-4">
            <table className="min-w-full rounded-lg overflow-hidden shadow-sm">
              <thead>
                <tr>
                  <th className="px-2 py-3 text-left text-sm font-semibold border-b whitespace-nowrap">
                    Item Name
                  </th>
                  <th className="px-2 py-3 text-left text-sm font-semibold border-b whitespace-nowrap">
                    Current Stock
                  </th>
                  <th className="px-2 py-3 text-left text-sm font-semibold border-b">
                    Price
                  </th>
                  {/* <th className="px-2 py-3 text-left text-sm font-semibold border-b whitespace-nowrap">
                    Total Price
                  </th> */}
                  <th className="px-2 py-3 text-left text-sm font-semibold border-b">
                    Status
                  </th>
                  <th className="px-2 py-3 text-left text-sm font-semibold border-b">
                    Supplier
                  </th>
                  <th className="px-2 py-3 text-left text-sm font-semibold border-b">
                    Time
                  </th>
                  <th className="px-2 py-3 text-left text-sm font-semibold border-b whitespace-nowrap">
                    Last Restocked
                  </th>
                  <th className="px-2 py-3 text-center text-sm font-semibold border-b">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <SkeletonRow key={index} />
                  ))
                ) : currentItems.length === 0 ? (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-6 py-3 text-xl font-semibold text-center text-red-500"
                    >
                      Stock Not Found
                    </td>
                  </tr>
                ) : (
                  currentItems.map((i) => (
                    <tr
                      key={i.inventory_id}
                      className="hover:bg-blue-50 transition duration-200"
                    >
                      <td className="px-2 py-3 text-sm">{i.inventory_name}</td>
                      <td className="px-2 py-3 text-sm">
                        {i.current_stock} {i.unit}
                      </td>
                      <td className="px-2 py-3 text-sm">{i.price}</td>
                      {/* <td className="px-2 py-3 text-sm">{i.total_price}</td> */}
                      <td className={`px-2 py-3 text-sm`}>
                        <span
                          className={` px-4 py-1 rounded-md font-semibold ${
                            i.status === "Out of Stock"
                              ? "bg-red-200 text-red-600"
                              : i.status === "Low"
                              ? "bg-amber-200 text-amber-600"
                              : i.status === "Critical"
                              ? "bg-orange-200 text-orange-600"
                              : "bg-green-200 text-green-600"
                          }`}
                        >
                          {i.status}
                        </span>
                      </td>
                      <td className="px-2 py-3 text-sm">{i.supplier}</td>
                      <td className="px-2 py-3 text-sm whitespace-nowrap">
                        {convertToAMPM(i.time)}
                      </td>
                      <td className="px-2 py-3 text-sm">
                        {formatDate(i.last_restocked)}
                      </td>
                      <td className="px-2 py-3 text-sm text-center whitespace-nowrap">
                        <button
                          className="text-green-600"
                          onClick={() => {
                            setSelectedInventory(i);
                            setOpenDetail(true);
                          }}
                        >
                          <Eye className="w-6 h-6" />
                        </button>
                        <button
                          className="text-blue-600 ms-4"
                          onClick={() => {
                            setSelectedInventory(i);
                            setUpdateOpen(true);
                          }}
                        >
                          <Edit className="w-5 h-5" />
                        </button>

                        <button
                          className="text-red-500 ms-4"
                          onClick={() => handleDelete(i.inventory_id)}
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* SIMPLE PAGINATION */}
          <div className="flex justify-between items-center gap-4 mt-4">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className={`px-3 py-1 ${
                currentPage === 1
                  ? "cursor-not-allowed disabled:opacity-50"
                  : ""
              }`}
            >
              Previous
            </button>

            <div>
              <span>{currentPage}</span> of <span>{totalPages}</span>
            </div>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className={`px-3 py-1 ${
                currentPage === totalPages
                  ? "cursor-not-allowed disabled:opacity-50"
                  : ""
              }`}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Inventory;
