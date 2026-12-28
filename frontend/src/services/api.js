
import { supabase } from "./supabase";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function apiRequest(endpoint, options = {}) {
    try {
        // Get the current Supabase session
        const {
            data: { session },
            error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) {
            throw new Error("Unable to retrieve your login session.");
        }

        // Attach the access token when a user is logged in
        const headers = {
            "Content-Type": "application/json",
            ...options.headers,
        };

        if (session?.access_token) {
            headers.Authorization = `Bearer ${session.access_token}`;
        }

        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers,
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Something went wrong."
            );
        }

        return data;
    } catch (error) {
        console.error("API request error:", error);
        throw error;
    }
}
