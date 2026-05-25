import { Link, Outlet, useLocation } from "react-router-dom";

export default function Layout() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <div className="site">
      <header className="site-header">
        <div className="site-header-inner">
          <Link to="/" className="site-logo">
            Postify
          </Link>
          <nav className="site-nav">
            <Link to="/" className={pathname === "/" ? "active" : ""}>
              Stories
            </Link>
            <Link
              to="/admin"
              className={`site-nav-cta ${isAdmin ? "active" : ""}`}
            >
              Sign in
            </Link>
          </nav>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
