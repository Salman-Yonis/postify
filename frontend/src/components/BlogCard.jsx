import { Link } from "react-router-dom";

function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function BlogCard({ blog, featured = false }) {
  const id = blog.id || blog._id;
  const preview =
    blog.excerpt || (blog.content ? blog.content.slice(0, featured ? 200 : 120) + "…" : "");
  const TitleTag = featured ? "h2" : "h3";

  return (
    <article className={`post-card ${featured ? "post-card--featured" : ""}`}>
      <Link to={`/blog/${id}`} className="post-card-image">
        {blog.imageUrl ? (
          <img src={blog.imageUrl} alt="" loading="lazy" />
        ) : (
          <div className="post-card-image-fallback" aria-hidden />
        )}
      </Link>
      <div className="post-card-body">
        <div className="post-card-meta">
          {featured && <span className="post-card-badge">Featured</span>}
          <time dateTime={blog.createdAt}>{formatDate(blog.createdAt)}</time>
        </div>
        <TitleTag className="post-card-title">
          <Link to={`/blog/${id}`}>{blog.title}</Link>
        </TitleTag>
        <p className="post-card-excerpt">{preview}</p>
        <Link to={`/blog/${id}`} className="post-card-cta">
          Read article
          <span aria-hidden>→</span>
        </Link>
      </div>
    </article>
  );
}
