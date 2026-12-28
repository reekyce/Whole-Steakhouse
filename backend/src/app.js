
const express = require("express");
const cors = require("cors");
const supabase = require("./config/supabase");
const reservationRoutes = require("./routes/reservations");

const app = express();

app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
        credentials: true,
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Reservation routes
app.use("/api/reservations", reservationRoutes);

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Whole Steakhouse API is running!",
    });
});

// Supabase connection test
app.get("/api/test-supabase", async (req, res) => {
    try {
        const { error } = await supabase
            .from("reservations")
            .select("id")
            .limit(1);

        if (error) {
            return res.status(500).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(200).json({
            success: true,
            message: "Supabase connection successful!",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Supabase connection failed.",
        });
    }
});

module.exports = app;
