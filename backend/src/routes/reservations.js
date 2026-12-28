
const express = require("express");
const supabase = require("../config/supabase");

const router = express.Router();

/* =====================================================
   ADMIN AUTHENTICATION
===================================================== */

async function requireAdmin(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required.",
            });
        }

        const token = authHeader.slice(7).trim();

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token.",
            });
        }

        // Verify the Supabase access token
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser(token);

        if (authError || !user || !user.email) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired session.",
            });
        }

        // Check whether the user is an active administrator
        const { data: admin, error: adminError } = await supabase
            .from("admin_emails")
            .select("id")
            .ilike("email", user.email)
            .eq("is_active", true)
            .limit(1)
            .maybeSingle();

        if (adminError) {
            console.error("Admin verification error:", adminError.message);

            return res.status(500).json({
                success: false,
                message: "Unable to verify administrator access.",
            });
        }

        if (!admin) {
            return res.status(403).json({
                success: false,
                message: "Administrator access required.",
            });
        }

        req.adminUser = user;

        return next();
    } catch (error) {
        console.error("Admin authentication error:", error);

        return res.status(500).json({
            success: false,
            message: "Authentication failed.",
        });
    }
}

/* =====================================================
   PUBLIC RESERVATION
===================================================== */

// Submit a reservation request
router.post("/public", async (req, res) => {
    try {
        const {
            guest_name,
            phone,
            email,
            reservation_date,
            reservation_time,
            guest_count,
            special_requests,
        } = req.body || {};

        // Validate required fields
        if (
            typeof guest_name !== "string" ||
            typeof phone !== "string" ||
            !reservation_date ||
            !reservation_time ||
            guest_count === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required reservation details.",
            });
        }

        const cleanName = guest_name.trim();
        const cleanPhone = phone.trim();
        const cleanEmail =
            typeof email === "string" ? email.trim() : null;
        const cleanRequests =
            typeof special_requests === "string"
                ? special_requests.trim()
                : null;

        if (cleanName.length < 2 || cleanName.length > 150) {
            return res.status(400).json({
                success: false,
                message: "Guest name must be between 2 and 150 characters.",
            });
        }

        if (
            cleanPhone.length < 7 ||
            cleanPhone.length > 30 ||
            !/^[0-9+\-\s()]+$/.test(cleanPhone)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid phone number.",
            });
        }

        if (
            cleanEmail &&
            (cleanEmail.length > 255 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail))
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address.",
            });
        }

        if (
            !Number.isInteger(guest_count) ||
            guest_count < 1 ||
            guest_count > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Guest count must be between 1 and 100.",
            });
        }

        if (
            typeof reservation_date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(reservation_date)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid reservation date.",
            });
        }

        const date = new Date(`${reservation_date}T00:00:00Z`);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== reservation_date
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid reservation date.",
            });
        }

        // Use Cambodia's local date
        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Phnom_Penh",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }).format(new Date());

        if (reservation_date < today) {
            return res.status(400).json({
                success: false,
                message: "Reservation date cannot be in the past.",
            });
        }

        if (
            typeof reservation_time !== "string" ||
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(reservation_time)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid reservation time.",
            });
        }

        if (cleanRequests && cleanRequests.length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Special requests cannot exceed 1000 characters.",
            });
        }

        const { data, error } = await supabase
            .from("reservations")
            .insert({
                guest_name: cleanName,
                phone: cleanPhone,
                email: cleanEmail || null,
                reservation_date,
                reservation_time,
                guest_count,
                special_requests: cleanRequests || null,
                status: "pending",
            })
            .select("id, status, created_at")
            .single();

        if (error) {
            console.error("Reservation creation error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to create reservation. Please try again.",
            });
        }

        return res.status(201).json({
            success: true,
            message: "Reservation request submitted successfully.",
            reservation: data,
        });
    } catch (error) {
        console.error("Unexpected reservation error:", error);

        return res.status(500).json({
            success: false,
            message: "An unexpected error occurred.",
        });
    }
});

/* =====================================================
   ADMIN RESERVATIONS
===================================================== */

// Get all reservations (Admin only)
router.get("/", requireAdmin, async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("reservations")
            .select("*")
            .order("reservation_date", { ascending: false })
            .order("reservation_time", { ascending: false })
            .limit(500);

        if (error) {
            console.error("Fetch reservations error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to load reservations.",
            });
        }

        return res.status(200).json({
            success: true,
            reservations: data || [],
        });
    } catch (error) {
        console.error("Unexpected fetch error:", error);

        return res.status(500).json({
            success: false,
            message: "An unexpected error occurred.",
        });
    }
});

module.exports = router;
