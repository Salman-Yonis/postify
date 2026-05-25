import { Router } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { supabase } from "../lib/supabase.js";
import { mapAdmin } from "../lib/mappers.js";

const router = Router();

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const { data: admin, error } = await supabase
      .from("admins")
      .select("id, email, password")
      .eq("email", email.toLowerCase())
      .maybeSingle();

    if (error) throw error;
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: admin.id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ token, admin: mapAdmin(admin) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/me", async (req, res) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  try {
    const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    const { data: admin, error } = await supabase
      .from("admins")
      .select("id, email")
      .eq("id", decoded.id)
      .maybeSingle();

    if (error) throw error;
    if (!admin) return res.status(401).json({ message: "Admin not found" });
    res.json({ admin: mapAdmin(admin) });
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
});

export default router;
