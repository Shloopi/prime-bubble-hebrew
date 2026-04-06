const TOKEN_KEY = "bubble.jwt";
const TOKEN_MAX_AGE_SECONDS = 60 * 60 * 8;

function parseCookies() {
  return document.cookie
    .split(";")
    .map((cookie) => cookie.trim())
    .filter(Boolean)
    .reduce((result, cookie) => {
      const separatorIndex = cookie.indexOf("=");
      const key =
        separatorIndex === -1 ? cookie : cookie.slice(0, separatorIndex);
      const value =
        separatorIndex === -1 ? "" : cookie.slice(separatorIndex + 1);
      result[key] = decodeURIComponent(value);
      return result;
    }, {});
}

export function getStoredToken() {
  return parseCookies()[TOKEN_KEY] ?? null;
}

export function setStoredToken(token) {
  document.cookie = `${TOKEN_KEY}=${encodeURIComponent(token)}; Max-Age=${TOKEN_MAX_AGE_SECONDS}; Path=/; SameSite=Lax`;
}

export function clearStoredToken() {
  document.cookie = `${TOKEN_KEY}=; Max-Age=0; Path=/; SameSite=Lax`;
}
