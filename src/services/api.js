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
export const register = (data) => api.post("/register", data);
export const setupStore = (data) => {
  return api.post("/setup-store", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};
export const login = (data) => api.post("/login", data);
export const logout = () => api.post("/logout");
export const getUser = () => api.get("/me");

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

// BARU: Download Reports (PDF via Browsershot)
export const downloadStockReport = () => {
  return api.get("/seller/reports/stock", {
    responseType: "blob", // PENTING untuk download file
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

export default api;
