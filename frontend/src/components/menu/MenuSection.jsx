
import { useState } from "react";
import "./MenuSection.css";

const categories = [
    "All",
    "Steak",
    "BBQ",
    "Chicken",
    "Seafood",
    "Sides",
    "Desserts",
];

const dishes = [
    {
        id: 1,
        name: "Grilled Ribeye Steak",
        category: "Steak",
        description: "Juicy ribeye seared over open fire.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 2,
        name: "Premium Beef Tenderloin",
        category: "Steak",
        description: "Tender beef grilled with house seasoning.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 3,
        name: "BBQ Pork Ribs",
        category: "BBQ",
        description: "Slow-cooked ribs with smoky house sauce.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 4,
        name: "Smoky BBQ Beef",
        category: "BBQ",
        description: "Smoky grilled beef with our special BBQ glaze.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 5,
        name: "Flame Grilled Chicken",
        category: "Chicken",
        description: "Juicy chicken with a golden grilled finish.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 6,
        name: "Herb Roasted Chicken",
        category: "Chicken",
        description: "Roasted chicken with garlic and fresh herbs.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 7,
        name: "Grilled Garlic Prawns",
        category: "Seafood",
        description: "Fresh prawns grilled with garlic butter.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 8,
        name: "Grilled Salmon",
        category: "Seafood",
        description: "Fresh salmon with a light lemon glaze.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 9,
        name: "Crispy French Fries",
        category: "Sides",
        description: "Golden fries served hot and crispy.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 10,
        name: "Fresh Garden Salad",
        category: "Sides",
        description: "Fresh greens with our house dressing.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 11,
        name: "Chocolate Cake",
        category: "Desserts",
        description: "Rich chocolate cake with a soft center.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 12,
        name: "Vanilla Ice Cream",
        category: "Desserts",
        description: "Creamy vanilla ice cream served chilled.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 13,
        name: "Grilled Lamb Chops",
        category: "Steak",
        description: "Tender lamb chops grilled with fresh herbs.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 14,
        name: "Seafood Platter",
        category: "Seafood",
        description: "A selection of fresh seafood favorites.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=900&q=85",
    },
];

export default function MenuSection() {
    const [activeCategory, setActiveCategory] = useState("All");
    const [favorites, setFavorites] = useState([]);

    const filteredDishes =
        activeCategory === "All"
            ? dishes
            : dishes.filter((dish) => dish.category === activeCategory);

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

                <div className="menu-category-filters" aria-label="Filter menu by category">
                    {categories.map((category) => (
                        <button
                            key={category}
                            type="button"
                            className={`menu-filter-button ${
                                activeCategory === category ? "active" : ""
                            }`}
                            onClick={() => setActiveCategory(category)}
                            aria-pressed={activeCategory === category}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                {filteredDishes.length > 0 ? (
                    <div className="menu-food-grid">
                        {filteredDishes.map((dish) => {
                            const isFavorite = favorites.includes(dish.id);

                            return (
                                <article className="menu-food-card" key={dish.id}>
                                    <div className="menu-food-image">
                                        <img
                                            src={dish.image}
                                            alt={dish.name}
                                            loading="lazy"
                                        />

                                        <button
                                            type="button"
                                            className={`menu-favorite-button ${
                                                isFavorite ? "is-favorite" : ""
                                            }`}
                                            onClick={() => toggleFavorite(dish.id)}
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
                                            {dish.category}
                                        </span>

                                        <h3>{dish.name}</h3>

                                        <p>{dish.description}</p>

                                        <span className="menu-food-price">
                                            {dish.price}
                                        </span>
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
