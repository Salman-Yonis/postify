import { useEffect, useState } from "react";
import { api } from "../services/api";
import BlogCard from "../components/BlogCard";

export default function Home() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getPublicBlogs()
      .then(setBlogs)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const featured = blogs[0];
  const rest = blogs.slice(1);

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <h1>Stories from Postify</h1>
          <p className="hero-lead">
            Fresh posts on tech, life, and everything in between — pick one and
            start reading.
          </p>
        </div>
      </section>

      <main className="content">
        {loading && (
          <div className="posts-loading" aria-busy="true">
            <div className="skeleton-post skeleton-post--lg" />
            <div className="skeleton-post" />
            <div className="skeleton-post" />
          </div>
        )}

        {error && (
          <p className="error-banner">
            We couldn’t load posts right now. Make sure the server is running.
          </p>
        )}

        {!loading && !error && blogs.length === 0 && (
          <div className="empty-state">
            <h2>Nothing here yet</h2>
            <p>When the first story is published, it’ll show up on this page.</p>
          </div>
        )}

        {!loading && !error && featured && (
          <>
            <BlogCard blog={featured} featured />
            {rest.length > 0 && (
              <section className="posts-section">
                <h2 className="posts-section-title">More stories</h2>
                <div className="posts-grid">
                  {rest.map((b) => (
                    <BlogCard key={b.id || b._id} blog={b} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </>
  );
}
