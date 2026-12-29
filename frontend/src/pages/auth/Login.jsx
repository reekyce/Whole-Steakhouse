
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "../../services/supabase";
import "./Login.css";

export default function Login() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const location = useLocation();

    const params = new URLSearchParams(location.search);
    const requestedNext = params.get("next") || "/";

    // Allow only internal application paths.
    const nextPath =
        requestedNext.startsWith("/") &&
        !requestedNext.startsWith("//") &&
        !requestedNext.startsWith("/\\")
            ? requestedNext
            : "/";

    const handleGoogleLogin = async () => {
        try {
            setLoading(true);
            setError("");

            const callbackUrl = new URL(
                "/auth/callback",
                window.location.origin
            );

            callbackUrl.searchParams.set("next", nextPath);

            const { error } = await supabase.auth.signInWithOAuth({
                provider: "google",
                options: {
                    redirectTo: callbackUrl.toString(),
                    queryParams: {
                        access_type: "offline",
                        prompt: "select_account",
                    },
                },
            });

            if (error) {
                throw error;
            }
        } catch (err) {
            console.error("Google login error:", err);
            setError(err.message || "Unable to sign in with Google.");
            setLoading(false);
        }
    };

    return (
        <main className="login-page">
            <div className="login-card">
                <div className="login-brand">
                    <span className="login-brand-icon">W</span>
                    <h1>Whole Steakhouse</h1>
                    <p>Good food. Great moments.</p>
                </div>

                <div className="login-content">
                    <h2>Welcome back</h2>
                    <p>Sign in to continue to your account.</p>

                    {error && (
                        <div className="login-error" role="alert">
                            {error}
                        </div>
                    )}

                    <button
                        type="button"
                        className="google-login-button"
                        onClick={handleGoogleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            "Connecting..."
                        ) : (
                            <>
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 48 48"
                                    aria-hidden="true"
                                >
                                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.02 13.22l7.98 6.19C11.89 13.72 17.46 9.5 24 9.5Z"/>
                                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.98 6.19c4.65-4.3 6.79-10.62 6.79-17.84Z"/>
                                    <path fill="#FBBC05" d="M10 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19Z"/>
                                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.98-6.19c-2.22 1.49-5.06 2.38-7.93 2.38-6.54 0-12.11-4.22-14-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/>
                                </svg>
                                Continue with Google
                            </>
                        )}
                    </button>
                </div>

                <div className="login-footer">
                    By continuing, you agree to our Terms and Privacy Policy.
                </div>
            </div>
        </main>
    );
}
