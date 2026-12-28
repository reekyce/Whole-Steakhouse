
import "./AdminPage.css";

export default function AdminPage({ title, description }) {
    return (
        <section className="admin-page">
            <div className="admin-page-heading">
                <div>
                    <span className="admin-page-eyebrow">
                        WHOLE STEAKHOUSE
                    </span>
                    <h1>{title}</h1>
                    <p>{description}</p>
                </div>
            </div>

            <div className="admin-welcome-card">
                <div className="admin-welcome-icon">WS</div>

                <div>
                    <h2>{title === "Overview" ? "Welcome to your dashboard" : `${title} workspace`}</h2>
                    <p>
                        {title === "Overview"
                            ? "Your restaurant management workspace is ready. Dashboard information will be connected to your Supabase database in the next development steps."
                            : `The ${title.toLowerCase()} section is ready for development. Its management features will be added in the upcoming steps.`}
                    </p>
                </div>
            </div>
        </section>
    );
}
