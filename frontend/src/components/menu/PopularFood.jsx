
import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";
import { supabase } from "../../services/supabase";
import "./PopularFood.css";

export default function PopularFood() {
    console.log("PopularFood component mounted");

    const [foods, setFoods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let mounted = true;

        async function loadPopularFood() {
            try {
                setError("");

                const data = await apiRequest("/api/menu");

                if (!mounted) return;

                const featuredDishes = (data.menu || []).filter(
                    (dish) => dish.is_featured
                );

                setFoods(featuredDishes);

                console.log("Popular Food data refreshed:", {
                    featuredDishes: featuredDishes.length,
                });
            } catch (err) {
                if (mounted) {
                    console.error("Popular Food loading error:", err);
                    setError(
                        err.message || "Unable to load popular dishes."
                    );
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        }

        loadPopularFood();

        const channel = supabase
            .channel("public-popular-food")
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "menu_items",
                },
                (payload) => {
                    console.log("POPULAR FOOD MENU EVENT RECEIVED:", payload);
                    loadPopularFood();
                }
            )
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "categories",
                },
                (payload) => {
                    console.log("POPULAR FOOD CATEGORY EVENT RECEIVED:", payload);
                    loadPopularFood();
                }
            )
            .subscribe((status, err) => {
                console.log("PopularFood Realtime status:", status);

                if (err) {
                    console.error("PopularFood Realtime error:", err);
                }
            });

        return () => {
            mounted = false;
            supabase.removeChannel(channel);
        };
    }, []);

    if (!loading && !error && foods.length === 0) {
        return null;
    }

    return (
        <section className="popular-food" id="popular-food">
            <div className="popular-food-container">
                <header className="popular-food-header">
                    <span className="popular-food-eyebrow">
                        From our buffet
                    </span>

                    <h2>Popular Food</h2>

                    <p>
                        Discover some of our favorite dishes from the kitchen.
                    </p>
                </header>

                {loading ? (
                    <p className="popular-food-message" role="status">
                        Loading popular dishes...
                    </p>
                ) : error ? (
                    <p className="popular-food-message" role="alert">
                        {error}
                    </p>
                ) : (
                    <div className="popular-food-grid">
                        {foods.map((food) => (
                            <article
                                className="popular-food-card"
                                key={food.id}
                            >
                                <div className="popular-food-image">
                                    {food.image_url && (
                                        <img
                                            src={food.image_url}
                                            alt={food.name}
                                            loading="lazy"
                                        />
                                    )}
                                </div>

                                <div className="popular-food-content">
                                    <h3>{food.name}</h3>
                                    <p>{food.description}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
