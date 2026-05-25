import "dotenv/config";
import express from "express";
import cors from "cors";
import "./lib/supabase.js";
import authRoutes from "./routes/auth.js";
import blogRoutes from "./routes/blogs.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get("/api/health", (_, res) => res.json({ status: "ok", database: "supabase" }));
app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes);

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is required in .env");
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT} (Supabase)`);
});
