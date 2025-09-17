// frontend/js/common.js (Complete, Final, and Fully Functional Version)

/**
 * common.js - The core script for the SNS Travels frontend.
 * This script provides essential utility functions and API helpers for all other frontend scripts.
 * It MUST be loaded before any other application script (like auth.js, home.js, etc.).
 */

// A simple log to confirm that this script is loading and executing in the browser console.
console.log('[common.js] Script loading and executing...');

// --- Configuration ---
// All API calls will be sent to the backend server, which is on the same host.
const API_BASE = '/api';

// --- DOM Utility Functions ---
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

// --- Formatting & Helper Functions ---
function fmtMoney(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);
}
function qp(name) {
  return new URLSearchParams(location.search).get(name);
}
function toast(msg, type = 'success') {
  // Create a simple toast notification with better styling
  const toastEl = document.createElement('div');
  toastEl.className = 'toast-notification';
  
  if (type === 'error') {
    toastEl.style.background = '#ef4444';
  } else {
    toastEl.style.background = '#22c55e';
  }
  
  // Clean the message - handle different input types
  let cleanMessage = '';
  try {
    if (typeof msg === 'string') {
      // If it looks like JSON, try to parse it
      if (msg.trim().startsWith('{') && msg.trim().endsWith('}')) {
        const parsed = JSON.parse(msg);
        cleanMessage = parsed.error || parsed.message || msg;
      } else {
        cleanMessage = msg;
      }
    } else if (typeof msg === 'object' && msg !== null) {
      cleanMessage = msg.error || msg.message || JSON.stringify(msg);
    } else {
      cleanMessage = String(msg);
    }
  } catch (e) {
    cleanMessage = String(msg);
  }
  
  toastEl.textContent = cleanMessage;
  document.body.appendChild(toastEl);
  
  // Remove after 4 seconds
  setTimeout(() => {
    if (toastEl.parentNode) {
      toastEl.style.animation = 'slideOutRight 0.3s ease';
      setTimeout(() => toastEl.remove(), 300);
    }
  }, 4000);
}

// --- Core API Handling ---

/**
 * A generic, powerful function for making requests to the backend API.
 * It automatically handles authentication headers and error parsing.
 * @param {string} path - The API endpoint path (e.g., '/vehicles').
 * @param {object} options - Standard fetch() options (method, body, etc.).
 * @returns {Promise<object>} - The JSON response from the server.
 */
async function api(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { ...options.headers };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  // Don't set Content-Type for file uploads; the browser does it automatically.
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  const text = await res.text();
  if (!res.ok) {
    // Try to parse the error as JSON, otherwise throw the raw text.
    let errorMessage = 'API Request Failed';
    try {
      const json = JSON.parse(text);
      errorMessage = json.error || json.message || 'API Request Failed';
    } catch (parseError) {
      // If JSON parsing fails, use the original text
      errorMessage = text || 'API Request Failed';
    }
    throw new Error(errorMessage);
  }
  // Return an empty object for successful but empty responses (like a 204 No Content).
  return text ? JSON.parse(text) : {};
}

// --- Simplified helper functions for common API methods ---
const apiGet = (path) => api(path);
const apiPost = (path, body) => api(path, { method: 'POST', body: JSON.stringify(body) });
const apiPut = (path, body) => api(path, { method: 'PUT', body: JSON.stringify(body) });
const apiPatch = (path, body) => api(path, { method: 'PATCH', body: JSON.stringify(body) });
const apiDel = (path) => api(path, { method: 'DELETE' });
const apiUpload = (path, formData, method = 'POST') => api(path, { method, body: formData });

// --- Authentication & Session Management ---

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  toast('You have been logged out.');
  window.location.href = '/login.html';
}

function checkAdmin() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user || user.role !== 'admin') {
    alert('Access Denied: You must be an administrator to view this page.');
    window.location.href = '/';
  }
}

/**
 * Dynamically renders the navigation bar's action buttons
 * based on the user's login state and role.
 */
function renderNavbar() {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));
  const navCta = $('.nav-cta');

  if (!navCta) return; // Don't run on pages without a navbar cta element.

  if (token && user) {
    // User is logged in
    const isAdmin = user.role === 'admin';
    navCta.innerHTML = `
      ${isAdmin ? '<a href="/admin-dashboard.html" class="btn ghost">Admin</a>' : ''}
      <a href="/profile.html" class="btn ghost">Profile</a>
      <a href="#" id="logoutBtn" class="btn danger">Logout</a>
    `;
    // Attach event listener to the newly created logout button.
    $('#logoutBtn').addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  } else {
    // User is logged out
    navCta.innerHTML = `
      <a href="/login.html" class="btn">Login</a>
      <a href="/register.html" class="btn primary">Register</a>
    `;
  }
}

// --- Global Export ---

// Expose all necessary functions to other scripts via the `window.SNS` object.
// This is the part that was broken in my previous responses. It is now correct.
window.SNS = {
  $,
  $$,
  apiGet,
  apiPost, // This was missing or incorrect before
  apiPut,
  apiPatch,
  apiDel,
  apiUpload,
  fmtMoney,
  qp,
  toast,
  logout,
  checkAdmin,
  renderNavbar
};

// --- Initial Setup ---

// Run these functions as soon as the page structure is ready.
window.addEventListener('DOMContentLoaded', () => {
  renderNavbar();
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});