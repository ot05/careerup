// API calls for offers, categories and the candidate's favorites, hidden offers and reports.

import { apiRequest } from "./client";

// Public list. filters: { q, location, type, page }. Returns a Laravel paginator:
// { data: [...offers], current_page, last_page, total, ... }
export function fetchOffers(filters) {
  return apiRequest("/offers", { query: filters });
}

// One offer with its company, category, sub-type and skills
export function fetchOffer(id) {
  return apiRequest(`/offers/${id}`);
}

export function fetchCategories() {
  return apiRequest("/categories");
}

// Recruiter: publish an offer (the sub-type fields depend on offer_type)
export function createOffer(data) {
  return apiRequest("/offers", { method: "POST", body: data });
}

// Recruiter: every offer of their company, with applications_count
export function fetchRecruiterOffers() {
  return apiRequest("/recruiter/offers");
}

// Candidate favorites
export function fetchFavorites() {
  return apiRequest("/my/favorites");
}

export function addFavorite(offerId) {
  return apiRequest(`/offers/${offerId}/favorite`, { method: "POST" });
}

export function removeFavorite(offerId) {
  return apiRequest(`/offers/${offerId}/favorite`, { method: "DELETE" });
}

// Candidate hidden offers (hiding an offer also removes it from the favorites)
export function fetchHiddenOffers() {
  return apiRequest("/my/hidden-offers");
}

export function hideOffer(offerId) {
  return apiRequest(`/offers/${offerId}/hide`, { method: "POST" });
}

export function unhideOffer(offerId) {
  return apiRequest(`/offers/${offerId}/hide`, { method: "DELETE" });
}

// Candidate reports: list of { offer_id, reason, state, created_at }
export function fetchMyReports() {
  return apiRequest("/my/reports");
}

// reason: one of the keys of REPORT_REASONS, details: optional text (200 characters max)
export function reportOffer(offerId, reason, details) {
  return apiRequest(`/offers/${offerId}/report`, { method: "POST", body: { reason, details } });
}
