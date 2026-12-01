import "./athar-token.js";
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// athar-token.js
// Copy this file to:  src/athar-token.js
// Then make it the FIRST import in src/main.jsx:
//     import "./athar-token.js";
// No other edits needed.

const KEY = "athar_dashboard_token";

// 1) Take the token from the link sent by the Admin Dashboard and save it.
(function saveTokenFromUrl() {
  try {
    const params = new URLSearchParams(window.location.hash.replace(/^#\/?/, ""));
    const token = params.get("token");
    if (!token) return;
    localStorage.setItem(KEY, token);
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  } catch (e) {
    console.error("athar-token: could not save token", e);
  }
})();

const getToken = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};

const isApiUrl = (url) => String(url || "").includes("/api/");

// 2) Add "Authorization: Bearer <token>" to API requests that don't have one
//    (works for both fetch and axios/XHR).
const originalFetch = window.fetch;
window.fetch = function (input, init = {}) {
  try {
    const url = typeof input === "string" ? input : input?.url;
    const token = getToken();
    if (token && isApiUrl(url)) {
      const headers = new Headers(init.headers || (typeof input !== "string" ? input.headers : undefined));
      if (!headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${token}`);
        init = { ...init, headers };
      }
    }
  } catch (e) { /* ignore */ }
  return originalFetch.call(this, input, init);
};

const xhrOpen = XMLHttpRequest.prototype.open;
const xhrSetHeader = XMLHttpRequest.prototype.setRequestHeader;
const xhrSend = XMLHttpRequest.prototype.send;

XMLHttpRequest.prototype.open = function (method, url, ...rest) {
  this.__atharUrl = url;
  this.__atharHasAuth = false;
  return xhrOpen.call(this, method, url, ...rest);
};
XMLHttpRequest.prototype.setRequestHeader = function (name, value) {
  if (String(name).toLowerCase() === "authorization") this.__atharHasAuth = true;
  return xhrSetHeader.call(this, name, value);
};
XMLHttpRequest.prototype.send = function (body) {
  try {
    const token = getToken();
    if (token && !this.__atharHasAuth && isApiUrl(this.__atharUrl)) {
      xhrSetHeader.call(this, "Authorization", `Bearer ${token}`);
    }
  } catch (e) { /* ignore */ }
  return xhrSend.call(this, body);
};

