import Hero from "../components/Hero";
import { FeaturedTrips } from "../components/FeaturedTrips";
import WhyChooseUs from "../components/WhyChooseUs";
import SpecialSections from "../components/SpecialSections";
import GlobalTraveler from "../components/InternationalPresence";
import HomeCTA from "../components/HomeCTA";
import TripCalendar from "@/components/TripCalendar";

const Home = () => {
  return (
    <main className="overflow-x-hidden bg-white">
      <Hero />
      {/* Monthly calendar showing upcoming scheduled trips */}
      <TripCalendar />
      <FeaturedTrips />
      <SpecialSections />
      <WhyChooseUs />
      <GlobalTraveler />
      <HomeCTA />
    </main>
  );
};

export default Home;
