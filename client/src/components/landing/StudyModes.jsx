import { motion } from "framer-motion";
import {
  FiBookOpen,
  FiTarget,
  FiMic,
  FiArrowUpRight,
} from "react-icons/fi";

const studyModes = [
  {
    icon: FiBookOpen,
    number: "01",
    title: "Normal Study",
    subtitle: "Understand the topic",
    description:
      "Get clear and concise explanations that make your study material easier to understand.",
    features: ["Clear explanations", "Key concepts", "Easy to understand"],
    iconBg: "bg-[#6C63FF]/10",
    iconColor: "text-[#8B83FF]",
  },
  {
    icon: FiTarget,
    number: "02",
    title: "Exam Mode",
    subtitle: "Focus on what matters",
    description:
      "Review important concepts and practice focused questions for efficient exam preparation.",
    features: ["Important concepts", "Focused practice", "Exam preparation"],
    iconBg: "bg-[#A855F7]/10",
    iconColor: "text-[#C084FC]",
    featured: true,
  },
  {
    icon: FiMic,
    number: "03",
    title: "Viva Mode",
    subtitle: "Prepare to answer",
    description:
      "Practice concise answers and prepare yourself for viva and oral examination.",
    features: ["Concise answers", "Quick revision", "Viva preparation"],
    iconBg: "bg-[#00D1FF]/10",
    iconColor: "text-[#22D3EE]",
  },
];

