
import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";
import "./CategoriesPage.css";

export default function CategoriesPage() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({
        name: "",
        description: "",
    });

    async function loadCategories() {
        try {
            setLoading(true);
            setError("");

            const data = await apiRequest("/api/categories/admin");
            setCategories(data.categories || []);
        } catch (err) {
            setError(err.message || "Unable to load categories.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadCategories();
    }, []);

    function resetForm() {
        setForm({ name: "", description: "" });
        setEditingId(null);
    }

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    }

    function handleEdit(category) {
        setEditingId(category.id);
        setForm({
            name: category.name || "",
            description: category.description || "",
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const name = form.name.trim();
        const description = form.description.trim();

        if (!name) {
            setError("Category name is required.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const isEditing = Boolean(editingId);

            await apiRequest(
                isEditing
                    ? `/api/categories/${editingId}`
                    : "/api/categories",
                {
                    method: isEditing ? "PUT" : "POST",
                    body: JSON.stringify({
                        name,
                        description: description || null,
                    }),
                }
            );

            resetForm();
            await loadCategories();
        } catch (err) {
            setError(err.message || "Unable to save category.");
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(category) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${category.name}"?`
        );

        if (!confirmed) return;

        try {
            setError("");

            await apiRequest(`/api/categories/${category.id}`, {
                method: "DELETE",
            });

            await loadCategories();
        } catch (err) {
            setError(err.message || "Unable to delete category.");
        }
    }

    return (
        <section className="admin-page categories-page">
            <div className="admin-page-heading">
                <div>
                    <span className="admin-page-eyebrow">
                        WHOLE STEAKHOUSE
                    </span>
                    <h1>Categories</h1>
                    <p>Organize the categories displayed on your menu.</p>
                </div>

                <button
                    type="button"
                    className="category-refresh-button"
                    onClick={loadCategories}
                    disabled={loading || saving}
                >
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </div>

            {error && (
                <div className="category-error">
                    {error}
                </div>
            )}

            <div className="category-form-card">
                <div className="category-card-heading">
                    <h2>{editingId ? "Edit Category" : "Add Category"}</h2>
                    <p>
                        {editingId
                            ? "Update the category information."
                            : "Create a new menu category."}
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="category-form-grid">
                        <div className="category-form-field">
                            <label htmlFor="categoryName">
                                Category Name
                            </label>
                            <input
                                id="categoryName"
                                name="name"
                                type="text"
                                maxLength={100}
                                placeholder="Enter category name"
                                value={form.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="category-form-field">
                            <label htmlFor="categoryDescription">
                                Description
                            </label>
                            <input
                                id="categoryDescription"
                                name="description"
                                type="text"
                                maxLength={1000}
                                placeholder="Enter description (optional)"
                                value={form.description}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="category-form-actions">
                        {editingId && (
                            <button
                                type="button"
                                className="category-cancel-button"
                                onClick={resetForm}
                                disabled={saving}
                            >
                                Cancel
                            </button>
                        )}

                        <button
                            type="submit"
                            className="category-submit-button"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Update Category"
                                    : "Add Category"}
                        </button>
                    </div>
                </form>
            </div>

            <div className="category-table-card">
                <div className="category-table-heading">
                    <div>
                        <h2>All Categories</h2>
                        <p>Manage your existing menu categories.</p>
                    </div>

                    <span className="category-count">
                        {categories.length} categories
                    </span>
                </div>

                {loading ? (
                    <div className="category-state">
                        Loading categories...
                    </div>
                ) : categories.length === 0 ? (
                    <div className="category-state">
                        No categories found. Add your first category above.
                    </div>
                ) : (
                    <div className="category-table-wrapper">
                        <table className="category-table">
                            <thead>
                                <tr>
                                    <th>Category Name</th>
                                    <th>Description</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {categories.map((category) => (
                                    <tr key={category.id}>
                                        <td className="category-name">
                                            {category.name}
                                        </td>
                                        <td>
                                            {category.description || "No description"}
                                        </td>
                                        <td>
                                            <div className="category-actions">
                                                <button
                                                    type="button"
                                                    className="category-edit-button"
                                                    onClick={() => handleEdit(category)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    className="category-delete-button"
                                                    onClick={() => handleDelete(category)}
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
            </div>
        </section>
    );
}
