const API_BASE_URL = "http://localhost:8000/api/v1";

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("shopnova_token");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.detail || "Something went wrong");
  }
  return data;
}

export const authAPI = {
  register: (payload) =>
    apiRequest("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) =>
    apiRequest("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  sendOtp: (email) =>
    apiRequest(`/auth/send-otp?email=${encodeURIComponent(email)}`, { method: "POST" }),
  verifyOtp: (payload) =>
    apiRequest("/auth/verify-otp", { method: "POST", body: JSON.stringify(payload) }),
  getProfile: () => apiRequest("/auth/me"),
};

export const productAPI = {
  getAll: (params = "") => apiRequest(`/products/${params}`),
  getCategories: () => apiRequest("/products/categories"),
  getById: (id) => apiRequest(`/products/${id}`),
  create: (payload) =>
    apiRequest("/products/", { method: "POST", body: JSON.stringify(payload) }),
};

export const cartAPI = {
  get: () => apiRequest("/cart/"),
  add: (payload) =>
    apiRequest("/cart/add", { method: "POST", body: JSON.stringify(payload) }),
  remove: (productId) =>
    apiRequest(`/cart/${productId}`, { method: "DELETE" }),
};

export const orderAPI = {
  checkout: (payload) =>
    apiRequest("/orders/checkout", { method: "POST", body: JSON.stringify(payload) }),
  verifyPayment: (payload) =>
    apiRequest("/orders/verify-payment", { method: "POST", body: JSON.stringify(payload) }),
  getMyOrders: () => apiRequest("/orders/my-orders"),
};
export const dashboardAPI = {
  getSellerOverview: () => apiRequest("/dashboards/seller/overview"),
  addSellerProduct: (payload) =>
    apiRequest("/dashboards/seller/products", { method: "POST", body: JSON.stringify(payload) }),
  getDeliveryTasks: () => apiRequest("/dashboards/delivery/tasks"),
  updateDeliveryStatus: (orderNumber, status) =>
    apiRequest(`/dashboards/delivery/tasks/${orderNumber}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  getAdminOverview: () => apiRequest("/dashboards/admin/overview"),
};
export const aiAPI = {
  chat: (message, catalog = []) =>
    apiRequest("/ai/chat", { method: "POST", body: JSON.stringify({ message, catalog }) }),
};
export const reviewAPI = {
  getByProduct: (productId) => apiRequest("/reviews/" + productId),
  create: (productId, payload) =>
    apiRequest("/reviews/" + productId, { method: "POST", body: JSON.stringify(payload) }),
};