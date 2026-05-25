import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import BlogForm from "../components/BlogForm";
import AdminLayout from "../components/AdminLayout";

const POSTS_TAB = { id: "posts", label: "All posts", type: "list", pinned: true };

function truncate(str, n = 22) {
  if (!str) return "Untitled";
  return str.length > n ? str.slice(0, n) + "…" : str;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabs, setTabs] = useState([POSTS_TAB]);
  const [activeTabId, setActiveTabId] = useState("posts");

  const activeTab = tabs.find((t) => t.id === activeTabId) || POSTS_TAB;

  async function load() {
    setLoading(true);
    try {
      await api.me();
      const data = await api.getBlogs();
      setBlogs(data);
    } catch {
      localStorage.removeItem("postify_token");
      navigate("/admin");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openTab(tab) {
    setTabs((prev) => {
      const exists = prev.find((t) => t.id === tab.id);
      if (exists) return prev;
      return [...prev, tab];
    });
    setActiveTabId(tab.id);
  }

  function focusTab(id) {
    setActiveTabId(id);
  }

  function closeTab(id, e) {
    e?.stopPropagation();
    if (id === "posts") return;
    setTabs((prev) => {
      const next = prev.filter((t) => t.id !== id);
      if (activeTabId === id) {
        const fallback = next[next.length - 1] || POSTS_TAB;
        setActiveTabId(fallback.id);
      }
      return next;
    });
  }

  function openPosts() {
    focusTab("posts");
  }

  function openNewPost() {
    if (tabs.some((t) => t.id === "new")) {
      focusTab("new");
      return;
    }
    openTab({ id: "new", label: "New post", type: "create", closable: true });
  }

  function openEditPost(blog) {
    const id = blog.id || blog._id;
    openTab({
      id: `edit-${id}`,
      label: `Edit: ${truncate(blog.title)}`,
      type: "edit",
      blog,
      closable: true,
    });
  }

  function logout() {
    localStorage.removeItem("postify_token");
    navigate("/admin");
  }

  async function handleCreate(form) {
    await api.createBlog(form);
    closeTabById("new");
    focusTab("posts");
    load();
  }

  async function handleUpdate(form) {
    const id = activeTab.blog.id || activeTab.blog._id;
    await api.updateBlog(id, form);
    closeTabById(activeTab.id);
    focusTab("posts");
    load();
  }

  function closeTabById(id) {
    setTabs((prev) => prev.filter((t) => t.id !== id));
  }

  async function handleDelete(id) {
    if (!confirm("Delete this post? This can't be undone.")) return;
    await api.deleteBlog(id);
    setTabs((prev) => prev.filter((t) => t.id !== `edit-${id}`));
    if (activeTabId === `edit-${id}`) setActiveTabId("posts");
    load();
  }

  const sidebar = (
    <>
      <div className="dash-brand">
        <Link to="/" className="dash-logo">
          Postify
        </Link>
        <span className="dash-badge">Dashboard</span>
      </div>
      <nav className="dash-nav">
        <button
          type="button"
          className={activeTabId === "posts" ? "active" : ""}
          onClick={openPosts}
        >
          <span className="dash-nav-icon">▤</span>
          All posts
        </button>
        <button type="button" onClick={openNewPost}>
          <span className="dash-nav-icon">＋</span>
          New post
        </button>
      </nav>
      <div className="dash-sidebar-foot">
        <Link to="/" className="dash-sidebar-link">
          View site
        </Link>
        <button type="button" className="dash-sidebar-link" onClick={logout}>
          Sign out
        </button>
      </div>
    </>
  );

  const tabBar = tabs.map((tab) => (
    <button
      key={tab.id}
      type="button"
      role="tab"
      aria-selected={activeTabId === tab.id}
      className={`dash-tab ${activeTabId === tab.id ? "active" : ""}`}
      onClick={() => focusTab(tab.id)}
    >
      <span className="dash-tab-label">{tab.label}</span>
      {tab.closable && (
        <span
          className="dash-tab-close"
          role="button"
          tabIndex={0}
          aria-label={`Close ${tab.label}`}
          onClick={(e) => closeTab(tab.id, e)}
          onKeyDown={(e) => e.key === "Enter" && closeTab(tab.id, e)}
        >
          ×
        </span>
      )}
    </button>
  ));

  function renderPanel() {
    if (loading) {
      return <p className="dash-loading">Loading your posts…</p>;
    }

    if (activeTab.type === "create") {
      return (
        <div className="dash-panel-inner">
          <header className="dash-panel-head">
            <h1>New post</h1>
            <p>Write your story and choose whether to publish it live.</p>
          </header>
          <BlogForm
            submitLabel="Save post"
            onSubmit={handleCreate}
            onCancel={() => {
              closeTabById("new");
              focusTab("posts");
            }}
            variant="dashboard"
          />
        </div>
      );
    }

    if (activeTab.type === "edit" && activeTab.blog) {
      return (
        <div className="dash-panel-inner">
          <header className="dash-panel-head">
            <h1>Edit post</h1>
            <p>Update "{activeTab.blog.title}"</p>
          </header>
          <BlogForm
            initial={activeTab.blog}
            submitLabel="Save changes"
            onSubmit={handleUpdate}
            onCancel={() => {
              closeTabById(activeTab.id);
              focusTab("posts");
            }}
            variant="dashboard"
          />
        </div>
      );
    }

    return (
      <div className="dash-panel-inner">
        <header className="dash-panel-head dash-panel-head-row">
          <div>
            <h1>All posts</h1>
            <p>{blogs.length} total — {blogs.filter((b) => b.published).length} live</p>
          </div>
          <button type="button" className="dash-btn-primary" onClick={openNewPost}>
            + New post
          </button>
        </header>
        <div className="dash-table-wrap">
          {blogs.length === 0 ? (
            <p className="dash-empty">No posts yet. Open “New post” from the sidebar.</p>
          ) : (
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {blogs.map((b) => {
                  const id = b.id || b._id;
                  const editOpen = tabs.some((t) => t.id === `edit-${id}`);
                  return (
                    <tr key={id} className={editOpen ? "row-highlight" : ""}>
                      <td>{b.title}</td>
                      <td>
                        <span className={`dash-status ${b.published ? "live" : ""}`}>
                          {b.published ? "Live" : "Draft"}
                        </span>
                      </td>
                      <td className="dash-row-actions">
                        {b.published && (
                          <Link to={`/blog/${id}`} target="_blank" rel="noreferrer">
                            Preview
                          </Link>
                        )}
                        <button type="button" onClick={() => openEditPost(b)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className="danger"
                          onClick={() => handleDelete(id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  return (
    <AdminLayout sidebar={sidebar} tabs={tabBar}>
      {renderPanel()}
    </AdminLayout>
  );
}
