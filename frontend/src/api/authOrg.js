import apiClient from "./client";

export const authApi = {
  login: (credentials) => apiClient.post("/auth/token/", credentials),
  refreshToken: (refresh) => apiClient.post("/auth/token/refresh/", { refresh }),
};

export const orgApi = {
  listOrganizations: () => apiClient.get("/organizations/"),
  createOrganization: (payload) => apiClient.post("/organizations/", payload),
  getOrganizationDetail: (orgSlug) => apiClient.get(`/organizations/${orgSlug}/`),
  updateOrganization: (orgSlug, payload) =>
    apiClient.patch(`/organizations/${orgSlug}/`, payload),
  getMembers(slug) {
    return apiClient.get(`/organizations/${slug}/members/`);
  },
  addMember(slug, payload) {
    return apiClient.post(`/organizations/${slug}/members/`, payload);
  },
getServices: (orgSlug) =>
  apiClient.get(`/organizations/${orgSlug}/services/`, {
    headers: { "X-Organization-Slug": orgSlug },
  }),

createService: (orgSlug, payload) =>
  apiClient.post(`/organizations/${orgSlug}/services/`, payload, {
    headers: { "X-Organization-Slug": orgSlug },
  }),

getBookings: (orgSlug) =>
  apiClient.get(`/organizations/${orgSlug}/bookings/`, {
    headers: { "X-Organization-Slug": orgSlug },
  }),

createBooking: (orgSlug, payload) =>
  apiClient.post(`/organizations/${orgSlug}/bookings/`, payload, {
    headers: { "X-Organization-Slug": orgSlug },
  }),
};