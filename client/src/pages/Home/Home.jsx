import Navbar from "../../components/landing/Navbar";
import Hero from "../../components/landing/Hero";
import HowItWorks from "../../components/landing/HowItWorks";
import StudyModes from "../../components/landing/StudyModes";
// import Features from "../../components/landing/Features";
import Stats from "../../components/landing/Stats";
// import StudentExperience from "../../components/landing/StudentExperience";
import CTA from "../../components/landing/CTA";
import Footer from "../../components/landing/Footer";

const Home = () => {
  return (
    <div className="min-h-screen bg-[#0B0F19]">
      <Navbar />

      <main>
        <Hero />
        <Stats />

        {/* <HowItWorks /> */}

        <StudyModes />
        <HowItWorks />

        {/* <Features /> */}

        {/* <Stats /> */}

        {/* <StudentExperience /> */}

        <CTA />
      </main>

      <Footer />
    </div>
  );
};

export default Home;