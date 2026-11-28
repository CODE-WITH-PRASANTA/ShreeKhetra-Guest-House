const TOKEN_KEY = "adminJwtToken";
const ADMIN_KEY = "adminUser";
const LEGACY_AUTH_KEY = "isAdminAuthenticated";

export const getToken = () => {
  const sessionToken = sessionStorage.getItem(TOKEN_KEY);
  if (sessionToken) return sessionToken;

  const rememberedToken = localStorage.getItem(TOKEN_KEY);
  if (rememberedToken) {
    sessionStorage.setItem(TOKEN_KEY, rememberedToken);
    return rememberedToken;
  }

  return "";
};

export const getStoredAdmin = () => {
  try {
    const raw =
      sessionStorage.getItem(ADMIN_KEY) || localStorage.getItem(ADMIN_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setAuthSession = (token, admin, rememberMe = true) => {
  sessionStorage.setItem(TOKEN_KEY, token);
  if (admin) {
    sessionStorage.setItem(ADMIN_KEY, JSON.stringify(admin));
  }

  if (rememberMe) {
    localStorage.setItem(TOKEN_KEY, token);
    if (admin) {
      localStorage.setItem(ADMIN_KEY, JSON.stringify(admin));
    }
  } else {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_KEY);
  }
};

export const clearAuthSession = () => {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(ADMIN_KEY);
  sessionStorage.removeItem(LEGACY_AUTH_KEY);
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ADMIN_KEY);
  localStorage.removeItem(LEGACY_AUTH_KEY);
};

export const getAuthHeaders = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};
