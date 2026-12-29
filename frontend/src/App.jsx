
import { Link, Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "./contexts/AuthContext";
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

    return (
        <MainLayout>
            <section className="account-page">
                <div className="account-card">
                    <span className="section-eyebrow">YOUR PROFILE</span>
                    <h1>My Account</h1>

                    <div className="account-detail">
                        <span>Email</span>
                        <strong>{user.email}</strong>
                    </div>

                    <div className="account-detail">
                        <span>Name</span>
                        <strong>{profile?.full_name || "Not available"}</strong>
                    </div>

                    <div className="account-detail">
                        <span>Role</span>
                        <strong>{profile?.role || "Customer"}</strong>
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
