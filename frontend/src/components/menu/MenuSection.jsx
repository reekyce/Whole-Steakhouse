
import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";
import "./MenuSection.css";

export default function MenuSection() {
    const [categories, setCategories] = useState([]);
    const [dishes, setDishes] = useState([]);
    const [activeCategory, setActiveCategory] = useState("all");
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadMenu() {
            try {
                setLoading(true);
                setError("");

                const [categoryData, menuData] = await Promise.all([
                    apiRequest("/api/categories"),
                    apiRequest("/api/menu"),
                ]);

                setCategories(categoryData.categories || []);
                setDishes(menuData.menu || []);
            } catch (err) {
                setError(err.message || "Unable to load the menu.");
            } finally {
                setLoading(false);
            }
        }

        loadMenu();
    }, []);

    const filteredDishes =
        activeCategory === "all"
            ? dishes
            : dishes.filter(
                (dish) => dish.category_id === activeCategory
            );

    const toggleFavorite = (dishId) => {
        setFavorites((currentFavorites) =>
            currentFavorites.includes(dishId)
                ? currentFavorites.filter((id) => id !== dishId)
                : [...currentFavorites, dishId]
        );
    };

    return (
        <section className="menu-section" id="menu">
            <div className="menu-section-container">
                <header className="menu-section-header">
                    <span className="menu-section-eyebrow">
                        Whole Steakhouse
                    </span>

                    <h2>Our Menu</h2>

                    <p>
                        Pick a category and save the dishes you love.
                    </p>
                </header>

                <div
                    className="menu-category-filters"
                    aria-label="Filter menu by category"
                >
                    <button
                        type="button"
                        className={`menu-filter-button ${
                            activeCategory === "all" ? "active" : ""
                        }`}
                        onClick={() => setActiveCategory("all")}
                        aria-pressed={activeCategory === "all"}
                    >
                        All
                    </button>

                    {categories.map((category) => (
                        <button
                            key={category.id}
                            type="button"
                            className={`menu-filter-button ${
                                activeCategory === category.id ? "active" : ""
                            }`}
                            onClick={() => setActiveCategory(category.id)}
                            aria-pressed={activeCategory === category.id}
                        >
                            {category.name}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <p className="menu-empty-message" role="status">
                        Loading menu...
                    </p>
                ) : error ? (
                    <p className="menu-empty-message" role="alert">
                        {error}
                    </p>
                ) : filteredDishes.length > 0 ? (
                    <div className="menu-food-grid">
                        {filteredDishes.map((dish) => {
                            // Keep the original numeric IDs for favourites.
                            const favoriteId = dish.legacy_id ?? dish.id;
                            const isFavorite = favorites.includes(favoriteId);

                            return (
                                <article
                                    className="menu-food-card"
                                    key={dish.id}
                                >
                                    <div className="menu-food-image">
                                        {dish.image_url && (
                                            <img
                                                src={dish.image_url}
                                                alt={dish.name}
                                                loading="lazy"
                                            />
                                        )}

                                        <button
                                            type="button"
                                            className={`menu-favorite-button ${
                                                isFavorite ? "is-favorite" : ""
                                            }`}
                                            onClick={() =>
                                                toggleFavorite(favoriteId)
                                            }
                                            aria-label={
                                                isFavorite
                                                    ? `Remove ${dish.name} from favorites`
                                                    : `Add ${dish.name} to favorites`
                                            }
                                            aria-pressed={isFavorite}
                                            title={
                                                isFavorite
                                                    ? "Remove from Favorites"
                                                    : "Add to Favorites"
                                            }
                                        >
                                            <svg
                                                viewBox="0 0 24 24"
                                                aria-hidden="true"
                                                focusable="false"
                                            >
                                                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                                            </svg>
                                        </button>
                                    </div>

                                    <div className="menu-food-content">
                                        <span className="menu-food-category">
                                            {dish.category?.name || "Menu"}
                                        </span>

                                        <h3>{dish.name}</h3>

                                        <p>{dish.description}</p>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <p className="menu-empty-message" role="status">
                        No dishes are available in this category yet. Please
                        check back soon!
                    </p>
                )}
            </div>
        </section>
    );
}
