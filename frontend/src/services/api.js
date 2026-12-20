import axios from "axios";
export const api = axios.create({
  baseURL: "/api",
  headers: { "X-Campus": "1" },
  timeout: 25000,
});
let pending, token;
export function session(data) {
  token = data?.token;
  window.dispatchEvent(
    new CustomEvent("session", { detail: data?.user || null }),
  );
}
export function refresh() {
  if (!pending) {
    const run = () =>
      api
        .post("/auth/refresh")
        .then((r) => session(r.data))
        .catch(() => session(null));
    pending = (
      navigator.locks ? navigator.locks.request("campus-refresh", run) : run()
    ).finally(() => (pending = null));
  }
  return pending;
}
api.interceptors.request.use((c) => {
  if (token) c.headers.Authorization = "Bearer " + token;
  return c;
});
api.interceptors.response.use(
  (r) => r,
  async (e) => {
    const c = e.config;
    if (
      e.response?.status === 401 &&
      !c.url.startsWith("/auth") &&
      !c.retried
    ) {
      c.retried = true;
      if (c.headers.Authorization === "Bearer " + token) await refresh();
      if (token) return api(c);
    }
    throw e;
  },
);
export function reason(e) {
  const d = e.response?.data?.detail;
  return typeof d === "string"
    ? d
    : d?.[0]?.msg || "Connection failed. Please try again.";
}
