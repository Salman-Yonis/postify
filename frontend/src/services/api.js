const API = "/api";

function getToken() {
  return localStorage.getItem("postify_token");
}

async function request(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

export const api = {
  getPublicBlogs: () => request("/blogs/public"),
  getPublicBlog: (id) => request(`/blogs/public/${id}`),
  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: () => request("/auth/me"),
  getBlogs: () => request("/blogs"),
  getBlog: (id) => request(`/blogs/${id}`),
  createBlog: (body) =>
    request("/blogs", { method: "POST", body: JSON.stringify(body) }),
  updateBlog: (id, body) =>
    request(`/blogs/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteBlog: (id) => request(`/blogs/${id}`, { method: "DELETE" }),
};
