
import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";

import "./styles/global.css";

import { useAuth } from "./contexts/AuthContext";
import { supabase } from "./services/supabase";

import Login from "./pages/auth/Login";
import AuthCallback from "./pages/auth/AuthCallback";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";
import MainLayout from "./components/layout/MainLayout";
import Home from "./pages/public/Home";

import AdminLayout from "./admin/layout/AdminLayout";
import AdminPage from "./admin/pages/AdminPage";
import ReservationsPage from "./admin/pages/ReservationsPage";
import CategoriesPage from "./admin/pages/CategoriesPage";
import MenuPage from "./admin/pages/MenuPage";


function Account() {
    const { user, profile } = useAuth();

    const [myReview, setMyReview] = useState(null);

    useEffect(() => {
        let isMounted = true;

        async function loadMyReview() {
            if (!user?.id) {
                setMyReview(null);
                return;
            }

            const { data, error } = await supabase
                .from("menu_reviews")
                .select("id, rating, comment, created_at")
                .eq("user_id", user.id)
                .is("menu_item_id", null)
                .maybeSingle();

            if (error) {
                console.error("Failed to load customer review:", error);
                return;
            }

            if (isMounted) {
                setMyReview(data);
            }
        }

        loadMyReview();

        return () => {
            isMounted = false;
        };
    }, [user?.id]);

    return (
        <MainLayout>
            <section className="account-page">
                <div className="account-card">

                    <div className="account-header">
                        <span className="section-eyebrow">
                            YOUR PROFILE
                        </span>

                        <h1>My Profile</h1>

                        <p>
                            View your personal account information.
                        </p>
                    </div>

                    {/* Customer Profile */}
                    <div className="account-profile">
                        {profile?.avatar_url ? (
                            <img
                                src={profile.avatar_url}
                                alt="Profile"
                                className="account-avatar"
                            />
                        ) : (
                            <div className="account-avatar-fallback">
                                {profile?.full_name?.charAt(0) || "U"}
                            </div>
                        )}

                        <div>
                            <h2>
                                {profile?.full_name || "Customer"}
                            </h2>

                            <span>
                                {profile?.role || "Customer"}
                            </span>
                        </div>
                    </div>

                    {/* Account Information */}
                    <div className="account-form">

                        <div className="account-form-group">
                            <label>Full Name</label>

                            <input
                                type="text"
                                value={profile?.full_name || ""}
                                readOnly
                            />
                        </div>

                        <div className="account-form-group">
                            <label>Email Address</label>

                            <input
                                type="email"
                                value={user?.email || ""}
                                readOnly
                            />
                        </div>

                        {/* Show only if customer has reviewed */}
                        {myReview && (
                            <div className="account-form-group account-review-group">
                                <label>My Review</label>

                                <div className="account-review-card">

                                    <div className="account-review-rating">
                                        <span>
                                            {"★".repeat(myReview.rating)}
                                            {"☆".repeat(5 - myReview.rating)}
                                        </span>

                                        <small>
                                            {myReview.rating}/5
                                        </small>
                                    </div>

                                    <p>{myReview.comment}</p>

                                    <small className="account-review-date">
                                        Reviewed on{" "}
                                        {new Date(
                                            myReview.created_at
                                        ).toLocaleDateString()}
                                    </small>

                                </div>
                            </div>
                        )}

                    </div>

                    <Link to="/" className="layout-button">
                        Back to Home
                    </Link>

                </div>
            </section>
        </MainLayout>
    );
}


export default function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/login" element={<Login />} />
            <Route path="/auth/callback" element={<AuthCallback />} />

            <Route element={<ProtectedRoute />}>
                <Route path="/account" element={<Account />} />
            </Route>

            <Route element={<AdminRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                    <Route
                        index
                        element={
                            <AdminPage
                                title="Overview"
                                description="Your restaurant at a glance."
                            />
                        }
                    />

                    <Route
                        path="reservations"
                        element={<ReservationsPage />}
                    />

                    <Route
                        path="menu"
                        element={<MenuPage />}
                    />

                    <Route
                        path="categories"
                        element={<CategoriesPage />}
                    />

                    <Route
                        path="posts"
                        element={
                            <AdminPage
                                title="Website Posts"
                                description="Manage promotions, news and website content."
                            />
                        }
                    />

                    <Route
                        path="settings"
                        element={
                            <AdminPage
                                title="Settings"
                                description="Manage your restaurant information and preferences."
                            />
                        }
                    />
                </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
