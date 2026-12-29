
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
   SHARED VALIDATION
===================================================== */

function validateReservation(body) {
    const {
        guest_name,
        phone,
        email,
        reservation_date,
        reservation_time,
        guest_count,
        special_requests,
    } = body || {};

    const cleanName =
        typeof guest_name === "string" ? guest_name.trim() : "";

    const cleanPhone =
        typeof phone === "string" ? phone.trim() : "";

    const cleanEmail =
        typeof email === "string" ? email.trim() : "";

    const cleanRequests =
        typeof special_requests === "string"
            ? special_requests.trim()
            : "";

    if (cleanName.length < 2 || cleanName.length > 150) {
        return {
            error: "Guest name must be between 2 and 150 characters.",
        };
    }

    if (
        cleanPhone.length < 7 ||
        cleanPhone.length > 30 ||
        !/^[0-9+\-\s()]+$/.test(cleanPhone)
    ) {
        return {
            error: "Please provide a valid phone number.",
        };
    }

    if (
        cleanEmail &&
        (cleanEmail.length > 255 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail))
    ) {
        return {
            error: "Please provide a valid email address.",
        };
    }

    if (
        !Number.isInteger(guest_count) ||
        guest_count < 1 ||
        guest_count > 100
    ) {
        return {
            error: "Guest count must be between 1 and 100.",
        };
    }

    if (
        typeof reservation_date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(reservation_date)
    ) {
        return {
            error: "Invalid reservation date.",
        };
    }

    const date = new Date(`${reservation_date}T00:00:00Z`);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== reservation_date
    ) {
        return {
            error: "Invalid reservation date.",
        };
    }

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Phnom_Penh",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());

    if (reservation_date < today) {
        return {
            error: "Reservation date cannot be in the past.",
        };
    }

    if (
        typeof reservation_time !== "string" ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(reservation_time)
    ) {
        return {
            error: "Invalid reservation time.",
        };
    }

    if (cleanRequests.length > 1000) {
        return {
            error: "Special requests cannot exceed 1000 characters.",
        };
    }

    return {
        values: {
            guest_name: cleanName,
            phone: cleanPhone,
            email: cleanEmail || null,
            reservation_date,
            reservation_time,
            guest_count,
            special_requests: cleanRequests || null,
        },
    };
}

/* =====================================================
   PUBLIC RESERVATION
===================================================== */

// Submit a reservation request
router.post("/public", async (req, res) => {
    try {
        const validation = validateReservation(req.body);

        if (validation.error) {
            return res.status(400).json({
                success: false,
                message: validation.error,
            });
        }

        const { data, error } = await supabase
            .from("reservations")
            .insert({
                ...validation.values,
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

// Create a reservation manually (Admin only)
router.post("/", requireAdmin, async (req, res) => {
    try {
        const validation = validateReservation(req.body);

        if (validation.error) {
            return res.status(400).json({
                success: false,
                message: validation.error,
            });
        }

        const { data, error } = await supabase
            .from("reservations")
            .insert({
                ...validation.values,
                status: "pending",
            })
            .select("*")
            .single();

        if (error) {
            console.error("Admin reservation creation error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to create reservation.",
            });
        }

        return res.status(201).json({
            success: true,
            message: "Reservation created successfully.",
            reservation: data,
        });
    } catch (error) {
        console.error("Unexpected admin reservation error:", error);

        return res.status(500).json({
            success: false,
            message: "An unexpected error occurred.",
        });
    }
});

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

// Update reservation status (Admin only)
router.patch("/:id/status", requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body || {};

        const uuidPattern =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!uuidPattern.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid reservation ID.",
            });
        }

        const allowedTransitions = {
            pending: ["confirmed", "cancelled"],
            confirmed: ["seated", "cancelled"],
            seated: ["completed"],
            completed: [],
            cancelled: [],
        };

        if (
            typeof status !== "string" ||
            !Object.keys(allowedTransitions).includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid reservation status.",
            });
        }

        const { data: existing, error: fetchError } = await supabase
            .from("reservations")
            .select("id, status")
            .eq("id", id)
            .maybeSingle();

        if (fetchError) {
            console.error("Reservation lookup error:", fetchError.message);

            return res.status(500).json({
                success: false,
                message: "Unable to find reservation.",
            });
        }

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Reservation not found.",
            });
        }

        if (!allowedTransitions[existing.status]?.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot change reservation from ${existing.status} to ${status}.`,
            });
        }

        const { data, error } = await supabase
            .from("reservations")
            .update({
                status,
                updated_at: new Date().toISOString(),
            })
            .eq("id", id)
            .select("*")
            .single();

        if (error) {
            console.error("Reservation update error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to update reservation.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Reservation status updated successfully.",
            reservation: data,
        });
    } catch (error) {
        console.error("Unexpected reservation update error:", error);

        return res.status(500).json({
            success: false,
            message: "An unexpected error occurred.",
        });
    }
});

/* =====================================================
   EXPORT ROUTER
===================================================== */

module.exports = router;
