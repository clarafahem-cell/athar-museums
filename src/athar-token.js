const KEY = "athar_dashboard_token";

// Save token from URL
(function saveTokenFromUrl() {
  try {
    const params = new URLSearchParams(
      window.location.hash.replace(/^#\/?/, "")
    );
    const token = params.get("token");
    if (!token) return;

    localStorage.setItem(KEY, token);

    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search
    );
  } catch (e) {
    console.error("athar-token: could not save token", e);
  }
})();

const getToken = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

const isApiUrl = (url) => String(url || "").includes("/api/");

// Add Authorization header to fetch requests
const originalFetch = window.fetch;

window.fetch = function (input, init = {}) {
  try {
    const url = typeof input === "string" ? input : input?.url;
    const token = getToken();

    if (token && isApiUrl(url)) {
      const headers = new Headers(
        init.headers ||
          (typeof input !== "string" ? input.headers : undefined)
      );

      if (!headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${token}`);
        init = { ...init, headers };
      }
    }
  } catch (e) {}

  return originalFetch.call(this, input, init);
};

// Add Authorization header to XMLHttpRequest requests
const xhrOpen = XMLHttpRequest.prototype.open;
const xhrSetHeader = XMLHttpRequest.prototype.setRequestHeader;
const xhrSend = XMLHttpRequest.prototype.send;

XMLHttpRequest.prototype.open = function (method, url, ...rest) {
  this.__atharUrl = url;
  this.__atharHasAuth = false;
  return xhrOpen.call(this, method, url, ...rest);
};

XMLHttpRequest.prototype.setRequestHeader = function (name, value) {
  if (String(name).toLowerCase() === "authorization") {
    this.__atharHasAuth = true;
  }

  return xhrSetHeader.call(this, name, value);
};

XMLHttpRequest.prototype.send = function (body) {
  try {
    const token = getToken();

    if (token && !this.__atharHasAuth && isApiUrl(this.__atharUrl)) {
      xhrSetHeader.call(this, "Authorization", `Bearer ${token}`);
    }
  } catch (e) {}

  return xhrSend.call(this, body);
};