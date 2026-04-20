import {
  Box,
  ClipboardListIcon,
  Home,
  LayoutDashboard,
  LogOut,
  LucideLayoutList,
  Menu,
  Package,
  X,
} from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { UserContext } from "../context/UserContext";
import api from "../services/api";

function SideBar({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { user } = useContext(UserContext);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setIsSidebarOpen(window.innerWidth >= 1280);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const navItems = [
    { path: "/base/homepage", label: "Homepage", icon: Home },
    { path: "/base/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/base/product", label: "Product", icon: Box },
    { path: "/base/order", label: "Orders", icon: LucideLayoutList },
    { path: "/base/inventory", label: "Inventory", icon: Package },
    { path: "/base/report", label: "Reports", icon: ClipboardListIcon },
  ];

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  // Logout function
  const handleLogout = () => {
    Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, log me out!",
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        Swal.fire({
          title: "Logged out!",
          text: "You have been successfully logged out.",
          icon: "success",
          showConfirmButton: false,
          timer: 1000,
        }).then(() => {
          navigate("/", { replace: true });
        });
      }
    });
  };

  return (
    <div className="flex h-screen bg-slate-200">
      {/* Sidebar */}
      <div
        className={`transition-all duration-300 bg-white border-r border-gray-200 flex flex-col ${
          isSidebarOpen ? "w-64" : "w-20"
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          {isSidebarOpen && (
            <h2 className="font-bold text-lg text-gray-900">Logo</h2>
          )}
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* NAV LIST */}
        <nav className="flex flex-col gap-1 mt-4 px-3 flex-1">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={index}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2 text-gray-700 transition-colors ${
                  isActive ? "border-r-2 border-r-blue-300 font-semibold" : ""
                }`}
              >
                <Icon className="w-5 h-5" />
                <span
                  className={`transition-all duration-300 text-sm font-medium ${
                    isSidebarOpen ? "opacity-100" : "opacity-0 w-0"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* LOGOUT BUTTON AT BOTTOM */}
        <div className="px-3 py-4 border-t border-gray-200">
          {user ? (
            <div className="xl:flex justify-between items-center mb-4 hidden">
              <p className="font-semibold text-sm">
                Welcome back, <br />
                <span className="font-normal">{user.name}</span>
              </p>
              <img
                src={user.profile}
                className="w-8 h-8 rounded-full object-cover"
                alt=""
              />
            </div>
          ) : (
            <div className="xl:flex hidden justify-between items-center mb-4 animate-pulse">
              {/* Skeleton for name */}
              <div className="flex flex-col gap-1">
                <div className="h-4 w-20 bg-gray-300 rounded"></div>
                <div className="h-3 w-28 bg-gray-200 rounded"></div>
              </div>
              {/* Skeleton for profile */}
              <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-gray-700 hover:text-white hover:bg-red-500 rounded-md transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span
              className={`text-sm font-medium ${
                isSidebarOpen ? "opacity-100" : "opacity-0 w-0"
              }`}
            >
              Logout
            </span>
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}

export default SideBar;
