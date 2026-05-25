import { useState } from "react";

const empty = {
  title: "",
  excerpt: "",
  content: "",
  imageUrl: "",
  published: false,
};

export default function BlogForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel,
  variant,
}) {
  const [form, setForm] = useState(initial || empty);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      className={variant === "dashboard" ? "blog-form dash-form" : "blog-form"}
      onSubmit={handleSubmit}
    >
      {error && <p className="error">{error}</p>}
      <label>
        Title
        <input
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          required
        />
      </label>
      <label>
        Excerpt
        <input
          value={form.excerpt}
          onChange={(e) => update("excerpt", e.target.value)}
        />
      </label>
      <label>
        Image URL
        <input
          value={form.imageUrl}
          onChange={(e) => update("imageUrl", e.target.value)}
          placeholder="https://..."
        />
      </label>
      <label>
        Content
        <textarea
          value={form.content}
          onChange={(e) => update("content", e.target.value)}
          rows={8}
          required
        />
      </label>
      <label className="checkbox">
        <input
          type="checkbox"
          checked={form.published}
          onChange={(e) => update("published", e.target.checked)}
        />
        Show this on the home page
      </label>
      <div className="form-actions">
        <button
          type="submit"
          className={variant === "dashboard" ? "dash-btn-primary" : "btn-primary"}
          disabled={loading}
        >
          {loading ? "Saving…" : submitLabel || "Save"}
        </button>
        {onCancel && (
          <button
            type="button"
            className={variant === "dashboard" ? "dash-btn-ghost" : "btn-ghost"}
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
