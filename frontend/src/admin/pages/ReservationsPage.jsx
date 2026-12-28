
import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";
import "./ReservationsPage.css";

export default function ReservationsPage() {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadReservations() {
        try {
            setLoading(true);
            setError("");

            // The admin GET endpoint will be added in the next step.
            const data = await apiRequest("/api/reservations");

            setReservations(data.reservations || []);
        } catch (err) {
            setError(err.message || "Unable to load reservations.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadReservations();
    }, []);

    return (
        <section className="admin-page reservations-page">
            <div className="admin-page-heading">
                <div>
                    <span className="admin-page-eyebrow">
                        WHOLE STEAKHOUSE
                    </span>
                    <h1>Reservations</h1>
                    <p>Manage your restaurant reservations.</p>
                </div>

                <button
                    type="button"
                    className="reservation-refresh-button"
                    onClick={loadReservations}
                    disabled={loading}
                >
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </div>

            {error && (
                <div className="reservation-error">
                    {error}
                </div>
            )}

            <div className="reservation-table-card">
                <div className="reservation-table-heading">
                    <div>
                        <h2>All Reservations</h2>
                        <p>View and manage guest bookings.</p>
                    </div>

                    <span className="reservation-count">
                        {reservations.length} reservations
                    </span>
                </div>

                {loading ? (
                    <div className="reservation-state">
                        Loading reservations...
                    </div>
                ) : error ? (
                    <div className="reservation-state">
                        Could not load reservations.
                    </div>
                ) : reservations.length === 0 ? (
                    <div className="reservation-state">
                        No reservations found.
                    </div>
                ) : (
                    <div className="reservation-table-wrapper">
                        <table className="reservation-table">
                            <thead>
                                <tr>
                                    <th>Guest</th>
                                    <th>Phone</th>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>Guests</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {reservations.map((reservation) => (
                                    <tr key={reservation.id}>
                                        <td>{reservation.guest_name}</td>
                                        <td>{reservation.phone}</td>
                                        <td>{reservation.reservation_date}</td>
                                        <td>
                                            {String(reservation.reservation_time).slice(0, 5)}
                                        </td>
                                        <td>{reservation.guest_count}</td>
                                        <td>
                                            <span className={`reservation-status status-${reservation.status}`}>
                                                {reservation.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}
