// API calls for applications (candidates apply, recruiters manage them).

import { apiRequest } from "./client";

// Candidate: sends the cover letter and the PDF CV as a multipart form
export function applyToOffer(offerId, coverLetter, cvFile) {
  const formData = new FormData();
  formData.append("cover_letter", coverLetter);
  formData.append("cv_file", cvFile);

  return apiRequest(`/offers/${offerId}/apply`, { method: "POST", body: formData });
}

// Candidate: their applications, each with its offer and company
export function fetchMyApplications() {
  return apiRequest("/my/applications");
}

// Recruiter: applications received by their company, each with the offer and the candidate
export function fetchRecruiterApplications() {
  return apiRequest("/recruiter/applications");
}

// Recruiter: status is one of sent, viewed, shortlisted, interview, accepted, rejected
export function updateApplicationStatus(applicationId, status) {
  return apiRequest(`/applications/${applicationId}/status`, { method: "PATCH", body: { status } });
}
