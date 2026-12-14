// Small wrapper around fetch() used by every file in src/api.
// It adds the base URL, the JSON headers and the Sanctum token, and turns
// error responses into ApiError objects with friendly English messages.

// Base URL of the Laravel API (set VITE_API_URL in frontend/.env to change it)
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

// Key used to keep the Sanctum token in localStorage
const TOKEN_KEY = "careerup_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// Function called when the API answers 401 (token expired or deleted).
// AuthContext registers it to log the user out of the React app.
let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

// Error thrown by apiRequest(): it keeps the HTTP status and the field errors of a form
export class ApiError extends Error {
  constructor(message, status, fieldErrors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

// Laravel sends field errors as arrays: { email: ["The email field is required."] }.
// This returns the first message of one field, or an empty string.
export function firstError(fieldErrors, field) {
  if (fieldErrors && fieldErrors[field] && fieldErrors[field].length > 0) {
    return fieldErrors[field][0];
  }
  return "";
}

// Adds the query parameters (?q=...&page=...) to the path, skipping empty values
function buildUrl(path, query) {
  const params = new URLSearchParams();

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, value);
      }
    });
  }

  const queryString = params.toString();
  return API_URL + path + (queryString ? "?" + queryString : "");
}

// Chooses a message a user can understand, never a raw error code
function friendlyMessage(status, data, fieldErrors) {
  const serverMessage = data && typeof data.message === "string" ? data.message : "";

  if (status === 401) {
    return "Please log in to continue.";
  }
  if (status === 403) {
    return serverMessage || "You are not allowed to do this.";
  }
  if (status === 404) {
    // Laravel's default "No query results for model..." is too technical
    if (serverMessage && !serverMessage.startsWith("No query results")) {
      return serverMessage;
    }
    return "We could not find what you were looking for.";
  }
  if (status === 413) {
    return "The file you sent is too large.";
  }
  if (status === 422) {
    if (Object.keys(fieldErrors).length > 1) {
      return "Please correct the highlighted fields.";
    }
    return serverMessage || "Please check the form and try again.";
  }
  if (status === 429) {
    return "Too many requests. Please wait a moment and try again.";
  }
  return "Something went wrong on our side. Please try again in a moment.";
}

// Sends a request to the API and returns the JSON response.
// options: { method, body, query }. body can be a plain object (sent as JSON) or a FormData (files).
export async function apiRequest(path, options = {}) {
  const { method = "GET", body, query } = options;

  const headers = { Accept: "application/json" };
  const token = getToken();
  if (token) {
    headers.Authorization = "Bearer " + token;
  }

  let requestBody;
  if (body instanceof FormData) {
    // The browser sets the multipart Content-Type (with its boundary) itself
    requestBody = body;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    requestBody = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(buildUrl(path, query), { method, headers, body: requestBody });
  } catch {
    // fetch() only throws when the server cannot be reached at all
    throw new ApiError(
      "We cannot reach the CareerUp server. Check your internet connection and that the API is running.",
      0
    );
  }

  // Read the body as text first: some responses may be empty or not JSON
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && token && unauthorizedHandler) {
      unauthorizedHandler();
    }
    const fieldErrors = data && data.errors ? data.errors : {};
    throw new ApiError(friendlyMessage(response.status, data, fieldErrors), response.status, fieldErrors);
  }

  return data;
}
