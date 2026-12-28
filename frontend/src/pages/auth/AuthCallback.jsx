
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../services/supabase";

export default function AuthCallback() {
    const navigate = useNavigate();
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const handleCallback = async () => {
            try {
                const { data, error: sessionError } =
                    await supabase.auth.getSession();

                if (sessionError) {
                    throw sessionError;
                }

                if (data.session?.user) {
                    navigate("/", { replace: true });
                    return;
                }

                const code = new URLSearchParams(
                    window.location.search
                ).get("code");

                if (!code) {
                    throw new Error("Authentication code was not found.");
                }

                const { error: exchangeError } =
                    await supabase.auth.exchangeCodeForSession(code);

                if (exchangeError) {
                    throw exchangeError;
                }

                if (exchangeError) {
                    throw exchangeError;
                }

                if (active) {
                    navigate("/", { replace: true });
                }
            } catch (err) {
                console.error("Authentication callback error:", err);

                if (active) {
                    setError(
                        err.message || "Google sign-in could not be completed."
                    );
                }
            }
        };

        handleCallback();

        return () => {
            active = false;
        };
    }, [navigate]);

    return (
        <main className="login-page">
            <div className="login-card">
                <div className="login-brand">
                    <span className="login-brand-icon">W</span>
                    <h1>Whole Steakhouse</h1>
                </div>

                {error ? (
                    <div className="login-error" role="alert">
                        {error}
                    </div>
                ) : (
                    <p style={{ textAlign: "center" }}>
                        Completing your Google sign-in...
                    </p>
                )}
            </div>
        </main>
    );
}
