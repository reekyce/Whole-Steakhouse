
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../services/api";
import "./ReservationsPage.css";

export default function ReservationsPage() {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [dateFilter, setDateFilter] = useState("");

    async function loadReservations() {
        try {
            setLoading(true);
            setError("");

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

    // Update reservation status
    async function updateReservationStatus(reservation, newStatus) {
        const actionLabels = {
            confirmed: "confirm this reservation",
            seated: "mark this guest as seated",
            completed: "complete this reservation",
            cancelled: "cancel this reservation",
        };

        const actionLabel = actionLabels[newStatus];

        if (
            newStatus === "cancelled" &&
            !window.confirm("Are you sure you want to cancel this reservation?")
        ) {
            return;
        }

        if (
            newStatus === "completed" &&
            !window.confirm("Are you sure you want to complete this reservation?")
        ) {
            return;
        }

        try {
            setUpdatingId(reservation.id);
            setActionError("");

            const data = await apiRequest(
                `/api/reservations/${reservation.id}/status`,
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        status: newStatus,
                    }),
                }
            );

            setReservations((current) =>
                current.map((item) =>
                    item.id === reservation.id
                        ? data.reservation
                        : item
                )
            );
        } catch (err) {
            setActionError(
                err.message || `Unable to ${actionLabel}.`
            );
        } finally {
            setUpdatingId(null);
        }
    }

    const filteredReservations = useMemo(() => {
        return reservations.filter((reservation) => {
            const searchValue = search.trim().toLowerCase();

            const matchesSearch =
                !searchValue ||
                reservation.guest_name?.toLowerCase().includes(searchValue) ||
                reservation.phone?.toLowerCase().includes(searchValue);

            const matchesStatus =
                statusFilter === "all" ||
                reservation.status === statusFilter;

            const matchesDate =
                !dateFilter ||
                reservation.reservation_date === dateFilter;

            return matchesSearch && matchesStatus && matchesDate;
        });
    }, [reservations, search, statusFilter, dateFilter]);

    function clearFilters() {
        setSearch("");
        setStatusFilter("all");
        setDateFilter("");
    }

    function renderActions(reservation) {
        const isUpdating = updatingId === reservation.id;

        return (
            <div className="reservation-actions">
                {reservation.status === "pending" && (
                    <button
                        type="button"
                        className="reservation-action-button action-confirm"
                        disabled={updatingId !== null}
                        onClick={() =>
                            updateReservationStatus(reservation, "confirmed")
                        }
                    >
                        Confirm
                    </button>
                )}

                {reservation.status === "confirmed" && (
                    <button
                        type="button"
                        className="reservation-action-button action-seat"
                        disabled={updatingId !== null}
                        onClick={() =>
                            updateReservationStatus(reservation, "seated")
                        }
                    >
                        Seat Guest
                    </button>
                )}

                {reservation.status === "seated" && (
                    <button
                        type="button"
                        className="reservation-action-button action-complete"
                        disabled={updatingId !== null}
                        onClick={() =>
                            updateReservationStatus(reservation, "completed")
                        }
                    >
                        Complete
                    </button>
                )}

                {(reservation.status === "pending" ||
                    reservation.status === "confirmed") && (
                    <button
                        type="button"
                        className="reservation-action-button action-cancel"
                        disabled={updatingId !== null}
                        onClick={() =>
                            updateReservationStatus(reservation, "cancelled")
                        }
                    >
                        Cancel
                    </button>
                )}

                {isUpdating && (
                    <span className="reservation-updating">
                        Updating...
                    </span>
                )}
            </div>
        );
    }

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
                    disabled={loading || updatingId !== null}
                >
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </div>

            {error && (
                <div className="reservation-error">
                    {error}
                </div>
            )}

            {actionError && (
                <div className="reservation-error">
                    {actionError}
                </div>
            )}

            <div className="reservation-table-card">
                <div className="reservation-table-heading">
                    <div>
                        <h2>All Reservations</h2>
                        <p>View and manage guest bookings.</p>
                    </div>

                    <span className="reservation-count">
                        {filteredReservations.length} of {reservations.length} reservations
                    </span>
                </div>

                <div className="reservation-filters">
                    <input
                        type="search"
                        placeholder="Search guest name or phone..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="reservation-filter-input"
                    />

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="reservation-filter-input"
                    >
                        <option value="all">All statuses</option>
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="seated">Seated</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                    </select>

                    <input
                        type="date"
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                        className="reservation-filter-input"
                    />

                    <button
                        type="button"
                        className="reservation-clear-button"
                        onClick={clearFilters}
                    >
                        Clear filters
                    </button>
                </div>

                {loading ? (
                    <div className="reservation-state">
                        Loading reservations...
                    </div>
                ) : error ? (
                    <div className="reservation-state">
                        Could not load reservations.
                    </div>
                ) : filteredReservations.length === 0 ? (
                    <div className="reservation-state">
                        No matching reservations found.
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
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredReservations.map((reservation) => (
                                    <tr key={reservation.id}>
                                        <td>{reservation.guest_name}</td>
                                        <td>{reservation.phone}</td>
                                        <td>{reservation.reservation_date}</td>
                                        <td>
                                            {String(reservation.reservation_time).slice(0, 5)}
                                        </td>
                                        <td>{reservation.guest_count}</td>
                                        <td>
                                            <span
                                                className={`reservation-status status-${reservation.status}`}
                                            >
                                                {reservation.status}
                                            </span>
                                        </td>
                                        <td>
                                            {renderActions(reservation)}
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
