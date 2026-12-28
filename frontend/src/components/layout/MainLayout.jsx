
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function MainLayout({ children }) {
    return (
        <div className="website-layout">
            <Navbar />

            <main className="website-main">
                {children}
            </main>

            <Footer />
        </div>
    );
}
