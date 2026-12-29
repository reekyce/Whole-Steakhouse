
import Hero from "../../components/layout/Hero";
import PopularFood from "../../components/menu/PopularFood";
import MenuSection from "../../components/menu/MenuSection";
import BookingSection from "../../components/booking/BookingSection";
import ReviewsSection from "../../components/reviews/ReviewsSection";

export default function Home() {
    return (
        <>
            <Hero />
            <PopularFood />
            <MenuSection />
            <BookingSection />
            <ReviewsSection />
        </>
    );
}
