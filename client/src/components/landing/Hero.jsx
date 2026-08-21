import { motion } from "framer-motion";
import { FiArrowRight, FiPlay } from "react-icons/fi";
import HeroAnimation from "./HeroAnimation";

const Hero = () => {
  return (
    <section
      className="
        relative
        min-h-screen
        overflow-hidden
        bg-[var(--bg-primary)]
        pt-[72px]
        transition-colors
        duration-300
        lg:pt-20
      "
    >
      {/* =====================================================
          BACKGROUND GLOWS
      ====================================================== */}

      {/* Center Purple Glow */}
      <div
        className="
          pointer-events-none
          absolute
          left-1/2
          top-1/4
          h-72
          w-72
          -translate-x-1/2
          rounded-full
          bg-[#6C63FF]/10
          blur-[110px]
          sm:h-96
          sm:w-96
        "
      />

      {/* Right Cyan Glow */}
      <div
        className="
          pointer-events-none
          absolute
          -right-32
          top-40
          h-72
          w-72
          rounded-full
          bg-[#00D1FF]/10
          blur-[120px]
          sm:-right-40
          sm:h-96
          sm:w-96
        "
      />

      {/* Left Purple Glow */}
      <div
        className="
          pointer-events-none
          absolute
          -left-32
          bottom-20
          h-72
          w-72
          rounded-full
          bg-[#A855F7]/10
          blur-[120px]
          sm:-left-40
          sm:h-96
          sm:w-96
        "
      />

      {/* =====================================================
          MAIN CONTAINER
      ====================================================== */}

      <div
        className="
          relative
          z-10
          mx-auto
          flex
          min-h-[calc(100vh-72px)]
          max-w-7xl
          items-center
          px-5
          py-14
          sm:px-6
          sm:py-16
          lg:min-h-[calc(100vh-80px)]
          lg:px-8
          lg:py-20
        "
      >
        <div
          className="
            grid
            w-full
            items-center
            gap-14
            lg:grid-cols-2
            lg:gap-12
            xl:gap-20
          "
        >
          {/* =================================================
              LEFT CONTENT
          ================================================== */}

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              ease: "easeOut",
            }}
            className="
              max-w-2xl
              text-center
              lg:text-left
            "
          >
            {/* =================================================
                EYEBROW
            ================================================== */}

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.15,
                duration: 0.5,
                ease: "easeOut",
              }}
              className="
                mx-auto
                mb-6
                inline-flex
                items-center
                gap-2
                rounded-full
                border
                border-[#6C63FF]/20
                bg-[#6C63FF]/[0.07]
                px-3.5
                py-2
                lg:mx-0
              "
            >
              {/* Status Dot */}

              <motion.span
                animate={{
                  opacity: [0.5, 1, 0.5],
                  scale: [0.9, 1.1, 0.9],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="
                  h-1.5
                  w-1.5
                  rounded-full
                  bg-[#00D1FF]
                  shadow-[0_0_10px_#00D1FF]
                "
              />

              <span
                className="
                  text-xs
                  font-medium
                  text-[#6C63FF]
                  sm:text-sm
                "
              >
                Your AI Study Partner
              </span>
            </motion.div>

            {/* =================================================
                HEADING
            ================================================== */}

            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.25,
                duration: 0.6,
                ease: "easeOut",
              }}
              className="
                text-[2.7rem]
                font-bold
                leading-[1.05]
                tracking-tight
                text-[var(--text-primary)]
                sm:text-5xl
                md:text-6xl
                lg:text-6xl
                xl:text-7xl
              "
            >
              Study Smarter.
              <br />

              <span
                className="
                  bg-gradient-to-r
                  from-[#6C63FF]
                  via-[#A855F7]
                  to-[#00D1FF]
                  bg-clip-text
                  text-transparent
                "
              >
                Not Harder.
              </span>
            </motion.h1>

            {/* =================================================
                DESCRIPTION
            ================================================== */}

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.4,
                duration: 0.6,
                ease: "easeOut",
              }}
              className="
                mx-auto
                mt-6
                max-w-xl
                text-sm
                leading-6
                text-[var(--text-muted)]
                sm:mt-7
                sm:text-base
                sm:leading-7
                lg:mx-0
                lg:text-lg
              "
            >
              Turn your study materials into AI-powered summaries,
              interactive quizzes, and intelligent feedback that helps
              you understand and improve.
            </motion.p>

            {/* =================================================
                CTA BUTTONS
            ================================================== */}

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.5,
                duration: 0.6,
                ease: "easeOut",
              }}
              className="
                mt-8
                flex
                flex-col
                gap-3
                sm:mt-9
                sm:flex-row
                sm:justify-center
                lg:justify-start
              "
            >
              {/* Primary CTA */}

              <a
                href="/register"
                className="
                  group
                  inline-flex
                  w-full
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  bg-[var(--primary)]
                  px-6
                  py-3.5
                  text-sm
                  font-semibold
                  text-white
                  shadow-xl
                  shadow-[#6C63FF]/20
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:bg-[var(--primary-hover)]
                  hover:shadow-[#6C63FF]/30
                  sm:w-auto
                "
              >
                Start Learning

                <FiArrowRight
                  size={18}
                  className="
                    transition-transform
                    duration-300
                    group-hover:translate-x-1
                  "
                />
              </a>

              {/* Secondary CTA */}

              <a
                href="#how-it-works"
                className="
                  group
                  inline-flex
                  w-full
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-[var(--border-color)]
                  bg-[var(--bg-card)]
                  px-6
                  py-3.5
                  text-sm
                  font-semibold
                  text-[var(--text-secondary)]
                  backdrop-blur-sm
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:bg-[var(--bg-card-hover)]
                  hover:text-[var(--text-primary)]
                  sm:w-auto
                "
              >
                <FiPlay
                  size={15}
                  className="
                    transition-transform
                    duration-300
                    group-hover:scale-110
                  "
                />

                See How It Works
              </a>
            </motion.div>

            {/* =================================================
                SUPPORTING POINTS
            ================================================== */}

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                delay: 0.65,
                duration: 0.6,
              }}
              className="
                mt-7
                flex
                flex-wrap
                items-center
                justify-center
                gap-x-5
                gap-y-2.5
                text-xs
                text-[var(--text-muted)]
                sm:mt-8
                sm:text-sm
                lg:justify-start
              "
            >
              <span className="flex items-center gap-2">
                <span
                  className="
                    font-semibold
                    text-[#00AFCF]
                  "
                >
                  ✓
                </span>

                AI-powered learning
              </span>

              <span className="flex items-center gap-2">
                <span
                  className="
                    font-semibold
                    text-[#00AFCF]
                  "
                >
                  ✓
                </span>

                Personalized practice
              </span>
            </motion.div>
          </motion.div>

          {/* =================================================
              RIGHT SIDE — HERO ANIMATION
          ================================================== */}

          <motion.div
            initial={{
              opacity: 0,
              scale: 0.95,
              x: 20,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              x: 0,
            }}
            transition={{
              duration: 0.8,
              delay: 0.15,
              ease: "easeOut",
            }}
            className="
              relative
              flex
              min-h-[420px]
              items-center
              justify-center
              sm:min-h-[500px]
              lg:min-h-[560px]
            "
          >
            {/* Main Glow */}

            <div
              className="
                pointer-events-none
                absolute
                h-64
                w-64
                rounded-full
                bg-[#6C63FF]/15
                blur-[100px]
                sm:h-80
                sm:w-80
              "
            />

            {/* Floating Decorative Dot */}

            <motion.div
              animate={{
                y: [0, -10, 0],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="
                absolute
                right-[8%]
                top-[12%]
                hidden
                h-2
                w-2
                rounded-full
                bg-[#00D1FF]
                shadow-[0_0_15px_#00D1FF]
                sm:block
              "
            />

            {/* Hero Animation Component */}

            <HeroAnimation />
          </motion.div>
        </div>
      </div>

      {/* =====================================================
          BOTTOM FADE
      ====================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          bottom-0
          left-0
          h-24
          w-full
          bg-gradient-to-t
          from-[var(--bg-primary)]
          to-transparent
        "
      />
    </section>
  );
};

export default Hero;