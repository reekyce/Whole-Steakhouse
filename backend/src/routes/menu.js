
const express = require("express");
const multer = require("multer");
const crypto = require("crypto");


const supabase = require("../config/supabase");
const requireAdmin = require("../middleware/requireAdmin");

const router = express.Router();

const BUCKET = "menu-photos";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ALLOWED_MIME_TYPES = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
};

function isValidImageSignature(file) {
    const buffer = file.buffer;

    if (!buffer || buffer.length < 12) {
        return false;
    }

    switch (file.mimetype) {
        case "image/jpeg":
            return (
                buffer[0] === 0xff &&
                buffer[1] === 0xd8 &&
                buffer[2] === 0xff
            );

        case "image/png":
            return buffer.subarray(0, 8).equals(
                Buffer.from([
                    0x89, 0x50, 0x4e, 0x47,
                    0x0d, 0x0a, 0x1a, 0x0a,
                ])
            );

        case "image/webp":
            return (
                buffer.toString("ascii", 0, 4) === "RIFF" &&
                buffer.toString("ascii", 8, 12) === "WEBP"
            );

        default:
            return false;
    }
}

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_FILE_SIZE,
        files: 1,
    },
    fileFilter: (req, file, callback) => {
        if (!ALLOWED_MIME_TYPES[file.mimetype]) {
            return callback(
                new Error("Only JPEG, PNG and WebP images are allowed.")
            );
        }

        callback(null, true);
    },
});

// Handle upload errors with readable API responses.
function uploadPhoto(req, res, next) {
    upload.single("photo")(req, res, (error) => {
        if (error) {
            if (error instanceof multer.MulterError) {
                if (error.code === "LIMIT_FILE_SIZE") {
                    return res.status(413).json({
                        success: false,
                        message: "Photo cannot exceed 5 MB.",
                    });
                }

                return res.status(400).json({
                    success: false,
                    message: "Unable to process the uploaded photo.",
                });
            }

            return res.status(400).json({
                success: false,
                message: error.message || "Invalid photo.",
            });
        }

        if (req.file && !isValidImageSignature(req.file)) {
            return res.status(400).json({
                success: false,
                message: "The uploaded file is not a valid JPEG, PNG or WebP image.",
            });
        }

        return next();
    });
}

function parseBoolean(value, defaultValue) {
    if (value === undefined || value === null || value === "") {
        return { value: defaultValue };
    }

    if (value === true || value === "true") {
        return { value: true };
    }

    if (value === false || value === "false") {
        return { value: false };
    }

    return { error: "Invalid boolean value." };
}

function validateMenuItem(body, isUpdate = false) {
    const name =
        typeof body?.name === "string" ? body.name.trim() : "";

    const description =
        typeof body?.description === "string"
            ? body.description.trim()
            : "";

    const categoryId =
        typeof body?.category_id === "string"
            ? body.category_id.trim()
            : "";

    if (!name) {
        return { error: "Dish name is required." };
    }

    if (name.length > 150) {
        return { error: "Dish name cannot exceed 150 characters." };
    }

    if (description.length > 2000) {
        return {
            error: "Description cannot exceed 2000 characters.",
        };
    }

    if (!UUID_PATTERN.test(categoryId)) {
        return { error: "Please select a valid category." };
    }

    const published = parseBoolean(
        body.is_published,
        isUpdate ? undefined : false
    );

    if (published.error) {
        return { error: "Invalid publication status." };
    }

    const featured = parseBoolean(
        body.is_featured,
        isUpdate ? undefined : false
    );

    if (featured.error) {
        return { error: "Invalid featured status." };
    }

    const values = {
        name,
        description: description || null,
        category_id: categoryId,
    };

    if (published.value !== undefined) {
        values.is_published = published.value;
    }

    if (featured.value !== undefined) {
        values.is_featured = featured.value;
    }

    return { values };
}

async function validateCategory(categoryId) {
    const { data, error } = await supabase
        .from("categories")
        .select("id")
        .eq("id", categoryId)
        .eq("is_active", true)
        .maybeSingle();

    if (error) {
        throw new Error("Unable to verify the selected category.");
    }

    return Boolean(data);
}

