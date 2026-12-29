
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import Navbar from "./Navbar";
import "./Hero.css";

export default function Hero() {
    const { user } = useAuth();

    const bookingLink = user
        ? "/#book-table"
        : "/login?next=%2F%23book-table";

    return (
        <section className="hero" id="home">
            <Navbar />

            <div className="hero-container">
                <div className="hero-grid">
                    <div className="hero-content">
                        <span className="hero-eyebrow">
                            <span className="hero-eyebrow-line" />
                            Buffet &amp; Home Catering
                        </span>

                        <h1>
                            Great meat,
                            <br />
                            grilled over
                            <br />
                            <span>real fire.</span>
                        </h1>

                        <p className="hero-description">
                            Enjoy our buffet of meats, hot food,
                            fresh fruit and desserts, or let us cater
                            your party at home.
                        </p>

                        <div className="hero-actions">
                            <Link
                                to={bookingLink}
                                className="hero-button hero-button-primary"
                            >
                                Book a Table
                                <span aria-hidden="true">↗</span>
                            </Link>

                            <a
                                href="/#menu"
                                className="hero-button hero-button-outline"
                            >
                                Explore Menu
                                <span aria-hidden="true">↓</span>
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            <div className="hero-bottom">
                <span>FRESH INGREDIENTS</span>
                <span className="hero-bottom-line" />
                <span>REAL FIRE. REAL FLAVOR.</span>
            </div>
        </section>
    );
}
