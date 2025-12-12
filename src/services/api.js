import axios from "axios";

const API_URL = "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Intercept request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth
export const register = (data) => {
  return api.post("/register", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};
export const login = (data) => api.post("/login", data);
export const logout = () => api.post("/logout");
export const getUser = () => api.get("/me");

// Location API
export const getProvinces = () => api.get("/provinces");
export const getCities = (provinceId) => api.get(`/cities/${provinceId}`);
export const getDistricts = (cityId) => api.get(`/districts/${cityId}`);

// Products
export const getProducts = (params) => api.get("/products", { params });
export const getProduct = (id) => api.get(`/products/${id}`);
export const createProduct = (data) => {
  return api.post("/products", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};
export const updateProduct = (id, data) => {
  return api.post(`/products/${id}?_method=PUT`, data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};
export const deleteProduct = (id) => api.delete(`/products/${id}`);

// Categories
export const getCategories = () => api.get("/categories");
export const getCategory = (slug) => api.get(`/categories/${slug}`);

// Reviews
export const createReview = (data) => api.post("/reviews", data);
export const updateReview = (id, data) => api.put(`/reviews/${id}`, data);
export const deleteReview = (id) => api.delete(`/reviews/${id}`);
export const getProductReviews = (productId) =>
  api.get(`/products/${productId}/reviews`);
export const getLocations = () => api.get("/locations");

// Seller Dashboard
export const getSellerDashboard = (params) =>
  api.get("/seller/dashboard", { params });
export const getMyProducts = () => api.get("/seller/products");
export const getProductReviewsByLocation = (productId, params) =>
  api.get(`/seller/products/${productId}/reviews`, { params });

// Seller Reports
export const downloadStockReport = () => {
  return api.get("/seller/reports/stock", {
    responseType: "blob",
  });
};

export const downloadRatingReport = () => {
  return api.get("/seller/reports/rating", {
    responseType: "blob",
  });
};

export const downloadLowStockReport = () => {
  return api.get("/seller/reports/low-stock", {
    responseType: "blob",
  });
};

export const downloadStockReportCSV = () => {
  return api.get("/seller/reports/stock-csv", {
    responseType: "blob",
  });
};

// Admin Dashboard
export const getAdminDashboard = () => api.get("/admin/dashboard");

// Admin Reports
export const downloadAdminStoresStatusReport = () => {
  return api.get("/admin/reports/stores-status", {
    responseType: "blob",
  });
};

export const downloadAdminStoresProvinceReport = () => {
  return api.get("/admin/reports/stores-by-province", {
    responseType: "blob",
  });
};

export const downloadAdminProductsRatingReport = () => {
  return api.get("/admin/reports/products-rating", {
    responseType: "blob",
  });
};

// ========== BARU: ADMIN VERIFICATION API ==========
// Get list pending stores
export const getPendingStores = () => api.get("/admin/verification/pending");

// Get detail store by ID
export const getStoreDetail = (id) =>
  api.get(`/admin/verification/stores/${id}`);

// Approve store
export const approveStore = (id) =>
  api.post(`/admin/verification/stores/${id}/approve`);

// Reject store with reason
export const rejectStore = (id, data) =>
  api.post(`/admin/verification/stores/${id}/reject`, data);

// Get verification history (approved & rejected)
export const getVerificationHistory = () =>
  api.get("/admin/verification/history");
// ==================================================

export default api;
