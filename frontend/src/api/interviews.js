// API calls for interviews (scheduling, lists and the video room).

import { apiRequest } from "./client";

// Recruiter: data = { slot_date: "2027-01-15", start_time: "14:00", end_time: "15:00", notes }
export function scheduleInterview(applicationId, data) {
  return apiRequest(`/applications/${applicationId}/interviews`, { method: "POST", body: data });
}

// Candidate or recruiter concerned: one interview with its room_name
export function fetchInterview(interviewId) {
  return apiRequest(`/interviews/${interviewId}`);
}

// Candidate: their interviews, soonest first
export function fetchMyInterviews() {
  return apiRequest("/my/interviews");
}

// Recruiter: the interviews they run, soonest first
export function fetchRecruiterInterviews() {
  return apiRequest("/recruiter/interviews");
}
