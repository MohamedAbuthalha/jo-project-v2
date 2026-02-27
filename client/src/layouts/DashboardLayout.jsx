import React from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { ROLES } from "../lib/roles";
import { ThemeToggle } from "../components/ThemeToggle";

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/login");
  };

  const isAdmin = user?.role === ROLES.ADMIN;
  const isEditor = user?.role === ROLES.EDITOR;

  return (
    <div className="dashboard-root">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-top">
          <Link to="/dashboard" className="brand">
            MERN CMS
          </Link>

          <div className="role-badge">
            {user?.role}
          </div>

          <ThemeToggle />
        </div>

        <nav className="nav-section">
          <NavItem to="/dashboard" label="Overview" />

          {(isAdmin || isEditor) && (
            <>
              <NavGroup label="Content">
                <NavItem to="/dashboard/posts" label="Posts" />
                <NavItem to="/dashboard/categories" label="Categories" />
              </NavGroup>
            </>
          )}

          {isAdmin && (
            <NavGroup label="Administration">
              <NavItem to="/dashboard/users" label="Users" />
              <NavItem to="/dashboard/activity" label="Activity" />
            </NavGroup>
          )}

          <NavItem to="/" label="Public Site" />
        </nav>

        <button className="logout-btn" onClick={onLogout}>
          Sign out
        </button>
      </aside>

      {/* Main Area */}
      <div className="main-wrapper">
        <header className="topbar">
          <div>
            <h1 className="page-title">Dashboard</h1>
          </div>

          <div className="user-meta">
            <span>{user?.email}</span>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function NavGroup({ label, children }) {
  return (
    <div className="nav-group">
      <div className="nav-group-label">{label}</div>
      <div className="nav-group-items">{children}</div>
    </div>
  );
}

function NavItem({ to, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        isActive ? "nav-item active" : "nav-item"
      }
    >
      {label}
    </NavLink>
  );
}