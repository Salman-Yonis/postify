export function mapBlog(row) {
  if (!row) return null;
  return {
    id: row.id,
    _id: row.id,
    title: row.title,
    excerpt: row.excerpt ?? "",
    content: row.content,
    imageUrl: row.image_url ?? "",
    published: row.published,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapAdmin(row) {
  if (!row) return null;
  return { id: row.id, email: row.email };
}
