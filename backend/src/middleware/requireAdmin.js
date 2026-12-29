
const supabase = require("../config/supabase");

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

module.exports = requireAdmin;
