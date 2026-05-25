import { Router } from "express";
import { supabase } from "../lib/supabase.js";
import { mapBlog } from "../lib/mappers.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.get("/public", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("blogs")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false });

    if (error) throw error;
    res.json(data.map(mapBlog));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/public/:id", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("blogs")
      .select("*")
      .eq("id", req.params.id)
      .eq("published", true)
      .maybeSingle();

    if (error) throw error;
    if (!data) return res.status(404).json({ message: "Blog not found" });
    res.json(mapBlog(data));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("blogs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    res.json(data.map(mapBlog));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("blogs")
      .select("*")
      .eq("id", req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return res.status(404).json({ message: "Blog not found" });
    res.json(mapBlog(data));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, excerpt, content, imageUrl, published } = req.body;
    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ message: "Title and content required" });
    }

    const { data, error } = await supabase
      .from("blogs")
      .insert({
        title: title.trim(),
        excerpt: excerpt?.trim() || "",
        content: content.trim(),
        image_url: imageUrl?.trim() || "",
        published: Boolean(published),
      })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(mapBlog(data));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { title, excerpt, content, imageUrl, published } = req.body;
    const updates = {};

    if (title !== undefined) updates.title = title.trim();
    if (excerpt !== undefined) updates.excerpt = excerpt.trim();
    if (content !== undefined) updates.content = content.trim();
    if (imageUrl !== undefined) updates.image_url = imageUrl.trim();
    if (published !== undefined) updates.published = Boolean(published);

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No fields to update" });
    }

    const { data, error } = await supabase
      .from("blogs")
      .update(updates)
      .eq("id", req.params.id)
      .select()
      .maybeSingle();

    if (error) throw error;
    if (!data) return res.status(404).json({ message: "Blog not found" });
    res.json(mapBlog(data));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("blogs")
      .delete()
      .eq("id", req.params.id)
      .select()
      .maybeSingle();

    if (error) throw error;
    if (!data) return res.status(404).json({ message: "Blog not found" });
    res.json({ message: "Blog deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
