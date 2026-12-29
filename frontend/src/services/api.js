
import { supabase } from "./supabase";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function getAuthHeaders(customHeaders = {}) {
    const {
        data: { session },
        error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) {
        throw new Error("Unable to retrieve your login session.");
    }

    const headers = { ...customHeaders };

    if (session?.access_token) {
        headers.Authorization = `Bearer ${session.access_token}`;
    }

    return headers;
}

async function handleResponse(response) {
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

export async function apiRequest(endpoint, options = {}) {
    try {
        const headers = await getAuthHeaders({
            "Content-Type": "application/json",
            ...options.headers,
        });

        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers,
        });

        return await handleResponse(response);
    } catch (error) {
        console.error("API request error:", error);
        throw error;
    }
}

export async function apiUpload(endpoint, formData, method = "POST") {
    try {
        const headers = await getAuthHeaders();

        const response = await fetch(`${API_URL}${endpoint}`, {
            method,
            headers,
            body: formData,
        });

        return await handleResponse(response);
    } catch (error) {
        console.error("API upload error:", error);
        throw error;
    }
}
