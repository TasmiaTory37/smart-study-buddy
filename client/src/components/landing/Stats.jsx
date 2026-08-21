import { motion } from "framer-motion";
import {
  FiLayers,
  FiCpu,
  FiMessageSquare,
  FiUserCheck,
} from "react-icons/fi";

const stats = [
  {
    icon: FiLayers,
    value: "3",
    label: "Study Modes",
    description: "Normal, Exam & Viva",
    accent: "from-[#6C63FF] to-[#8B83FF]",
  },
  {
    icon: FiCpu,
    value: "AI",
    label: "Powered Learning",
    description: "Summaries & quizzes",
    accent: "from-[#8B83FF] to-[#00D1FF]",
  },
  {
    icon: FiMessageSquare,
    value: "1:1",
    label: "Mistake Guidance",
    description: "Understand your errors",
    accent: "from-[#A855F7] to-[#6C63FF]",
  },
  {
    icon: FiUserCheck,
    value: "You",
    label: "At the Center",
    description: "Learn at your own pace",
    accent: "from-[#00D1FF] to-[#6C63FF]",
  },
];

const Stats = () => {
  return (
    <section
      className="
        relative
        overflow-hidden
        bg-[var(--bg-primary)]
        py-20
        transition-colors
        duration-300
        sm:py-24
        lg:py-28
      "
    >
      {/* =====================================================
          BACKGROUND GLOWS
      ====================================================== */}

      {/* Center Glow */}

      <div
        className="
          pointer-events-none
          absolute
          left-1/2
          top-1/2
          h-[420px]
          w-[420px]
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
          bg-[#6C63FF]/[0.06]
          blur-[140px]
        "
      />

      {/* Left Glow */}

      <div
        className="
          pointer-events-none
          absolute
          -left-40
          top-1/2
          h-72
          w-72
          -translate-y-1/2
          rounded-full
          bg-[#A855F7]/[0.05]
          blur-[120px]
        "
      />

      {/* Right Glow */}

      <div
        className="
          pointer-events-none
          absolute
          -right-40
          top-1/3
          h-72
          w-72
          rounded-full
          bg-[#00D1FF]/[0.05]
          blur-[120px]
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
          max-w-7xl
          px-5
          sm:px-6
          lg:px-8
        "
      >
        {/* =================================================
            HEADING
        ================================================== */}

        <motion.div
          initial={{
            opacity: 0,
            y: 24,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
            amount: 0.3,
          }}
          transition={{
            duration: 0.6,
            ease: "easeOut",
          }}
          className="
            mx-auto
            max-w-2xl
            text-center
          "
        >
          {/* Eyebrow */}

          <motion.div
            initial={{
              opacity: 0,
              scale: 0.95,
            }}
            whileInView={{
              opacity: 1,
              scale: 1,
            }}
            viewport={{
              once: true,
            }}
            transition={{
              duration: 0.5,
            }}
            className="
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-[#6C63FF]/20
              bg-[#6C63FF]/[0.07]
              px-3.5
              py-1.5
            "
          >
            <motion.span
              animate={{
                opacity: [0.4, 1, 0.4],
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
                shadow-[0_0_8px_#00D1FF]
              "
            />

            <span
              className="
                text-[11px]
                font-semibold
                uppercase
                tracking-[0.18em]
                text-[#6C63FF]
                sm:text-xs
              "
            >
              Built Around You
            </span>
          </motion.div>

          {/* Heading */}

          <h2
            className="
              mt-5
              text-3xl
              font-bold
              tracking-tight
              text-[var(--text-primary)]
              sm:text-4xl
              lg:text-[42px]
              lg:leading-tight
            "
          >
            Everything you need to{" "}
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
              study smarter.
            </span>
          </h2>

          {/* Description */}

          <p
            className="
              mx-auto
              mt-4
              max-w-xl
              text-sm
              leading-6
              text-[var(--text-muted)]
              sm:text-base
              sm:leading-7
            "
          >
            A focused learning experience designed to help you
            understand, practice, and improve without making studying
            complicated.
          </p>
        </motion.div>

        {/* =================================================
            STATS GRID
        ================================================== */}

        <div className="relative mt-12 sm:mt-14 lg:mt-16">
          {/* Desktop Connecting Line */}

          <div
            className="
              pointer-events-none
              absolute
              left-[12.5%]
              right-[12.5%]
              top-12
              hidden
              h-px
              bg-gradient-to-r
              from-transparent
              via-[#6C63FF]/30
              to-transparent
              lg:block
            "
          />

          <div
            className="
              grid
              gap-4
              sm:grid-cols-2
              lg:grid-cols-4
              lg:gap-0
            "
          >
            {stats.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <motion.div
                  key={stat.label}
                  initial={{
                    opacity: 0,
                    y: 25,
                  }}
                  whileInView={{
                    opacity: 1,
                    y: 0,
                  }}
                  viewport={{
                    once: true,
                    amount: 0.2,
                  }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.08,
                    ease: "easeOut",
                  }}
                  className="group relative"
                >
                  {/* =================================================
                      STAT CARD
                  ================================================== */}

                  <div
                    className={`
                      relative
                      h-full
                      overflow-hidden
                      rounded-2xl
                      border
                      border-[var(--border-color)]
                      bg-[var(--bg-card)]
                      p-5
                      shadow-sm
                      transition-all
                      duration-300
                      hover:-translate-y-1
                      hover:border-[#6C63FF]/20
                      hover:bg-[var(--bg-card-hover)]
                      sm:p-6

                      lg:rounded-none
                      lg:border-b-0
                      lg:border-t-0
                      lg:border-l-0
                      lg:bg-transparent
                      lg:p-7

                      ${
                        index === stats.length - 1
                          ? "lg:border-r-0"
                          : "lg:border-r lg:border-[var(--border-color)]"
                      }
                    `}
                  >
                    {/* Hover Glow */}

                    <div
                      className={`
                        pointer-events-none
                        absolute
                        -right-10
                        -top-10
                        h-28
                        w-28
                        rounded-full
                        bg-gradient-to-br
                        ${stat.accent}
                        opacity-0
                        blur-3xl
                        transition-opacity
                        duration-500
                        group-hover:opacity-20
                      `}
                    />

                    {/* =================================================
                        ICON
                    ================================================== */}

                    <div
                      className={`
                        relative
                        flex
                        h-11
                        w-11
                        items-center
                        justify-center
                        rounded-xl
                        border
                        border-[var(--border-color)]
                        bg-[var(--bg-card-hover)]
                        text-[var(--text-secondary)]
                        transition-all
                        duration-300
                        group-hover:scale-105
                        group-hover:text-[var(--text-primary)]
                      `}
                    >
                      <Icon
                        size={20}
                        strokeWidth={1.8}
                      />
                    </div>

                    {/* =================================================
                        VALUE
                    ================================================== */}

                    <div className="relative mt-6">
                      <span
                        className={`
                          bg-gradient-to-r
                          ${stat.accent}
                          bg-clip-text
                          text-3xl
                          font-bold
                          tracking-tight
                          text-transparent
                          sm:text-4xl
                        `}
                      >
                        {stat.value}
                      </span>
                    </div>

                    {/* =================================================
                        LABEL
                    ================================================== */}

                    <h3
                      className="
                        relative
                        mt-3
                        text-sm
                        font-semibold
                        text-[var(--text-primary)]
                        sm:text-[15px]
                      "
                    >
                      {stat.label}
                    </h3>

                    {/* =================================================
                        DESCRIPTION
                    ================================================== */}

                    <p
                      className="
                        relative
                        mt-1.5
                        max-w-[190px]
                        text-xs
                        leading-5
                        text-[var(--text-muted)]
                        sm:text-[13px]
                      "
                    >
                      {stat.description}
                    </p>

                    {/* =================================================
                        BOTTOM ACCENT
                    ================================================== */}

                    <div
                      className={`
                        absolute
                        bottom-0
                        left-0
                        h-px
                        w-0
                        bg-gradient-to-r
                        ${stat.accent}
                        transition-all
                        duration-500
                        group-hover:w-full
                      `}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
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
          h-16
          w-full
          bg-gradient-to-t
          from-[var(--bg-primary)]
          to-transparent
        "
      />
    </section>
  );
};

export default Stats;