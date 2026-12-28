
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
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;

        async function loadProfile(currentUser) {
            if (!currentUser) {
                if (mounted) {
                    setProfile(null);
                }
                return;
            }

            const { data, error } = await supabase
                .from("profiles")
                .select("id, full_name, email, avatar_url, role")
                .eq("id", currentUser.id)
                .maybeSingle();

            if (error) {
                console.error("Profile loading error:", error);
            }

            if (mounted) {
                setProfile(data ?? null);
            }
        }

        async function initializeAuth() {
            const { data, error } = await supabase.auth.getSession();

            if (error) {
                console.error("Session error:", error);
            }

            if (!mounted) return;

            const currentUser = data?.session?.user ?? null;

            setUser(currentUser);
            await loadProfile(currentUser);

            if (mounted) {
                setLoading(false);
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
            } else if (
                event === "SIGNED_IN" ||
                event === "USER_UPDATED"
            ) {
                setTimeout(() => {
                    loadProfile(currentUser);
                }, 0);
            }

            setLoading(false);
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
