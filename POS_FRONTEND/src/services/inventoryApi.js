import api from "./api";

export const getInventories = () => {
  return api.get("/inventories");
};

/**
 * Add a new inventory item
 */
export const addInventory = async (data) => {
  const res = await api.post("/inventories", data);
  return res.data;
};

// Use inventory
export const useInventory = (inventoryId, quantityUsed) => {
  return api.post(`/inventories/${inventoryId}/use`, {
    quantity_used: quantityUsed,
  });
};

// Restock inventory
export const restockInventory = (inventoryId, payload) => {
  return api.post(`/inventories/${inventoryId}/restock`, payload);
};

/**
 * Delete inventory
 */
export const deleteInventory = async (inventoryId) => {
  const res = await api.delete(`/inventories/${inventoryId}`);
  return res.data;
};

/**
 * Get inventory history by inventoryId
 */
export const getInventoryHistory = async (inventoryId) => {
  const res = await api.get(`/inventories/${inventoryId}/history`);
  return res.data;
};

// Fetch total inventory cost by period
export const fetchTotalCost = (period) => api.get(`/inventory/total-cost?period=${period}`);

// Fetch outcome chart data by period
export const fetchOutcomeChart = (period) => api.get(`/outcome-chart?period=${period}`);