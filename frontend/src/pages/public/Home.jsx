import Hero from "../../components/layout/Hero";
import PopularFood from "../../components/menu/PopularFood";
import MenuSection from "../../components/menu/MenuSection";

export default function Home() {
    return (
        <>
            <Hero />
            <PopularFood />
            <MenuSection />
        </>
    );
}