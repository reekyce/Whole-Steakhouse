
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
                let { data, error: sessionError } =
                    await supabase.auth.getSession();

                if (sessionError) throw sessionError;

                if (!data.session) {
                    const code = new URLSearchParams(
                        window.location.search
                    ).get("code");

                    if (!code) {
                        throw new Error(
                            "Authentication code was not found."
                        );
                    }

                    const {
                        data: exchangeData,
                        error: exchangeError,
                    } = await supabase.auth.exchangeCodeForSession(code);

                    if (exchangeError) throw exchangeError;

                    data = exchangeData;
                }

                if (!data.session?.user) {
                    throw new Error("Unable to retrieve your account.");
                }

                // Check administrator access.
                const { data: adminStatus, error: adminError } =
                    await supabase.rpc("is_admin");

                if (adminError) throw adminError;

                if (!active) return;

                // Admin always goes to the admin dashboard.
                if (adminStatus === true) {
                    navigate("/admin", { replace: true });
                    return;
                }

                // Restore the customer's requested destination.
                const params = new URLSearchParams(
                    window.location.search
                );

                const requestedNext = params.get("next") || "/";

                const nextPath =
                    requestedNext.startsWith("/") &&
                    !requestedNext.startsWith("//") &&
                    !requestedNext.startsWith("/\\")
                        ? requestedNext
                        : "/";

                // Full navigation ensures the hash section is loaded.
                window.location.replace(nextPath);

            } catch (err) {
                console.error("Authentication callback error:", err);

                if (active) {
                    setError(
                        err.message ||
                        "Google sign-in could not be completed."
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
                        Checking your account...
                    </p>
                )}
            </div>
        </main>
    );
}
