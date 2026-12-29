
import { useState } from "react";
import { href, Link, NavLink } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./Navbar.css";

const navLinks = [
    { label: "Home", href: "/" },
    { label: "Menu", href: "/#menu" },
    { label: "Buffet Prices", href: "/#buffet-prices" },
    { label: "Promotion", href: "/#promotions"},
    { label: "Events", href: "/#events" },
    { label: "Catering", href: "/#catering" },
    { label: "Gallery", href: "/#gallery" },
    { label: "Reviews", href: "/#reviews" },
    { label: "Contact", href: "/#contact" },
];

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { user, signOut } = useAuth();

    const closeMenu = () => setMenuOpen(false);

    const handleSignOut = async () => {
        try {
            await signOut();
            closeMenu();
        } catch (error) {
            console.error("Sign out error:", error);
        }
    };

    return (
        <header className="site-header">
            <nav className="navbar">
                <Link to="/" className="navbar-brand" onClick={closeMenu}>
                    <span className="brand-icon">W</span>
                    <span className="brand-name">
                        WHOLE
                        <small>STEAKHOUSE</small>
                    </span>
                </Link>

                <button
                    className={`navbar-toggle ${menuOpen ? "active" : ""}`}
                    type="button"
                    aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    <span />
                    <span />
                    <span />
                </button>

                <div className={`navbar-content ${menuOpen ? "open" : ""}`}>
                    <div className="navbar-links">
                        {navLinks.map((item) => (
                            <a
                                key={item.label}
                                href={item.href}
                                onClick={closeMenu}
                            >
                                {item.label}
                            </a>
                        ))}
                    </div>

                    <div className="navbar-actions">
                        <a
                            href="/#book-table"
                            className="navbar-book-button"
                            onClick={closeMenu}
                        >
                            Book a Table
                        </a>

                        {user ? (
                            <div className="navbar-account">
                                <Link
                                    to="/account"
                                    className="navbar-account-link"
                                    onClick={closeMenu}
                                >
                                    My Account
                                </Link>

                                <button
                                    type="button"
                                    className="navbar-signout"
                                    onClick={handleSignOut}
                                >
                                    Sign Out
                                </button>
                            </div>
                        ) : (
                            <NavLink
                                to="/login"
                                className="navbar-login"
                                onClick={closeMenu}
                            >
                                Login
                            </NavLink>
                        )}
                    </div>
                </div>
            </nav>
        </header>
    );
}
