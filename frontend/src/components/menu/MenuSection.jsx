
import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";
import { supabase } from "../../services/supabase";
import "./MenuSection.css";

export default function MenuSection() {
    const [categories, setCategories] = useState([]);
    const [dishes, setDishes] = useState([]);
    const [activeCategory, setActiveCategory] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedDish, setSelectedDish] = useState(null);
    const [shareMessage, setShareMessage] = useState("");

    const [favorites, setFavorites] = useState(() => {
        try {
            const saved = localStorage.getItem(
                "whole-steakhouse-favorites"
            );
            const parsed = saved ? JSON.parse(saved) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load menu and subscribe to Supabase Realtime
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

    // Open dish details from a shared URL
    useEffect(() => {
        if (!dishes.length) return;

        const params = new URLSearchParams(window.location.search);
        const sharedDishId = params.get("dish");

        if (!sharedDishId) return;

        const dish = dishes.find(
            (item) => String(item.id) === sharedDishId
        );

        if (dish) {
            setSelectedDish(dish);
        }
    }, [dishes]);

    // Save favorites automatically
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

    // Close popup with Escape
    useEffect(() => {
        if (!selectedDish) return;

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setSelectedDish(null);
                setShareMessage("");
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [selectedDish]);

    // Filter menu by category and search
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

    // Toggle favorite
    const toggleFavorite = (dishId) => {
        setFavorites((currentFavorites) =>
            currentFavorites.includes(dishId)
                ? currentFavorites.filter((id) => id !== dishId)
                : [...currentFavorites, dishId]
        );
    };

    // Find favorite in main menu
    const findInMenu = (dish) => {
        setActiveCategory("all");
        setSearchQuery("");
        setSelectedDish(null);
        setShareMessage("");

        window.setTimeout(() => {
            document
                .getElementById(`menu-dish-${dish.id}`)
                ?.scrollIntoView({
                    behavior: "smooth",
                    block: "center",
                });
        }, 150);
    };

    // Open dish details
    const openDishDetails = (dish) => {
        setSelectedDish(dish);
        setShareMessage("");
    };

    // Close dish details
    const closeDishDetails = () => {
        setSelectedDish(null);
        setShareMessage("");
    };

    // Share dish
    const shareDish = async (dish) => {
        const shareUrl = new URL(window.location.href);
        shareUrl.searchParams.set("dish", dish.id);

        const shareData = {
            title: `${dish.name} | Whole Steakhouse`,
            text: `Check out ${dish.name} at Whole Steakhouse!`,
            url: shareUrl.toString(),
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
                setShareMessage("Thanks for sharing!");
            } else {
                await navigator.clipboard.writeText(shareUrl.toString());
                setShareMessage("Dish link copied!");
            }
        } catch (err) {
            if (err.name === "AbortError") return;

            try {
                await navigator.clipboard.writeText(shareUrl.toString());
                setShareMessage("Dish link copied!");
            } catch {
                setShareMessage("Unable to share this dish.");
            }
        }
    };

    return (
        <>
            {/* Main Menu */}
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

                    {/* Search */}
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

                    {/* Category Filters */}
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

                    {/* Menu Content */}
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
                                        onClick={() =>
                                            openDishDetails(dish)
                                        }
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(event) => {
                                            if (
                                                event.target.closest("button")
                                            ) {
                                                return;
                                            }

                                            if (
                                                event.key === "Enter" ||
                                                event.key === " "
                                            ) {
                                                event.preventDefault();
                                                openDishDetails(dish);
                                            }
                                        }}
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
                                                onClick={(event) => {
                                                    event.stopPropagation();
                                                    toggleFavorite(favoriteId);
                                                }}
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

            {/* Favorites Section */}
            <section className="favorites-section" id="favorites">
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

            {/* Dish Details Modal */}
            {selectedDish && (
                <div
                    className="dish-modal-overlay"
                    onClick={closeDishDetails}
                >
                    <div
                        className="dish-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="dish-modal-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="dish-modal-close"
                            onClick={closeDishDetails}
                            aria-label="Close dish details"
                        >
                            &times;
                        </button>

                        {selectedDish.image_url && (
                            <img
                                src={selectedDish.image_url}
                                alt={selectedDish.name}
                                className="dish-modal-image"
                            />
                        )}

                        <div className="dish-modal-content">
                            <span className="menu-food-category">
                                {selectedDish.category?.name || "Menu"}
                            </span>

                            <h2 id="dish-modal-title">
                                {selectedDish.name}
                            </h2>

                            <p>
                                {selectedDish.description ||
                                    "No description available."}
                            </p>

                            <button
                                type="button"
                                className="favorites-find-button"
                                onClick={() =>
                                    toggleFavorite(
                                        selectedDish.legacy_id ??
                                        selectedDish.id
                                    )
                                }
                            >
                                {favorites.includes(
                                    selectedDish.legacy_id ?? selectedDish.id
                                )
                                    ? "Remove from Favorites"
                                    : "Add to Favorites"}
                            </button>

                            {/* Share Dish */}
                            <button
                                type="button"
                                className="favorites-find-button"
                                onClick={() => shareDish(selectedDish)}
                            >
                                Share Dish
                            </button>

                            {shareMessage && (
                                <p
                                    className="dish-share-message"
                                    role="status"
                                >
                                    {shareMessage}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