const StudyModes = () => {
  return (
    <section
      id="study-modes"
      className="
        relative
        overflow-hidden
        bg-[var(--bg-primary)]
        py-24
        transition-colors
        duration-300
        sm:py-28
        lg:py-32
      "
    >
      {/* =====================================================
          BACKGROUND GLOW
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
          bg-[#6C63FF]/[0.05]
          blur-[140px]
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          -left-40
          top-1/3
          h-72
          w-72
          rounded-full
          bg-[#A855F7]/[0.04]
          blur-[120px]
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          -right-40
          bottom-1/4
          h-72
          w-72
          rounded-full
          bg-[#00D1FF]/[0.04]
          blur-[120px]
        "
      />

      {/* =====================================================
          CONTAINER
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
            SECTION HEADING
        ================================================== */}

        <motion.div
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
          {/* Label */}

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
              mb-5
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-[#6C63FF]/20
              bg-[#6C63FF]/[0.07]
              px-4
              py-2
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
                h-2
                w-2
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
              Personalized Learning
            </span>
          </motion.div>

          {/* Heading */}

          <h2
            className="
              text-3xl
              font-bold
              tracking-tight
              text-[var(--text-primary)]
              sm:text-4xl
              lg:text-5xl
            "
          >
            Study{" "}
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
              Your Way
            </span>
          </h2>

          {/* Description */}

          <p
            className="
              mx-auto
              mt-5
              max-w-xl
              text-sm
              leading-6
              text-[var(--text-muted)]
              sm:text-base
              sm:leading-7
            "
          >
            Choose the learning mode that matches what you need to
            accomplish.
          </p>
        </motion.div>

        {/* =================================================
            STUDY MODE CARDS
        ================================================== */}

        <div
          className="
            mt-14
            grid
            gap-5
            sm:mt-16
            lg:grid-cols-3
            lg:gap-6
          "
        >
          {studyModes.map((mode, index) => {
            const Icon = mode.icon;

            return (
              <motion.div
                key={mode.title}
                initial={{
                  opacity: 0,
                  y: 35,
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
                  duration: 0.55,
                  delay: index * 0.12,
                  ease: "easeOut",
                }}
                className="group"
              >
                {/* =================================================
                    CARD
                ================================================== */}

                <div
                  className={`
                    relative
                    h-full
                    overflow-hidden
                    rounded-3xl
                    border
                    p-7
                    transition-all
                    duration-300
                    sm:p-8

                    ${
                      mode.featured
                        ? `
                          border-[#6C63FF]/30
                          bg-gradient-to-b
                          from-[#6C63FF]/[0.10]
                          to-[var(--bg-card)]
                          shadow-xl
                          shadow-[#6C63FF]/[0.06]
                        `
                        : `
                          border-[var(--border-color)]
                          bg-[var(--bg-card)]
                          hover:-translate-y-2
                          hover:border-[#6C63FF]/20
                          hover:bg-[var(--bg-card-hover)]
                        `
                    }
                  `}
                >
                  {/* =================================================
                      FEATURED GLOW
                  ================================================== */}

                  {mode.featured && (
                    <>
                      <div
                        className="
                          pointer-events-none
                          absolute
                          -right-20
                          -top-20
                          h-48
                          w-48
                          rounded-full
                          bg-[#6C63FF]/10
                          blur-[70px]
                        "
                      />

                      <div
                        className="
                          pointer-events-none
                          absolute
                          -bottom-20
                          -left-20
                          h-40
                          w-40
                          rounded-full
                          bg-[#A855F7]/10
                          blur-[70px]
                        "
                      />
                    </>
                  )}

                  {/* =================================================
                      TOP ROW
                  ================================================== */}

                  <div
                    className="
                      relative
                      flex
                      items-start
                      justify-between
                    "
                  >
                    {/* Icon */}

                    <motion.div
                      whileHover={{
                        scale: 1.06,
                        rotate: 2,
                      }}
                      transition={{
                        duration: 0.25,
                      }}
                      className={`
                        flex
                        h-14
                        w-14
                        items-center
                        justify-center
                        rounded-2xl
                        ${mode.iconBg}
                        ${mode.iconColor}
                        transition-transform
                        duration-300
                      `}
                    >
                      <Icon
                        size={27}
                        strokeWidth={1.7}
                      />
                    </motion.div>

                    {/* Number */}

                    <span
                      className="
                        text-xs
                        font-semibold
                        tracking-[0.2em]
                        text-[var(--text-muted)]
                        opacity-60
                      "
                    >
                      {mode.number}
                    </span>
                  </div>

                  {/* =================================================
                      CONTENT
                  ================================================== */}

                  <div className="relative mt-8">
                    <h3
                      className="
                        text-2xl
                        font-semibold
                        text-[var(--text-primary)]
                      "
                    >
                      {mode.title}
                    </h3>

                    <p
                      className="
                        mt-2
                        text-sm
                        font-medium
                        text-[#8B83FF]
                      "
                    >
                      {mode.subtitle}
                    </p>

                    <p
                      className="
                        mt-4
                        text-sm
                        leading-6
                        text-[var(--text-muted)]
                      "
                    >
                      {mode.description}
                    </p>
                  </div>

                  {/* =================================================
                      FEATURES
                  ================================================== */}

                  <div
                    className="
                      relative
                      mt-7
                      space-y-3
                      border-t
                      border-[var(--border-color)]
                      pt-6
                    "
                  >
                    {mode.features.map((feature) => (
                      <div
                        key={feature}
                        className="
                          flex
                          items-center
                          gap-3
                        "
                      >
                        <span
                          className="
                            flex
                            h-5
                            w-5
                            shrink-0
                            items-center
                            justify-center
                            rounded-full
                            bg-[#6C63FF]/10
                            text-[10px]
                            font-semibold
                            text-[#8B83FF]
                          "
                        >
                          ✓
                        </span>

                        <span
                          className="
                            text-sm
                            text-[var(--text-secondary)]
                          "
                        >
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* =================================================
                      BOTTOM ACTION
                  ================================================== */}

                  <div
                    className="
                      relative
                      mt-8
                      flex
                      items-center
                      justify-between
                    "
                  >
                    <span
                      className="
                        text-sm
                        font-medium
                        text-[var(--text-muted)]
                        transition-colors
                        duration-300
                        group-hover:text-[var(--text-secondary)]
                      "
                    >
                      Explore mode
                    </span>

                    <motion.div
                      whileHover={{
                        x: 2,
                        y: -2,
                      }}
                      transition={{
                        duration: 0.2,
                      }}
                      className="
                        flex
                        h-9
                        w-9
                        items-center
                        justify-center
                        rounded-full
                        border
                        border-[var(--border-color)]
                        text-[var(--text-muted)]
                        transition-all
                        duration-300
                        group-hover:border-[#6C63FF]/30
                        group-hover:bg-[#6C63FF]/10
                        group-hover:text-[#8B83FF]
                      "
                    >
                      <FiArrowUpRight size={17} />
                    </motion.div>
                  </div>

                  {/* =================================================
                      HOVER ACCENT
                  ================================================== */}

                  <div
                    className={`
                      absolute
                      bottom-0
                      left-0
                      h-px
                      w-0
                      bg-gradient-to-r
                      ${mode.featured
                        ? "from-[#6C63FF] via-[#A855F7] to-[#00D1FF]"
                        : "from-[#6C63FF] to-[#00D1FF]"
                      }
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

        {/* =================================================
            BOTTOM MESSAGE
        ================================================== */}

        <motion.div
          initial={{
            opacity: 0,
            y: 20,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
          }}
          transition={{
            duration: 0.6,
            delay: 0.4,
          }}
          className="
            mx-auto
            mt-12
            max-w-2xl
            text-center
          "
        >
          <p
            className="
              text-sm
              leading-6
              text-[var(--text-muted)]
            "
          >
            Whether you want to understand a topic, prepare for an exam,
            or practice for a viva, choose the mode that fits your goal.
          </p>
        </motion.div>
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
          h-20
          w-full
          bg-gradient-to-t
          from-[var(--bg-primary)]
          to-transparent
        "
      />
    </section>
  );
};

export default StudyModes;