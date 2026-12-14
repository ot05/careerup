// API calls for administrators: companies and their validation.

import { apiRequest } from "./client";

// Every company with recruiters_count and offers_count (companies waiting for validation first)
export function fetchCompanies() {
  return apiRequest("/admin/companies");
}

// Validates a company: its recruiters can then publish offers
export function validateCompany(companyId) {
  return apiRequest(`/admin/companies/${companyId}/validate`, { method: "PATCH" });
}
