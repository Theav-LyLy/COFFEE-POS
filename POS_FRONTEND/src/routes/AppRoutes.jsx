import { Route, Routes } from "react-router-dom";
import Base from "../pages/Base";
import Dashboard from "../pages/Dashboard";
import HomePage from "../pages/HomePage";
import Inventory from "../pages/Inventory";
import Login from "../pages/Login";
import Orders from "../pages/Orders";
import Products from "../pages/Products";
import Register from "../pages/Register";
import Report from "../pages/Report";
import PrivateRoute from './PrivateRoute'

function AppRoutes() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/base"
          element={
            <PrivateRoute>
              <Base />
            </PrivateRoute>
          }
        >
          <Route index element={<HomePage />} />
          <Route path="homepage" element={<HomePage />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="report" element={<Report />} />
          <Route path="product" element={<Products />} />
          <Route path="order" element={<Orders />} />
        </Route>

        {/* <Route path="*" element={<Navigate to="/" replace />} /> */}
      </Routes>
    </>
  );
}

export default AppRoutes;
