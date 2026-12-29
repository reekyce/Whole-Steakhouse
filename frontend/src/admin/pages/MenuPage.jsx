
import { useEffect, useRef, useState } from "react";
import { apiRequest, apiUpload } from "../../services/api";
import "./MenuPage.css";

const initialForm = {
    name: "",
    description: "",
    category_id: "",
    is_published: false,
    is_featured: false,
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function MenuPage() {
    const [menu, setMenu] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState("");
    const [filterCategory, setFilterCategory] = useState("all");
    const [filterStatus, setFilterStatus] = useState("all");

    const fileInputRef = useRef(null);

    const [form, setForm] = useState(initialForm);

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        return () => {
            if (photoPreview.startsWith("blob:")) {
                URL.revokeObjectURL(photoPreview);
            }
        };
    }, [photoPreview]);

    async function loadData() {
        setLoading(true);
        setError("");

        try {
            const [menuData, categoryData] = await Promise.all([
                apiRequest("/api/menu/admin"),
                apiRequest("/api/categories/admin"),
            ]);

            setMenu(menuData.menu || []);
            setCategories(categoryData.categories || []);
        } catch (err) {
            setError(err.message || "Unable to load menu data.");
        } finally {
            setLoading(false);
        }
    }

    function resetForm() {
        setForm(initialForm);
        setEditingId(null);
        setSelectedPhoto(null);
        setPhotoPreview("");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    function handleEdit(dish) {
        setError("");
        setSuccess("");
        setEditingId(dish.id);

        setForm({
            name: dish.name || "",
            description: dish.description || "",
            category_id: dish.category_id || "",
            is_published: Boolean(dish.is_published),
            is_featured: Boolean(dish.is_featured),
        });

        setSelectedPhoto(null);
        setPhotoPreview(dish.image_url || "");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function handlePhotoChange(event) {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        if (!ALLOWED_TYPES.includes(file.type)) {
            setError("Please select a JPG, PNG, or WebP image.");
            event.target.value = "";
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setError("The photo must not exceed 5 MB.");
            event.target.value = "";
            return;
        }

        setError("");
        setSelectedPhoto(file);
        setPhotoPreview(URL.createObjectURL(file));
    }

    function handleInputChange(event) {
        const { name, value, type, checked } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!form.name.trim()) {
            setError("Please enter a dish name.");
            return;
        }

        if (!form.category_id) {
            setError("Please select a category.");
            return;
        }

        setSaving(true);

        try {
            const formData = new FormData();

            formData.append("name", form.name.trim());
            formData.append("description", form.description.trim());
            formData.append("category_id", form.category_id);
            formData.append("is_published", String(form.is_published));
            formData.append("is_featured", String(form.is_featured));

            if (selectedPhoto) {
                formData.append("photo", selectedPhoto);
            }

            if (editingId) {
                await apiUpload(
                    `/api/menu/${editingId}`,
                    formData,
                    "PUT"
                );

                setSuccess("Dish updated successfully.");
            } else {
                await apiUpload("/api/menu", formData, "POST");
                setSuccess("Dish added successfully.");
            }

            resetForm();
            await loadData();
        } catch (err) {
            setError(err.message || "Unable to save the dish.");
        } finally {
            setSaving(false);
        }
    }

    async function handlePublicationToggle(dish) {
        const nextPublished = !dish.is_published;

        const confirmed = window.confirm(
            `Are you sure you want to ${
                nextPublished ? "publish" : "unpublish"
            } "${dish.name}"?`
        );

        if (!confirmed) {
            return;
        }

        setError("");
        setSuccess("");

        try {
            const body = {
                name: dish.name,
                description: dish.description || "",
                category_id: dish.category_id,
                is_published: nextPublished,
                is_featured: Boolean(dish.is_featured),
            };

            await apiRequest(`/api/menu/${dish.id}`, {
                method: "PUT",
                body: JSON.stringify(body),
            });

            setSuccess(
                nextPublished
                    ? "Dish published successfully."
                    : "Dish unpublished successfully."
            );

            await loadData();
        } catch (err) {
            setError(err.message || "Unable to update publication status.");
        }
    }

    async function handleDelete(dish) {
        const confirmed = window.confirm(
            `Delete "${dish.name}" permanently? This action cannot be undone.`
        );

        if (!confirmed) {
            return;
        }

        setError("");
        setSuccess("");

        try {
            await apiRequest(`/api/menu/${dish.id}`, {
                method: "DELETE",
            });

            if (editingId === dish.id) {
                resetForm();
            }

            setSuccess("Dish deleted successfully.");
            await loadData();
        } catch (err) {
            setError(err.message || "Unable to delete the dish.");
        }
    }

    const filteredMenu = menu.filter((dish) => {
        const matchesCategory =
            filterCategory === "all" ||
            dish.category_id === filterCategory;

        const matchesStatus =
            filterStatus === "all" ||
            (filterStatus === "published" && dish.is_published) ||
            (filterStatus === "unpublished" && !dish.is_published);

        return matchesCategory && matchesStatus;
    });

    const activeCategories = categories.filter(
        (category) => category.is_active
    );

    const currentCategory = editingId
        ? categories.find((category) => category.id === form.category_id)
        : null;

    const availableCategories = currentCategory &&
        !currentCategory.is_active
        ? [...activeCategories, currentCategory]
        : activeCategories;

    return (
        <div className="admin-page menu-page">
            <div className="menu-page-header">
                <div>
                    <h1>Menu Management</h1>
                    <p>Manage dishes, photos and publication status.</p>
                </div>

                <button
                    type="button"
                    className="menu-button menu-button-secondary"
                    onClick={loadData}
                    disabled={loading}
                >
                    Refresh
                </button>
            </div>

            {error && (
                <div className="menu-alert menu-alert-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="menu-alert menu-alert-success">
                    {success}
                </div>
            )}

            <section className="menu-form-card">
                <div className="menu-card-heading">
                    <h2>{editingId ? "Edit Dish" : "Add New Dish"}</h2>

                    {editingId && (
                        <button
                            type="button"
                            className="menu-text-button"
                            onClick={resetForm}
                        >
                            Cancel Editing
                        </button>
                    )}
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="menu-form-grid">
                        <div className="menu-field">
                            <label htmlFor="menu-name">Dish Name *</label>
                            <input
                                id="menu-name"
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleInputChange}
                                maxLength={150}
                                placeholder="Enter dish name"
                                required
                            />
                        </div>

                        <div className="menu-field">
                            <label htmlFor="menu-category">Category *</label>
                            <select
                                id="menu-category"
                                name="category_id"
                                value={form.category_id}
                                onChange={handleInputChange}
                                required
                            >
                                <option value="">Select category</option>

                                {availableCategories.map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                        {!category.is_active
                                            ? " (Inactive)"
                                            : ""}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="menu-field menu-field-full">
                            <label htmlFor="menu-description">
                                Description
                            </label>
                            <textarea
                                id="menu-description"
                                name="description"
                                value={form.description}
                                onChange={handleInputChange}
                                maxLength={2000}
                                rows={4}
                                placeholder="Describe this dish..."
                            />
                        </div>

                        <div className="menu-field menu-field-full">
                            <label htmlFor="menu-photo">Dish Photo</label>
                            <input
                                ref={fileInputRef}
                                id="menu-photo"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handlePhotoChange}
                            />
                            <small>
                                JPG, PNG or WebP. Maximum file size: 5 MB.
                            </small>

                            {photoPreview && (
                                <div className="menu-photo-preview">
                                    <img
                                        src={photoPreview}
                                        alt="Dish preview"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="menu-checkboxes menu-field-full">
                            <label>
                                <input
                                    type="checkbox"
                                    name="is_published"
                                    checked={form.is_published}
                                    onChange={handleInputChange}
                                />
                                Published
                            </label>

                            <label>
                                <input
                                    type="checkbox"
                                    name="is_featured"
                                    checked={form.is_featured}
                                    onChange={handleInputChange}
                                />
                                Featured
                            </label>
                        </div>
                    </div>

                    <div className="menu-form-actions">
                        <button
                            type="submit"
                            className="menu-button menu-button-primary"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Update Dish"
                                    : "Add Dish"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="menu-button menu-button-secondary"
                                onClick={resetForm}
                                disabled={saving}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </section>

            <section className="menu-list-card">
                <div className="menu-card-heading">
                    <div>
                        <h2>All Dishes</h2>
                        <p>{menu.length} dishes in total</p>
                    </div>
                </div>

                <div className="menu-filters">
                    <div className="menu-field">
                        <label htmlFor="filter-category">Category</label>
                        <select
                            id="filter-category"
                            value={filterCategory}
                            onChange={(event) =>
                                setFilterCategory(event.target.value)
                            }
                        >
                            <option value="all">All Categories</option>
                            {categories.map((category) => (
                                <option
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="menu-field">
                        <label htmlFor="filter-status">Publication</label>
                        <select
                            id="filter-status"
                            value={filterStatus}
                            onChange={(event) =>
                                setFilterStatus(event.target.value)
                            }
                        >
                            <option value="all">All Dishes</option>
                            <option value="published">Published</option>
                            <option value="unpublished">Unpublished</option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="menu-state">Loading dishes...</div>
                ) : filteredMenu.length === 0 ? (
                    <div className="menu-state">
                        No dishes found.
                    </div>
                ) : (
                    <div className="menu-table-wrapper">
                        <table className="menu-table">
                            <thead>
                                <tr>
                                    <th>Dish</th>
                                    <th>Category</th>
                                    <th>Status</th>
                                    <th>Featured</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredMenu.map((dish) => (
                                    <tr key={dish.id}>
                                        <td>
                                            <div className="menu-dish-cell">
                                                {dish.image_url ? (
                                                    <img
                                                        src={dish.image_url}
                                                        alt={dish.name}
                                                    />
                                                ) : (
                                                    <div className="menu-no-image">
                                                        No image
                                                    </div>
                                                )}

                                                <strong>{dish.name}</strong>
                                            </div>
                                        </td>

                                        <td>
                                            {dish.category?.name || "Uncategorized"}
                                        </td>

                                        <td>
                                            <span
                                                className={`menu-status ${
                                                    dish.is_published
                                                        ? "is-published"
                                                        : "is-unpublished"
                                                }`}
                                            >
                                                {dish.is_published
                                                    ? "Published"
                                                    : "Unpublished"}
                                            </span>
                                        </td>

                                        <td>
                                            {dish.is_featured ? "Yes" : "No"}
                                        </td>

                                        <td>
                                            <div className="menu-actions">
                                                <button
                                                    type="button"
                                                    className="menu-action-edit"
                                                    onClick={() => handleEdit(dish)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    className="menu-action-toggle"
                                                    onClick={() =>
                                                        handlePublicationToggle(dish)
                                                    }
                                                >
                                                    {dish.is_published
                                                        ? "Unpublish"
                                                        : "Publish"}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="menu-action-delete"
                                                    onClick={() => handleDelete(dish)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}
