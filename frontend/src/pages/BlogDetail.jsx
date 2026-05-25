import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../services/api";

function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function BlogDetail() {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getPublicBlog(id)
      .then(setBlog)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <main className="content content-article">
        <p className="muted">Loading story…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="content content-article">
        <p className="error">{error}</p>
        <Link to="/">Back to home</Link>
      </main>
    );
  }

  if (!blog) return null;

  return (
    <main className="content content-article">
      <article className="article">
        <Link to="/" className="article-back">
          ← All stories
        </Link>
        <header className="article-header">
          <time>{formatDate(blog.createdAt)}</time>
          <h1>{blog.title}</h1>
          {blog.excerpt && <p className="article-deck">{blog.excerpt}</p>}
        </header>
        {blog.imageUrl && (
          <img src={blog.imageUrl} alt="" className="article-cover" />
        )}
        <div className="article-body">{blog.content}</div>
      </article>
    </main>
  );
}
