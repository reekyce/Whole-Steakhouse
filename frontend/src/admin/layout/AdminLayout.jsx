
import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./AdminLayout.css";

const navigation = [
    { label: "Overview", path: "/admin", icon: "▦", end: true },
    { label: "Reservations", path: "/admin/reservations", icon: "▤" },
        { label: "Categories", path: "/admin/categories", icon: "#" },
    { label: "Menu", path: "/admin/menu", icon: "♨" },
    { label: "Website Posts", path: "/admin/posts", icon: "▧" },
    { label: "Settings", path: "/admin/settings", icon: "⚙" },
];

export default function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { user } = useAuth();

    function closeSidebar() {
        setSidebarOpen(false);
    }

    return (
        <div className="admin-shell">
            {sidebarOpen && (
                <button
                    className="admin-sidebar-overlay"
                    aria-label="Close navigation menu"
                    onClick={closeSidebar}
                />
            )}

            <aside
                className={`admin-sidebar ${
                    sidebarOpen ? "admin-sidebar-open" : ""
                }`}
            >
                <div className="admin-brand">
                    <div className="admin-brand-mark">WS</div>

                    <div className="admin-brand-text">
                        <strong>Whole Steakhouse</strong>
                        <span>ADMINISTRATION</span>
                    </div>

                    <button
                        className="admin-mobile-close"
                        onClick={closeSidebar}
                        aria-label="Close sidebar"
                    >
                        ×
                    </button>
                </div>

                <div className="admin-sidebar-label">
                    MANAGEMENT
                </div>

                <nav className="admin-navigation" aria-label="Admin navigation">
                    {navigation.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.end}
                            onClick={closeSidebar}
                            className={({ isActive }) =>
                                `admin-nav-link ${
                                    isActive ? "active" : ""
                                }`
                            }
                        >
                            <span className="admin-nav-icon" aria-hidden="true">
                                {item.icon}
                            </span>
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="admin-sidebar-footer">
                    <div className="admin-sidebar-footer-mark">WS</div>
                    <div>
                        <strong>Whole Steakhouse</strong>
                        <span>Management Portal</span>
                    </div>
                </div>
            </aside>

            <div className="admin-main">
                <header className="admin-topbar">
                    <div className="admin-topbar-left">
                        <button
                            className="admin-menu-button"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open navigation menu"
                            aria-expanded={sidebarOpen}
                        >
                            <span />
                            <span />
                            <span />
                        </button>

                        <div className="admin-breadcrumb">
                            <span>Whole Steakhouse</span>
                            <span className="admin-breadcrumb-divider">/</span>
                            <strong>Admin Dashboard</strong>
                        </div>
                    </div>

                    <div className="admin-topbar-user">
                        <div className="admin-user-avatar">
                            {(user?.email?.[0] || "A").toUpperCase()}
                        </div>

                        <div className="admin-user-details">
                            <strong>Administrator</strong>
                            <span>{user?.email || "Admin account"}</span>
                        </div>
                    </div>
                </header>

                <main className="admin-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
