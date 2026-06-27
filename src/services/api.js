// URL do backend — crie um .env na raiz do frontend com:
// VITE_API_URL=https://laribot.pythonanywhere.com
const BASE_URL = import.meta.env.VITE_API_URL ?? "https://laribot.pythonanywhere.com";

export class ApiError extends Error {
  constructor(status, detail) {
    super(detail);
    this.status = status;
    this.name   = "ApiError";
  }
}

function getToken() {
  return localStorage.getItem("adaptia_token");
}

function buildHeaders() {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

async function request(method, path, body = null) {
  const options = { method, headers: buildHeaders() };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${path}`, options);

  if (res.status === 401) {
    localStorage.removeItem("adaptia_token");
    localStorage.removeItem("adaptia_user");
    window.dispatchEvent(new Event("adaptia:logout"));
    throw new ApiError(401, "Sessão expirada. Faça login novamente.");
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError(res.status, data.detail ?? "Erro desconhecido");
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  get:   (path)       => request("GET",   path),
  post:  (path, body) => request("POST",  path, body),
  patch: (path, body) => request("PATCH", path, body),
  put:   (path, body) => request("PUT",   path, body),
  delete:(path)       => request("DELETE",path),
};
