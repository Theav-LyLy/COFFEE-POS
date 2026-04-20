import api from "./api";

export const createOrder = (orderData) => {
  return api.post("/orders", orderData);
};

export const getDashboardToday = () => {
  return api.get("/dashboard/today");
};

// Get all orders
export const getOrders = () => api.get("/orders");

// Get total sales
export const getTotalSales = () => api.get("/orders/total-sales");

// Fetch total sales by period
export const fetchSalesByPeriod = (period) => api.get(`/sales-by-period?period=${period}`);

// Fetch total orders by period
export const fetchOrdersByPeriod = (period) => api.get(`/orders-by-period?period=${period}`);

// Fetch sales chart data by period
export const fetchSalesChart = (period) => api.get(`/sales-chart?period=${period}`);

// Fetch orders chart data by period
export const fetchOrdersChart = (period) => api.get(`/sales-chart?period=${period}`);