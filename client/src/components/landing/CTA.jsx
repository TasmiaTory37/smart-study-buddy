import { motion } from "framer-motion";
import { FiArrowRight, FiStar } from "react-icons/fi";

const CTA = () => {
  return (
    <section
      className="
        relative
        overflow-hidden
        bg-[var(--bg-primary)]
        px-6
        py-24
        transition-colors
        duration-300
        sm:py-28
        lg:py-32
      "
    >
      {/* =====================================================
          BACKGROUND GLOWS
      ====================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          left-1/2
          top-1/2
          h-[500px]
          w-[500px]
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
          bg-[#6C63FF]/10
          blur-[140px]
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          left-1/4
          top-1/2
          h-40
          w-40
          rounded-full
          bg-[#A855F7]/10
          blur-[100px]
        "
      />

      {/* =====================================================
          CONTAINER
      ====================================================== */}

      <div className="relative z-10 mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="
            relative
            overflow-hidden
            rounded-[2rem]
            border
            border-[var(--border-color)]
            bg-[var(--bg-card)]
            px-6
            py-14
            text-center
            shadow-2xl
            shadow-black/10
            backdrop-blur-xl
            transition-all
            duration-300
            sm:px-10
            sm:py-16
            lg:px-16
            lg:py-20
          "
        >
          {/* =================================================
              INNER GRADIENT
          ================================================== */}

          <div
            className="
              pointer-events-none
              absolute
              inset-0
              bg-gradient-to-br
              from-[#6C63FF]/10
              via-transparent
              to-[#00D1FF]/[0.04]
            "
          />

          {/* Inner Glow */}

          <div
            className="
              pointer-events-none
              absolute
              left-1/2
              top-0
              h-40
              w-72
              -translate-x-1/2
              rounded-full
              bg-[#6C63FF]/10
              blur-[80px]
            "
          />

          {/* =================================================
              CONTENT
          ================================================== */}

          <div className="relative z-10">
            {/* Icon */}

            <motion.div
              animate={{
                y: [0, -5, 0],
                rotate: [0, 3, -3, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="
                relative
                mx-auto
                flex
                h-14
                w-14
                items-center
                justify-center
                rounded-2xl
                bg-gradient-to-br
                from-[#6C63FF]
                to-[#00D1FF]
                text-white
                shadow-xl
                shadow-[#6C63FF]/20
              "
            >
              <FiStar size={25} />
            </motion.div>

            {/* Small Label */}

            <p
              className="
                relative
                mt-7
                text-sm
                font-medium
                uppercase
                tracking-[0.18em]
                text-[#6C63FF]
              "
            >
              Your smarter study journey starts here
            </p>

            {/* Heading */}

            <h2
              className="
                relative
                mx-auto
                mt-4
                max-w-3xl
                text-3xl
                font-bold
                tracking-tight
                text-[var(--text-primary)]
                sm:text-4xl
                lg:text-5xl
              "
            >
              Stop just studying.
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
                Start understanding.
              </span>
            </h2>

            {/* Description */}

            <p
              className="
                relative
                mx-auto
                mt-5
                max-w-2xl
                text-base
                leading-7
                text-[var(--text-muted)]
                sm:text-lg
              "
            >
              Turn your study materials into summaries, quizzes, and
              meaningful feedback with your AI study partner.
            </p>

            {/* =================================================
                CTA BUTTONS
            ================================================== */}

            <div
              className="
                relative
                mt-9
                flex
                flex-col
                items-center
                justify-center
                gap-4
                sm:flex-row
              "
            >
              {/* Primary CTA */}

              <a
                href="/register"
                className="
                  group
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  bg-[var(--primary)]
                  px-7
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
                href="/login"
                className="
                  inline-flex
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--border-color)]
                  bg-[var(--bg-card)]
                  px-7
                  py-3.5
                  text-sm
                  font-semibold
                  text-[var(--text-secondary)]
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:bg-[var(--bg-card-hover)]
                  hover:text-[var(--text-primary)]
                "
              >
                I already have an account
              </a>
            </div>

            {/* Supporting Text */}

            <p
              className="
                relative
                mt-6
                text-xs
                text-[var(--text-muted)]
              "
            >
              Learn at your own pace. Your way.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTA;