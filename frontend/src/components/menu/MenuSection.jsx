
import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";
import { supabase } from "../../services/supabase";
import "./MenuSection.css";

export default function MenuSection() {
    const [categories, setCategories] = useState([]);
    const [dishes, setDishes] = useState([]);
    const [activeCategory, setActiveCategory] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");

    const [favorites, setFavorites] = useState(() => {
        try {
            const saved = localStorage.getItem("whole-steakhouse-favorites");
            const parsed = saved ? JSON.parse(saved) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load menu and subscribe to Realtime
    useEffect(() => {
        let mounted = true;

        async function loadMenu() {
            try {
                if (mounted) setError("");

                const [categoryData, menuData] = await Promise.all([
                    apiRequest("/api/categories"),
                    apiRequest("/api/menu"),
                ]);

                if (!mounted) return;

                setCategories(categoryData.categories || []);
                setDishes(menuData.menu || []);
            } catch (err) {
                if (mounted) {
                    setError(err.message || "Unable to load the menu.");
                }
            } finally {
                if (mounted) setLoading(false);
            }
        }

        loadMenu();

        const channel = supabase
            .channel("public-menu-section")
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "menu_items",
                },
                () => loadMenu()
            )
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "categories",
                },
                () => loadMenu()
            )
            .subscribe();

        return () => {
            mounted = false;
            supabase.removeChannel(channel);
        };
    }, []);

    // Save favorites
    useEffect(() => {
        try {
            localStorage.setItem(
                "whole-steakhouse-favorites",
                JSON.stringify(favorites)
            );
        } catch (error) {
            console.error("Unable to save favorites:", error);
        }
    }, [favorites]);

    // Reset invalid category
    useEffect(() => {
        if (
            activeCategory !== "all" &&
            !categories.some((category) => category.id === activeCategory)
        ) {
            setActiveCategory("all");
        }
    }, [categories, activeCategory]);

    // Filter menu
    const filteredDishes = dishes.filter((dish) => {
        const matchesCategory =
            activeCategory === "all" ||
            dish.category_id === activeCategory;

        const query = searchQuery.trim().toLowerCase();

        const matchesSearch =
            !query ||
            dish.name?.toLowerCase().includes(query) ||
            dish.description?.toLowerCase().includes(query);

        return matchesCategory && matchesSearch;
    });

    // Only show favorites that still exist in the published menu
    const favoriteDishes = dishes.filter((dish) =>
        favorites.includes(dish.legacy_id ?? dish.id)
    );

    const toggleFavorite = (dishId) => {
        setFavorites((currentFavorites) =>
            currentFavorites.includes(dishId)
                ? currentFavorites.filter((id) => id !== dishId)
                : [...currentFavorites, dishId]
        );
    };

    // Find a favorite in the main menu
    const findInMenu = (dish) => {
        setActiveCategory("all");
        setSearchQuery("");

        window.setTimeout(() => {
            document
                .getElementById(`menu-dish-${dish.id}`)
                ?.scrollIntoView({
                    behavior: "smooth",
                    block: "center",
                });
        }, 150);
    };

    return (
        <>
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

                    <div className="menu-search-wrapper">
                        <input
                            type="search"
                            className="menu-search-input"
                            placeholder="Search dishes..."
                            value={searchQuery}
                            onChange={(event) =>
                                setSearchQuery(event.target.value)
                            }
                            aria-label="Search menu dishes"
                        />
                    </div>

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
                                    activeCategory === category.id
                                        ? "active"
                                        : ""
                                }`}
                                onClick={() =>
                                    setActiveCategory(category.id)
                                }
                                aria-pressed={
                                    activeCategory === category.id
                                }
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
                                const favoriteId =
                                    dish.legacy_id ?? dish.id;

                                const isFavorite =
                                    favorites.includes(favoriteId);

                                return (
                                    <article
                                        className="menu-food-card"
                                        id={`menu-dish-${dish.id}`}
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
                                                    isFavorite
                                                        ? "is-favorite"
                                                        : ""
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
                            No dishes found. Try another search or category.
                        </p>
                    )}
                </div>
            </section>

            {/* Favorites section */}
            <section className="favorites-section" id="favorites">
                {/* Floating Favorites Button */}
                <button
                    type="button"
                    className="floating-favorites-button"
                    onClick={() =>
                        document.getElementById("favorites")?.scrollIntoView({
                            behavior: "smooth",
                            block: "start",
                        })
                    }
                    aria-label={`View ${favoriteDishes.length} favorite dishes`}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                    </svg>

                    <span>Favorites</span>

                    <span className="floating-favorites-count">
                        {favoriteDishes.length}
                    </span>
                </button>
                
                <div className="menu-section-container">
                    <header className="menu-section-header">
                        <span className="menu-section-eyebrow">
                            Your collection
                        </span>

                        <h2>My Favorites</h2>

                        <p>
                            Your favorite dishes, saved in this browser.
                        </p>
                    </header>

                    {favoriteDishes.length > 0 ? (
                        <div className="menu-food-grid">
                            {favoriteDishes.map((dish) => {
                                const favoriteId =
                                    dish.legacy_id ?? dish.id;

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
                                                className="menu-favorite-button is-favorite"
                                                onClick={() =>
                                                    toggleFavorite(favoriteId)
                                                }
                                                aria-label={`Remove ${dish.name} from favorites`}
                                                aria-pressed="true"
                                                title="Remove from Favorites"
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

                                            <button
                                                type="button"
                                                className="favorites-find-button"
                                                onClick={() =>
                                                    findInMenu(dish)
                                                }
                                            >
                                                Find in Menu
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="menu-empty-message" role="status">
                            You haven't saved any favorite dishes yet.
                            Explore our menu and tap the heart to save one.
                        </p>
                    )}
                </div>
            </section>
        </>
    );
}
