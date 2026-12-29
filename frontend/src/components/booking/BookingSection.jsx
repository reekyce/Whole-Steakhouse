
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../services/supabase";
import "./BookingSection.css";

function getLocalDate() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export default function BookingSection() {
    const { user, profile } = useAuth();

    const [form, setForm] = useState({
        guest_name: profile?.full_name || "",
        phone: "",
        reservation_date: "",
        reservation_time: "",
        guest_count: 2,
        special_requests: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess(false);

        if (!user) {
            return;
        }

        if (!form.guest_name.trim() || !form.phone.trim()) {
            setError("Please enter your name and phone number.");
            return;
        }

        if (form.reservation_date < getLocalDate()) {
            setError("Please select a valid booking date.");
            return;
        }

        try {
            setLoading(true);

            const { error: bookingError } = await supabase
                .from("reservations")
                .insert({
                    customer_id: user.id,
                    guest_name: form.guest_name.trim(),
                    phone: form.phone.trim(),
                    email: user.email || null,
                    reservation_date: form.reservation_date,
                    reservation_time: form.reservation_time,
                    guest_count: Number(form.guest_count),
                    special_requests: form.special_requests.trim() || null,
                    status: "pending",
                });

            if (bookingError) {
                throw bookingError;
            }

            setSuccess(true);

            setForm({
                guest_name: profile?.full_name || "",
                phone: "",
                reservation_date: "",
                reservation_time: "",
                guest_count: 2,
                special_requests: "",
            });
        } catch (err) {
            console.error("Booking submission error:", err);
            setError(err.message || "Unable to submit your booking.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="booking-section" id="book-table">
            <div className="booking-container">

                <div className="booking-heading">
                    <span className="section-eyebrow">
                        RESERVE YOUR EXPERIENCE
                    </span>

                    <h2>Book a Table</h2>

                    <p>
                        Planning a meal with family or friends?
                        Reserve your table with us.
                    </p>
                </div>

                {!user ? (
                    <div className="booking-login-message">
                        <h3>Sign in to make a reservation</h3>

                        <p>
                            Please sign in with Google before
                            booking your table.
                        </p>

                        <Link
                            to="/login?next=%2F%23book-table"
                            className="booking-submit-button"
                        >
                            Sign in to Continue
                        </Link>
                    </div>
                ) : (
                    <form
                        className="booking-form"
                        onSubmit={handleSubmit}
                    >
                        {error && (
                            <div className="booking-alert booking-error">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="booking-alert booking-success">
                                Your reservation has been submitted!
                                Please wait for confirmation.
                            </div>
                        )}

                        <div className="booking-form-grid">

                            <div className="booking-field">
                                <label htmlFor="guest_name">
                                    Full Name
                                </label>

                                <input
                                    id="guest_name"
                                    type="text"
                                    name="guest_name"
                                    value={form.guest_name}
                                    onChange={handleChange}
                                    placeholder="Enter your name"
                                    required
                                    maxLength={100}
                                />
                            </div>

                            <div className="booking-field">
                                <label htmlFor="phone">
                                    Phone Number
                                </label>

                                <input
                                    id="phone"
                                    type="tel"
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                    placeholder="Enter your phone number"
                                    required
                                    maxLength={30}
                                />
                            </div>

                            <div className="booking-field">
                                <label htmlFor="reservation_date">
                                    Booking Date
                                </label>

                                <input
                                    id="reservation_date"
                                    type="date"
                                    name="reservation_date"
                                    value={form.reservation_date}
                                    onChange={handleChange}
                                    min={getLocalDate()}
                                    required
                                />
                            </div>

                            <div className="booking-field">
                                <label htmlFor="reservation_time">
                                    Booking Time
                                </label>

                                <input
                                    id="reservation_time"
                                    type="time"
                                    name="reservation_time"
                                    value={form.reservation_time}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="booking-field">
                                <label htmlFor="guest_count">
                                    Number of Guests
                                </label>

                                <input
                                    id="guest_count"
                                    type="number"
                                    name="guest_count"
                                    value={form.guest_count}
                                    onChange={handleChange}
                                    min="1"
                                    max="100"
                                    required
                                />
                            </div>

                            <div className="booking-field booking-field-full">
                                <label htmlFor="special_requests">
                                    Special Requests (Optional)
                                </label>

                                <textarea
                                    id="special_requests"
                                    name="special_requests"
                                    value={form.special_requests}
                                    onChange={handleChange}
                                    placeholder="Any special requests?"
                                    rows="4"
                                    maxLength={1000}
                                />
                            </div>

                        </div>

                        <button
                            type="submit"
                            className="booking-submit-button"
                            disabled={loading}
                        >
                            {loading
                                ? "Submitting..."
                                : "Submit Reservation"}
                        </button>

                    </form>
                )}

            </div>
        </section>
    );
}
