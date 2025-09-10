import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000/v1",
  withCredentials: true, // important for httpOnly refresh cookie
});

// Optional: bearer for access tokens if you also use non-cookie flows
export function setToken(token?: string) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}
