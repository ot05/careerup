// API calls for administrators: companies and their validation, reported offers.

import { apiRequest } from "./client";

// Every company with recruiters_count and offers_count (companies waiting for validation first)
export function fetchCompanies() {
  return apiRequest("/admin/companies");
}

// Validates a company: its recruiters can then publish offers
export function validateCompany(companyId) {
  return apiRequest(`/admin/companies/${companyId}/validate`, { method: "PATCH" });
}

// Every report with the offer title and status, the company and the candidate (pending reports first)
export function fetchReports() {
  return apiRequest("/admin/reports");
}

// Marks the report of one candidate on one offer as processed
export function processReport(offerId, candidateId) {
  return apiRequest(`/admin/reports/${offerId}/${candidateId}`, { method: "PATCH" });
}

// Suspends the offer and marks all its reports as processed
export function suspendOffer(offerId) {
  return apiRequest(`/admin/offers/${offerId}/suspend`, { method: "PATCH" });
}
