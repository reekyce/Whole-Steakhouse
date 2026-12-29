
import { useEffect, useState } from "react";
import { supabase } from "../../services/supabase";
import { useAuth } from "../../contexts/AuthContext";
import "./ReviewsSection.css";

export default function ReviewsSection() {
    const { user } = useAuth();

    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [displayEmail, setDisplayEmail] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadReviews();
    }, []);

    async function loadReviews() {
        setLoading(true);

        try {
            const { data, error } = await supabase
                .from("menu_reviews")
                .select(`
                    id,
                    user_id,
                    rating,
                    comment,
                    created_at,
                    reviewer_name,
                    reviewer_avatar_url,
                    public_email
                `)
                .is("menu_item_id", null)
                .eq("is_published", true)
                .order("created_at", { ascending: false });

            if (error) throw error;

            setReviews(data || []);
        } catch (error) {
            console.error("Load reviews error:", error);
            setMessage("Unable to load customer reviews.");
        } finally {
            setLoading(false);
        }
    }

    function handleWriteReview() {
        if (!user) {
            const confirmed = window.confirm(
                "Please sign in with Google to write a review. Continue?"
            );

            if (confirmed) {
                window.location.href = "/login";
            }

            return;
        }

        setMessage("");
        setShowForm(true);
    }

    async function handleSubmitReview(event) {
        event.preventDefault();

        if (!user) return;

        setSubmitting(true);
        setMessage("");

        try {
            const { error } = await supabase
                .from("menu_reviews")
                .insert({
                    user_id: user.id,
                    menu_item_id: null,
                    rating,
                    comment: comment.trim(),
                    display_email: displayEmail,
                });

            if (error) {
                if (error.code === "23505") {
                    throw new Error(
                        "You have already submitted a restaurant review."
                    );
                }

                throw error;
            }

            setComment("");
            setRating(5);
            setDisplayEmail(false);
            setShowForm(false);
            setMessage("Thank you! Your review has been submitted.");

            await loadReviews();
        } catch (error) {
            setMessage(error.message || "Unable to submit your review.");
        } finally {
            setSubmitting(false);
        }
    }

    const averageRating = reviews.length
        ? (
            reviews.reduce((total, review) => total + review.rating, 0) /
            reviews.length
        ).toFixed(1)
        : "0.0";

    return (
        <section className="reviews-section" id="reviews">
            <div className="reviews-container">
                <div className="reviews-heading">
                    <span className="section-eyebrow">
                        CUSTOMER FEEDBACK
                    </span>

                    <h2>What Our Customers Say</h2>

                    <p>
                        Discover what our customers think about
                        their experience at Whole Steakhouse.
                    </p>
                </div>

                <div className="reviews-summary">
                    <div className="reviews-average">
                        <strong>{averageRating}</strong>

                        <span className="reviews-stars">
                            {"★".repeat(
                                Math.round(Number(averageRating))
                            )}
                            {"☆".repeat(
                                5 - Math.round(Number(averageRating))
                            )}
                        </span>

                        <small>Overall Restaurant Rating</small>
                    </div>

                    <div className="reviews-total">
                        <strong>{reviews.length}</strong>

                        <small>
                            {reviews.length === 1
                                ? "Customer Review"
                                : "Customer Reviews"}
                        </small>
                    </div>
                </div>

                <div className="reviews-toolbar">
                    <h3>All Customer Reviews</h3>

                    <button
                        type="button"
                        className="reviews-write-button"
                        onClick={handleWriteReview}
                    >
                        Write a Review
                    </button>
                </div>

                {message && (
                    <p className="reviews-message" role="status">
                        {message}
                    </p>
                )}

                {showForm && (
                    <form
                        className="review-form"
                        onSubmit={handleSubmitReview}
                    >
                        <h3>Share Your Restaurant Experience</h3>

                        <label>Your Rating</label>

                        <div className="review-rating-input">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    className={
                                        star <= rating ? "active" : ""
                                    }
                                    onClick={() => setRating(star)}
                                    aria-label={`${star} star rating`}
                                >
                                    ★
                                </button>
                            ))}
                        </div>

                        <label htmlFor="reviewComment">
                            Your Review
                        </label>

                        <textarea
                            id="reviewComment"
                            value={comment}
                            onChange={(event) =>
                                setComment(event.target.value)
                            }
                            placeholder="Tell us about your food, service, atmosphere, and overall experience..."
                            minLength={5}
                            maxLength={1000}
                            required
                        />

                        <label className="review-email-consent">
                            <input
                                type="checkbox"
                                checked={displayEmail}
                                onChange={(event) =>
                                    setDisplayEmail(event.target.checked)
                                }
                            />

                            <span>
                                I agree to display my Gmail address
                                publicly with this review.
                            </span>
                        </label>

                        <p className="review-privacy-note">
                            Your Google profile name and picture will
                            appear with your review. Your Gmail address
                            stays private unless you check this box.
                        </p>

                        <div className="review-form-actions">
                            <button
                                type="button"
                                className="review-cancel-button"
                                onClick={() => setShowForm(false)}
                                disabled={submitting}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="reviews-write-button"
                                disabled={submitting}
                            >
                                {submitting
                                    ? "Submitting..."
                                    : "Submit Review"}
                            </button>
                        </div>
                    </form>
                )}

                <div className="reviews-list">
                    {loading ? (
                        <p className="reviews-empty">
                            Loading customer reviews...
                        </p>
                    ) : reviews.length === 0 ? (
                        <p className="reviews-empty">
                            No customer reviews yet. Be the first
                            to share your experience!
                        </p>
                    ) : (
                        reviews.map((review) => (
                            <article
                                className="review-card"
                                key={review.id}
                            >
                                <div className="review-card-header">
                                    <div className="review-customer">
                                        {review.reviewer_avatar_url ? (
                                            <img
                                                src={review.reviewer_avatar_url}
                                                alt=""
                                                className="review-avatar"
                                                referrerPolicy="no-referrer"
                                            />
                                        ) : (
                                            <div className="review-avatar review-avatar-fallback">
                                                {(review.reviewer_name || "C")
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </div>
                                        )}

                                        <div className="review-customer-info">
                                            <h3>
                                                {review.reviewer_name || "Customer"}
                                            </h3>

                                            {review.public_email && (
                                                <a
                                                    className="review-email"
                                                    href={`mailto:${review.public_email}`}
                                                >
                                                    {review.public_email}
                                                </a>
                                            )}

                                            <span className="review-date">
                                                {new Date(
                                                    review.created_at
                                                ).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>

                                    <span className="review-card-stars">
                                        {"★".repeat(review.rating)}
                                        {"☆".repeat(5 - review.rating)}
                                    </span>
                                </div>

                                <p>{review.comment}</p>
                            </article>
                        ))
                    )}
                </div>
            </div>
        </section>
    );
}
