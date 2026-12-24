const BASE = "http://localhost:5000/api";

export async function api(path, method = "GET", body) {
  const token = localStorage.getItem("token");
  const res = await fetch(BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = res.status === 204 ? null : await res.json();
  if (res.status === 401 && token) {
    localStorage.removeItem("token");
    window.location.href = "/";
  }
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
}