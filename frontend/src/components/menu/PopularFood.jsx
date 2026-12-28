
import "./PopularFood.css";

const foods = [
    {
        id: 1,
        name: "Grilled Ribeye Steak",
        description: "Juicy ribeye seared over open fire.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=900&q=85",
        alt: "Grilled ribeye steak",
    },
    {
        id: 2,
        name: "BBQ Pork Ribs",
        description: "Slow-cooked ribs with smoky house sauce.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85",
        alt: "BBQ pork ribs",
    },
    {
        id: 3,
        name: "Fresh Fruit Platter",
        description: "Seasonal fruit, cut fresh and served chilled.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=900&q=85",
        alt: "Fresh seasonal fruit platter",
    },
    {
        id: 4,
        name: "Dessert Selection",
        description: "Sweet treats to finish your buffet.",
        price: "$[price]",
        image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=85",
        alt: "Dessert selection",
    },
];

export default function PopularFood() {
    return (
        <section className="popular-food" id="popular-food">
            <div className="popular-food-container">
                <header className="popular-food-header">
                    <span className="popular-food-eyebrow">
                        From our buffet
                    </span>

                    <h2>Popular Food</h2>

                    <p>
                        A few guest favorites, from the grill to the dessert table.
                    </p>
                </header>

                <div className="popular-food-grid">
                    {foods.map((food) => (
                        <article className="popular-food-card" key={food.id}>
                            <div className="popular-food-image">
                                <img
                                    src={food.image}
                                    alt={food.alt}
                                    loading="lazy"
                                />
                            </div>

                            <div className="popular-food-content">
                                <h3>{food.name}</h3>
                                <p>{food.description}</p>
                                <span className="popular-food-price">
                                    {food.price}
                                </span>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
