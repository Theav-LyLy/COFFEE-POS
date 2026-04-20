import api from "./api";

export const getAllProducts = () => {
  return api.get("/products");
};


export const getProducts = () => {
  return api.get("/products");
};

// Add a new product
export const addProduct = (formData) =>
  api.post("/products", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// Update a product
export const updateProduct = (productId, formData) =>
  api.post(`/products/${productId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// Delete a product
export const deleteProduct = (productId) => api.delete(`/products/${productId}`);


// Fetch total sold products by period
export const fetchTotalSold = (period) => api.get(`/products/total-sold?period=${period}`);

// Fetch category sales data by period
export const fetchCategorySales = (period) => api.get(`/category-sales?period=${period}`);