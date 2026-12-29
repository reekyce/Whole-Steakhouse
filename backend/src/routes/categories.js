
const express = require("express");
const supabase = require("../config/supabase");
const requireAdmin = require("../middleware/requireAdmin");

const router = express.Router();

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validateCategory(body) {
    const name =
        typeof body?.name === "string" ? body.name.trim() : "";

    const description =
        typeof body?.description === "string"
            ? body.description.trim()
            : "";

    if (!name) {
        return { error: "Category name is required." };
    }

    if (name.length > 100) {
        return {
            error: "Category name cannot exceed 100 characters.",
        };
    }

    if (description.length > 1000) {
        return {
            error: "Description cannot exceed 1000 characters.",
        };
    }

    return {
        values: {
            name,
            description: description || null,
        },
    };
}

// GET: List active categories publicly.
// Admins can also see inactive categories.
router.get("/", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("categories")
            .select("*")
            .eq("is_active", true)
            .order("display_order", { ascending: true })
            .order("name", { ascending: true });

        if (error) {
            console.error("Fetch categories error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to load categories.",
            });
        }

        return res.status(200).json({
            success: true,
            categories: data || [],
        });
    } catch (error) {
        console.error("Unexpected categories error:", error);

        return res.status(500).json({
            success: false,
            message: "An unexpected error occurred.",
        });
    }
});

// POST: Create category (Admin only).

// GET: List all categories for Admin.
router.get("/admin", requireAdmin, async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("categories")
            .select("*")
            .order("display_order", { ascending: true })
            .order("name", { ascending: true });

        if (error) {
            console.error("Fetch admin categories error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to load categories.",
            });
        }

        return res.status(200).json({
            success: true,
            categories: data || [],
        });
    } catch (error) {
        console.error("Unexpected admin categories error:", error);

        return res.status(500).json({
            success: false,
            message: "An unexpected error occurred.",
        });
    }
});


router.post("/", requireAdmin, async (req, res) => {
    try {
        const validation = validateCategory(req.body);

        if (validation.error) {
            return res.status(400).json({
                success: false,
                message: validation.error,
            });
        }

        const { data, error } = await supabase
            .from("categories")
            .insert(validation.values)
            .select("*")
            .single();

        if (error) {
            if (error.code === "23505") {
                return res.status(409).json({
                    success: false,
                    message: "A category with this name already exists.",
                });
            }

            console.error("Create category error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to create category.",
            });
        }

        return res.status(201).json({
            success: true,
            message: "Category created successfully.",
            category: data,
        });
    } catch (error) {
        console.error("Unexpected create category error:", error);

        return res.status(500).json({
            success: false,
            message: "An unexpected error occurred.",
        });
    }
});

// PUT: Update category (Admin only).
router.put("/:id", requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        if (!UUID_PATTERN.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID.",
            });
        }

        const validation = validateCategory(req.body);

        if (validation.error) {
            return res.status(400).json({
                success: false,
                message: validation.error,
            });
        }

        const { data, error } = await supabase
            .from("categories")
            .update(validation.values)
            .eq("id", id)
            .select("*")
            .maybeSingle();

        if (error) {
            if (error.code === "23505") {
                return res.status(409).json({
                    success: false,
                    message: "A category with this name already exists.",
                });
            }

            console.error("Update category error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to update category.",
            });
        }

        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Category updated successfully.",
            category: data,
        });
    } catch (error) {
        console.error("Unexpected update category error:", error);

        return res.status(500).json({
            success: false,
            message: "An unexpected error occurred.",
        });
    }
});

// DELETE: Delete category (Admin only).
router.delete("/:id", requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        if (!UUID_PATTERN.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID.",
            });
        }

        const { data: existing, error: fetchError } = await supabase
            .from("categories")
            .select("id")
            .eq("id", id)
            .maybeSingle();

        if (fetchError) {
            console.error("Category lookup error:", fetchError.message);

            return res.status(500).json({
                success: false,
                message: "Unable to find category.",
            });
        }

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        const { count, error: countError } = await supabase
            .from("menu_items")
            .select("id", { count: "exact", head: true })
            .eq("category_id", id);

        if (countError) {
            console.error("Category dish count error:", countError.message);

            return res.status(500).json({
                success: false,
                message: "Unable to check category dishes.",
            });
        }

        if (count > 0) {
            return res.status(409).json({
                success: false,
                message: "This category still contains dishes. Move or delete those dishes first.",
            });
        }

        const { error: deleteError } = await supabase
            .from("categories")
            .delete()
            .eq("id", id);

        if (deleteError) {
            if (deleteError.code === "23503") {
                return res.status(409).json({
                    success: false,
                    message: "This category still contains dishes.",
                });
            }

            console.error("Delete category error:", deleteError.message);

            return res.status(500).json({
                success: false,
                message: "Unable to delete category.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully.",
        });
    } catch (error) {
        console.error("Unexpected delete category error:", error);

        return res.status(500).json({
            success: false,
            message: "An unexpected error occurred.",
        });
    }
});

module.exports = router;
