const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function authHeaders() {
  const token = localStorage.getItem("lf_token");
  return token
    ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
    : { "Content-Type": "application/json" };
}

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { ...authHeaders(), ...(options.headers || {}) },
  });
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      if (data?.detail) msg = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail);
    } catch {}
    throw new Error(msg);
  }
  return res.json();
}

export async function getHealth() {
  const res = await fetch(`${API_URL}/api/health`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function login(username, password) {
  const body = new URLSearchParams({ username, password });
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) throw new Error("Invalid username or password");
  return res.json();
}

export async function getMe() {
  return request("/api/auth/me");
}

// Customers
export const getCustomers = (q = "") =>
  request(`/api/customers${q ? `?q=${encodeURIComponent(q)}` : ""}`);
export const getCustomer = (id) => request(`/api/customers/${id}`);
export const createCustomer = (payload) =>
  request("/api/customers", { method: "POST", body: JSON.stringify(payload) });
export const updateCustomer = (id, payload) =>
  request(`/api/customers/${id}`, { method: "PUT", body: JSON.stringify(payload) });
export const getCustomerOrders = (id) => request(`/api/customers/${id}/orders`);

// Pricing
export const getClothingItems = (includeInactive = false) =>
  request(`/api/clothing-items?include_inactive=${includeInactive}`);
export const createClothingItem = (payload) =>
  request("/api/clothing-items", { method: "POST", body: JSON.stringify(payload) });
export const updateClothingItem = (id, payload) =>
  request(`/api/clothing-items/${id}`, { method: "PUT", body: JSON.stringify(payload) });

export const getServices = () => request("/api/services");
export const getServiceRates = () => request("/api/service-rates");
export const updateServiceRate = (id, rate) =>
  request(`/api/service-rates/${id}`, { method: "PUT", body: JSON.stringify({ rate }) });

// Orders
export const getOrders = (q = "") =>
  request(`/api/orders${q ? `?q=${encodeURIComponent(q)}` : ""}`);
export const getOrder = (id) => request(`/api/orders/${id}`);
export const createOrder = (payload) =>
  request("/api/orders", { method: "POST", body: JSON.stringify(payload) });
export const updateOrder = (id, payload) =>
  request(`/api/orders/${id}`, { method: "PUT", body: JSON.stringify(payload) });

// QR & Token
export async function getOrderQrBlob(id) {
  const res = await fetch(`${API_URL}/api/orders/${id}/qr`, {
    headers: { Authorization: `Bearer ${localStorage.getItem("lf_token")}` },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.blob();
}

export async function getOrderTokenHtml(id) {
  const res = await fetch(`${API_URL}/api/orders/${id}/token`, {
    headers: { Authorization: `Bearer ${localStorage.getItem("lf_token")}` },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

// Dashboard
export const getDashboardSummary = () => request("/api/dashboard/summary");
export const getExpectedTodayDeliveries = () => request("/api/dashboard/expected-today");
export const getUpcomingDeliveries = () => request("/api/dashboard/upcoming-deliveries");
export const getOverdueDeliveries = () => request("/api/dashboard/overdue-deliveries");
export const getRecentOrders = () => request("/api/dashboard/recent-orders");
export const markOrderCollected = (id) => request(`/api/orders/${id}/collect`, { method: "POST" });
export { API_URL, authHeaders };