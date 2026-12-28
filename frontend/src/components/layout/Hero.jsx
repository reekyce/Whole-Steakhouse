
import Navbar from "./Navbar";
import "./Hero.css";

export default function Hero() {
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
                            <a
                                href="/#book-table"
                                className="hero-button hero-button-primary"
                            >
                                Book a Table
                                <span aria-hidden="true">↗</span>
                            </a>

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
