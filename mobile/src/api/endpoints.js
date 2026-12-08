import { api, request } from "./client";

// Endpoints de la misma API Rails que usa la web. La app no tiene backend propio
// ni duplica reglas de negocio: cálculos y permisos los resuelve la API.
export const authApi = {
  login: (email, password) => api.post("/auth/login", { email, password }),
  signup: (user) => api.post("/auth/signup", { user }),
  logout: () => api.delete("/auth/logout"),
  me: () => api.get("/auth/me"),
  updateProfile: (profile) => api.patch("/profile", { profile }),
};

export const catalogApi = {
  campuses: () => api.get("/campuses"),
  restaurants: (params) => api.get("/restaurants", params),
  myRestaurants: () => api.get("/restaurants/mine"),
  restaurant: (id) => api.get(`/restaurants/${id}`),
  createMenuItem: (menuItem) => api.post("/menu_items", { menu_item: menuItem }),
  updateMenuItem: (id, menuItem) => api.patch(`/menu_items/${id}`, { menu_item: menuItem }),
  deleteMenuItem: (id) => api.delete(`/menu_items/${id}`),
};

export const expensesApi = {
  list: (params) => api.get("/expenses", params),
  get: (id) => api.get(`/expenses/${id}`),
  create: (expense) => api.post("/expenses", { expense }),
  update: (id, expense) => api.patch(`/expenses/${id}`, { expense }),
  remove: (id) => api.delete(`/expenses/${id}`),
};

export const budgetApi = {
  summary: () => api.get("/summary"),
  recommendations: (params) => api.get("/recommendations", params),
};

// Prueba una URL de servidor antes de guardarla (endpoint público, no requiere sesión).
export const serverApi = {
  ping: (baseUrl) => request("/campuses", { baseUrl }),
};