async function uploadMenuPhoto(file, dishId) {
    const extension = ALLOWED_MIME_TYPES[file.mimetype];

    const filePath =
        `dishes/${dishId}/${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, file.buffer, {
            contentType: file.mimetype,
            upsert: false,
        });

    if (error) {
        console.error("Menu photo upload error:", error.message);
        throw new Error("Unable to upload the menu photo.");
    }

    const { data } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(filePath);

    return {
        path: filePath,
        url: data.publicUrl,
    };
}

// Only return paths belonging to our own Supabase Storage bucket.
// External images such as Unsplash URLs are never deleted.
function getManagedPhotoPath(imageUrl) {
    if (typeof imageUrl !== "string" || !imageUrl) {
        return null;
    }

    try {
        const url = new URL(imageUrl);

        const supabaseUrl = new URL(process.env.SUPABASE_URL);

        if (url.origin !== supabaseUrl.origin) {
            return null;
        }

        const prefix = `/storage/v1/object/public/${BUCKET}/`;

        if (!url.pathname.startsWith(prefix)) {
            return null;
        }

        const encodedPath = url.pathname.slice(prefix.length);

        return decodeURIComponent(encodedPath);
    } catch {
        return null;
    }
}

async function deleteManagedPhoto(imageUrl, excludeDishId = null) {
    const filePath = getManagedPhotoPath(imageUrl);

    if (!filePath) {
        return;
    }

    // Check whether another dish still uses this photo.
    let query = supabase
        .from("menu_items")
        .select("id")
        .eq("image_url", imageUrl)
        .limit(1);

    if (excludeDishId) {
        query = query.neq("id", excludeDishId);
    }

    const { data: references, error: referenceError } = await query;

    if (referenceError) {
        console.error(
            "Menu photo reference check error:",
            referenceError.message
        );
        return;
    }

    if (references && references.length > 0) {
        return;
    }

    const { error } = await supabase.storage
        .from(BUCKET)
        .remove([filePath]);

    if (error) {
        console.error("Menu photo deletion error:", error.message);
    }
}

// GET: Public published dishes in active categories.
router.get("/", async (req, res) => {
    try {
        const { data: categories, error: categoryError } = await supabase
            .from("categories")
            .select("id")
            .eq("is_active", true);

        if (categoryError) {
            console.error("Public category lookup error:", categoryError.message);

            return res.status(500).json({
                success: false,
                message: "Unable to load menu categories.",
            });
        }

        const categoryIds = (categories || []).map(
            (category) => category.id
        );

        if (!categoryIds.length) {
            return res.status(200).json({
                success: true,
                menu: [],
            });
        }

        const { data, error } = await supabase
            .from("menu_items")
            .select(`
                id,
                legacy_id,
                category_id,
                name,
                description,
                image_url,
                is_published,
                is_featured,
                display_order,
                created_at,
                updated_at,
                category:categories (
                    id,
                    name
                )
            `)
            .eq("is_published", true)
            .in("category_id", categoryIds)
            .order("display_order", { ascending: true })
            .order("name", { ascending: true });

        if (error) {
            console.error("Public menu error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to load the menu.",
            });
        }

        return res.status(200).json({
            success: true,
            menu: data || [],
        });
    } catch (error) {
        console.error("Unexpected public menu error:", error);

        return res.status(500).json({
            success: false,
            message: "An unexpected error occurred.",
        });
    }
});

// GET: All dishes for verified Admin.
router.get("/admin", requireAdmin, async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("menu_items")
            .select(`
                id,
                legacy_id,
                category_id,
                name,
                description,
                image_url,
                is_published,
                is_featured,
                display_order,
                created_at,
                updated_at,
                category:categories (
                    id,
                    name
                )
            `)
            .order("display_order", { ascending: true })
            .order("name", { ascending: true });

        if (error) {
            console.error("Admin menu error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to load admin menu.",
            });
        }

        return res.status(200).json({
            success: true,
            menu: data || [],
        });
    } catch (error) {
        console.error("Unexpected admin menu error:", error);

        return res.status(500).json({
            success: false,
            message: "An unexpected error occurred.",
        });
    }
});

// POST: Create dish for verified Admin.
router.post("/", requireAdmin, uploadPhoto, async (req, res) => {
    let uploadedPhoto = null;

    try {
        const validation = validateMenuItem(req.body);

        if (validation.error) {
            return res.status(400).json({
                success: false,
                message: validation.error,
            });
        }

        const validCategory = await validateCategory(
            validation.values.category_id
        );

        if (!validCategory) {
            return res.status(400).json({
                success: false,
                message: "The selected category does not exist or is inactive.",
            });
        }

        const dishId = crypto.randomUUID();

        if (req.file) {
            uploadedPhoto = await uploadMenuPhoto(req.file, dishId);
            validation.values.image_url = uploadedPhoto.url;
        }

        const { data, error } = await supabase
            .from("menu_items")
            .insert({
                id: dishId,
                ...validation.values,
            })
            .select(`
                id,
                legacy_id,
                category_id,
                name,
                description,
                image_url,
                is_published,
                is_featured,
                display_order,
                created_at,
                updated_at,
                category:categories (
                    id,
                    name
                )
            `)
            .single();

        if (error) {
            console.error("Create menu item error:", error.message);

            if (uploadedPhoto) {
                await deleteManagedPhoto(uploadedPhoto.url);
            }

            return res.status(500).json({
                success: false,
                message: "Unable to create the dish.",
            });
        }

        return res.status(201).json({
            success: true,
            message: "Dish created successfully.",
            menuItem: data,
        });
    } catch (error) {
        console.error("Unexpected create menu item error:", error);

        if (uploadedPhoto) {
            await deleteManagedPhoto(uploadedPhoto.url);
        }

        return res.status(500).json({
            success: false,
            message: error.message || "An unexpected error occurred.",
        });
    }
});

// PUT: Update dish for verified Admin.
router.put("/:id", requireAdmin, uploadPhoto, async (req, res) => {
    let uploadedPhoto = null;

    try {
        const { id } = req.params;

        if (!UUID_PATTERN.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid dish ID.",
            });
        }

        const validation = validateMenuItem(req.body, true);

        if (validation.error) {
            return res.status(400).json({
                success: false,
                message: validation.error,
            });
        }

        const { data: existing, error: fetchError } = await supabase
            .from("menu_items")
            .select("id, category_id, image_url")
            .eq("id", id)
            .maybeSingle();

        if (fetchError) {
            console.error("Menu item lookup error:", fetchError.message);

            return res.status(500).json({
                success: false,
                message: "Unable to find the dish.",
            });
        }

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Dish not found.",
            });
        }

        // Allow the existing category even if it is now inactive.
        if (validation.values.category_id !== existing.category_id) {
            const validCategory = await validateCategory(
                validation.values.category_id
            );

            if (!validCategory) {
                return res.status(400).json({
                    success: false,
                    message: "The selected category does not exist or is inactive.",
                });
            }
        }

        if (fetchError) {
            console.error("Menu item lookup error:", fetchError.message);

            return res.status(500).json({
                success: false,
                message: "Unable to find the dish.",
            });
        }

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Dish not found.",
            });
        }

        if (req.file) {
            uploadedPhoto = await uploadMenuPhoto(req.file, id);
            validation.values.image_url = uploadedPhoto.url;
        }

        const { data, error } = await supabase
            .from("menu_items")
            .update(validation.values)
            .eq("id", id)
            .select(`
                id,
                legacy_id,
                category_id,
                name,
                description,
                image_url,
                is_published,
                is_featured,
                display_order,
                created_at,
                updated_at,
                category:categories (
                    id,
                    name
                )
            `)
            .single();

        if (error) {
            console.error("Update menu item error:", error.message);

            if (uploadedPhoto) {
                await deleteManagedPhoto(uploadedPhoto.url);
            }

            return res.status(500).json({
                success: false,
                message: "Unable to update the dish.",
            });
        }

        if (uploadedPhoto && existing.image_url) {
            await deleteManagedPhoto(existing.image_url, id);
        }

        return res.status(200).json({
            success: true,
            message: "Dish updated successfully.",
            menuItem: data,
        });
    } catch (error) {
        console.error("Unexpected update menu item error:", error);

        if (uploadedPhoto) {
            await deleteManagedPhoto(uploadedPhoto.url);
        }

        return res.status(500).json({
            success: false,
            message: error.message || "An unexpected error occurred.",
        });
    }
});

// DELETE: Delete dish for verified Admin.
router.delete("/:id", requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        if (!UUID_PATTERN.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid dish ID.",
            });
        }

        const { data: existing, error: fetchError } = await supabase
            .from("menu_items")
            .select("id, image_url")
            .eq("id", id)
            .maybeSingle();

        if (fetchError) {
            console.error("Menu item lookup error:", fetchError.message);

            return res.status(500).json({
                success: false,
                message: "Unable to find the dish.",
            });
        }

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Dish not found.",
            });
        }

        const { error: deleteError } = await supabase
            .from("menu_items")
            .delete()
            .eq("id", id);

        if (deleteError) {
            console.error("Delete menu item error:", deleteError.message);

            return res.status(500).json({
                success: false,
                message: "Unable to delete the dish.",
            });
        }

        await deleteManagedPhoto(existing.image_url);

        return res.status(200).json({
            success: true,
            message: "Dish deleted successfully.",
        });
    } catch (error) {
        console.error("Unexpected delete menu item error:", error);

        return res.status(500).json({
            success: false,
            message: "An unexpected error occurred.",
        });
    }
});

module.exports = router;
