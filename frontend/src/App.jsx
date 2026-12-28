
import { Link, Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "./contexts/AuthContext";
import Login from "./pages/auth/Login";
import AuthCallback from "./pages/auth/AuthCallback";
import ProtectedRoute from "./routes/ProtectedRoute";
import MainLayout from "./components/layout/MainLayout";

function Home() {
    const { user } = useAuth();

    return (
        <MainLayout>
            <section className="layout-placeholder">
                <span className="section-eyebrow">WELCOME TO WHOLE STEAKHOUSE</span>
                <h1>Good Food. Great Moments.</h1>
                <p>
                    Your new steakhouse experience starts here.
                    Our website is getting ready.
                </p>

                {user ? (
                    <Link to="/account" className="layout-button">
                        My Account
                    </Link>
                ) : (
                    <Link to="/login" className="layout-button">
                        Sign In
                    </Link>
                )}
            </section>
        </MainLayout>
    );
}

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

            <Route
                path="/auth/callback"
                element={<AuthCallback />}
            />

            <Route element={<ProtectedRoute />}>
                <Route path="/account" element={<Account />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
