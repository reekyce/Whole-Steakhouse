
import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
    return (
        <footer className="site-footer">
            <div className="footer-main">
                <div className="footer-brand">
                    <Link to="/" className="footer-logo">
                        <span className="footer-logo-icon">W</span>
                        <span>
                            WHOLE
                            <small>STEAKHOUSE</small>
                        </span>
                    </Link>

                    <p>
                        A place to enjoy great food, quality ingredients,
                        and memorable moments with family and friends.
                    </p>
                </div>

                <div className="footer-column">
                    <h3>Explore</h3>
                    <a href="/#menu">Our Menu</a>
                    <a href="/#buffet-prices">Buffet Prices</a>
                    <a href="/#events">Events & Promotions</a>
                    <a href="/#gallery">Gallery</a>
                </div>

                <div className="footer-column">
                    <h3>Services</h3>
                    <a href="/#book-table">Book a Table</a>
                    <a href="/#catering">Catering</a>
                    <a href="/#reviews">Customer Reviews</a>
                    <a href="/#contact">Contact Us</a>
                </div>

                <div className="footer-column footer-contact">
                    <h3>Contact</h3>
                    <p>Phone: [Restaurant phone]</p>
                    <p>Email: [Restaurant email]</p>
                    <p>Location: Phnom Penh, Cambodia</p>
                    <p>Opening hours: [Business hours]</p>
                </div>
            </div>

            <div className="footer-bottom">
                <p>
                    © {new Date().getFullYear()} Whole Steakhouse.
                    All rights reserved.
                </p>

                <Link to="/login">Customer Login</Link>
            </div>
        </footer>
    );
}
