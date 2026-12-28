
import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import { supabase } from "../services/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;

        async function loadUserData(currentUser) {
            if (!currentUser) {
                if (mounted) {
                    setProfile(null);
                    setIsAdmin(false);
                }
                return;
            }

            const [profileResult, adminResult] = await Promise.all([
                supabase
                    .from("profiles")
                    .select("id, full_name, email, avatar_url, role")
                    .eq("id", currentUser.id)
                    .maybeSingle(),

                supabase.rpc("is_admin"),
            ]);

            if (profileResult.error) {
                console.error(
                    "Profile loading error:",
                    profileResult.error
                );
            }

            if (adminResult.error) {
                console.error(
                    "Admin verification error:",
                    adminResult.error
                );
            }

            if (mounted) {
                setProfile(profileResult.data ?? null);
                setIsAdmin(adminResult.error ? false : adminResult.data === true);
            }
        }

        async function initializeAuth() {
            try {
                const { data, error } =
                    await supabase.auth.getSession();

                if (error) throw error;
                if (!mounted) return;

                const currentUser = data?.session?.user ?? null;

                setUser(currentUser);
                await loadUserData(currentUser);
            } catch (error) {
                console.error("Authentication initialization error:", error);
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        }

        initializeAuth();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((event, session) => {
            if (!mounted) return;

            const currentUser = session?.user ?? null;

            setUser(currentUser);

            if (event === "SIGNED_OUT") {
                setProfile(null);
                setIsAdmin(false);
                setLoading(false);
                return;
            }

            if (
                event === "SIGNED_IN" ||
                event === "TOKEN_REFRESHED" ||
                event === "USER_UPDATED"
            ) {
                setLoading(true);

                setTimeout(async () => {
                    if (!mounted) return;

                    await loadUserData(currentUser);

                    if (mounted) {
                        setLoading(false);
                    }
                }, 0);
            }
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, []);

    async function signOut() {
        const { error } = await supabase.auth.signOut();

        if (error) {
            throw error;
        }
    }

    const value = {
        user,
        profile,
        isAdmin,
        loading,
        isAuthenticated: Boolean(user),
        signOut,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider."
        );
    }

    return context;
}
