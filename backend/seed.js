import "dotenv/config";
import bcrypt from "bcryptjs";
import { supabase } from "./lib/supabase.js";

const email = (process.env.ADMIN_EMAIL || "admin@postify.com").toLowerCase();
const password = process.env.ADMIN_PASSWORD || "admin123";

function explainError(err) {
  if (err.code === "42501") {
    console.error("\nRLS blocked the insert. Fix it in two steps:\n");
    console.error("1) Supabase → SQL Editor → run: backend/supabase/fix-rls.sql\n");
    console.error(
      "2) In backend/.env use the service_role key (secret JWT eyJ...),\n" +
        "   NOT the anon/publishable key. Project Settings → API → service_role → Reveal\n"
    );
    return;
  }
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (key.includes("publishable") || key.startsWith("sb_publishable")) {
    console.error(
      "\nYour SUPABASE_SERVICE_ROLE_KEY looks like a publishable/anon key.\n" +
        "Replace it with the service_role secret from Supabase → Settings → API.\n"
    );
  }
  console.error(err);
}

async function seed() {
  const { data: existing, error: lookupError } = await supabase
    .from("admins")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (lookupError) throw lookupError;

  if (!existing) {
    const hashed = await bcrypt.hash(password, 10);
    const { error } = await supabase
      .from("admins")
      .insert({ email, password: hashed });
    if (error) throw error;
    console.log(`Admin created: ${email}`);
  } else {
    console.log(`Admin already exists: ${email}`);
  }

  const { count, error: countError } = await supabase
    .from("blogs")
    .select("*", { count: "exact", head: true });
  if (countError) throw countError;

  if (!count) {
    const { error } = await supabase.from("blogs").insert([
      {
        title: "Welcome to Postify",
        excerpt: "Your first blog platform — share ideas with the world.",
        content:
          "Postify is a full-stack blog app built with React, Node.js, Supabase, and JWT. Use the admin panel to create, edit, and publish posts.",
        image_url:
          "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800",
        published: true,
      },
      {
        title: "Draft: Coming Soon",
        excerpt: "This post is not published yet.",
        content: "Only admins can see drafts in the dashboard.",
        published: false,
      },
    ]);
    if (error) throw error;
    console.log("Sample blogs created");
  }

  console.log("Seed complete");
}

seed().catch((err) => {
  explainError(err);
  process.exit(1);
});
