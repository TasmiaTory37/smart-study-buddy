import { motion } from "framer-motion";

const flowItems = [
  {
    icon: "📄",
    title: "Study Material",
    description: "Upload your notes or PDF",
    iconClass: "bg-[#6C63FF]/10",
  },
  {
    icon: "✨",
    title: "AI Processing",
    description: "Understanding your material...",
    iconClass: "bg-gradient-to-br from-[#6C63FF] to-[#00D1FF]",
    active: true,
  },
  {
    icon: "📝",
    title: "Smart Summary",
    description: "Key concepts made simple",
    iconClass: "bg-[#A855F7]/10",
  },
  {
    icon: "❓",
    title: "Interactive Quiz",
    description: "Practice what you learned",
    iconClass: "bg-[#00D1FF]/10",
  },
];

const HeroAnimation = () => {
  return (
    <motion.div
      className="relative z-10 w-full max-w-md"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.8,
        ease: "easeOut",
      }}
    >
      {/* =====================================================
          FLOATING CARD
      ====================================================== */}

      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="
          rounded-3xl
          border
          border-[var(--border-color)]
          bg-[var(--bg-card)]
          p-4
          shadow-2xl
          shadow-black/10
          backdrop-blur-xl
          transition-colors
          duration-300
          sm:p-6
        "
      >
        {/* =================================================
            HEADER
        ================================================== */}

        <div className="mb-5 flex items-center justify-between sm:mb-6">
          <div>
            <p
              className="
                text-[10px]
                font-medium
                uppercase
                tracking-[0.2em]
                text-[#6C63FF]
                sm:text-xs
              "
            >
              AI Study Flow
            </p>

            <h3
              className="
                mt-1
                text-base
                font-semibold
                text-[var(--text-primary)]
                sm:text-lg
              "
            >
              Learn smarter
            </h3>
          </div>

          {/* AI Icon */}

          <motion.div
            animate={{
              rotate: [0, 8, -8, 0],
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-xl
              bg-gradient-to-br
              from-[#6C63FF]
              to-[#00D1FF]
              text-base
              text-white
              shadow-lg
              shadow-[#6C63FF]/20
              sm:h-10
              sm:w-10
              sm:text-lg
            "
          >
            ✦
          </motion.div>
        </div>

        {/* =================================================
            STUDY FLOW
        ================================================== */}

        <div className="space-y-2.5 sm:space-y-3">
          {flowItems.map((item, index) => (
            <div key={item.title}>
              {/* Flow Card */}

              <motion.div
                initial={{
                  opacity: 0,
                  x: 25,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                transition={{
                  duration: 0.5,
                  delay: 0.3 + index * 0.15,
                  ease: "easeOut",
                }}
                className={`
                  flex
                  items-center
                  gap-3
                  rounded-2xl
                  border
                  p-3
                  transition-all
                  duration-300
                  sm:gap-4
                  sm:p-4

                  ${
                    item.active
                      ? `
                        border-[#6C63FF]/20
                        bg-[#6C63FF]/[0.08]
                        `
                      : `
                        border-[var(--border-color)]
                        bg-[var(--bg-card)]
                        hover:bg-[var(--bg-card-hover)]
                        `
                  }
                `}
              >
                {/* =================================================
                    ICON
                ================================================== */}

                <motion.div
                  animate={
                    item.active
                      ? {
                          scale: [1, 1.08, 1],
                        }
                      : {}
                  }
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className={`
                    flex
                    h-10
                    w-10
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    text-lg
                    sm:h-11
                    sm:w-11
                    sm:text-xl
                    ${item.iconClass}
                  `}
                >
                  {item.icon}
                </motion.div>

                {/* =================================================
                    CONTENT
                ================================================== */}

                <div className="min-w-0">
                  <p
                    className="
                      truncate
                      text-xs
                      font-semibold
                      text-[var(--text-primary)]
                      sm:text-sm
                    "
                  >
                    {item.title}
                  </p>

                  <p
                    className={`
                      mt-1
                      truncate
                      text-[10px]
                      sm:text-xs
                      ${
                        item.active
                          ? "text-[#6C63FF]"
                          : "text-[var(--text-muted)]"
                      }
                    `}
                  >
                    {item.description}
                  </p>
                </div>

                {/* =================================================
                    ACTIVE INDICATOR
                ================================================== */}

                {item.active && (
                  <motion.span
                    animate={{
                      opacity: [0.4, 1, 0.4],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                    }}
                    className="
                      ml-auto
                      h-1.5
                      w-1.5
                      shrink-0
                      rounded-full
                      bg-[#00D1FF]
                      shadow-[0_0_10px_#00D1FF]
                    "
                  />
                )}
              </motion.div>

              {/* =================================================
                  CONNECTOR
              ================================================== */}

              {index < flowItems.length - 1 && (
                <div
                  className="
                    relative
                    ml-8
                    h-4
                    w-px
                    overflow-hidden
                    sm:ml-9
                  "
                >
                  {/* Background Line */}

                  <div
                    className="
                      absolute
                      inset-0
                      bg-[var(--border-color)]
                    "
                  />

                  {/* Animated Line */}

                  <motion.div
                    initial={{
                      y: "-100%",
                    }}
                    animate={{
                      y: "100%",
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      repeatDelay: 0.5,
                      ease: "linear",
                      delay: index * 0.25,
                    }}
                    className="
                      absolute
                      left-0
                      top-0
                      h-1/2
                      w-full
                      bg-gradient-to-b
                      from-[#6C63FF]
                      to-[#00D1FF]
                    "
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* =====================================================
            BOTTOM STATUS
        ====================================================== */}

        <div
          className="
            mt-5
            flex
            items-center
            justify-between
            rounded-xl
            border
            border-[#00D1FF]/10
            bg-[#00D1FF]/[0.04]
            px-3
            py-2.5
            sm:mt-6
            sm:px-4
          "
        >
          <div className="flex items-center gap-2">
            <motion.span
              animate={{
                opacity: [0.4, 1, 0.4],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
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
                text-[10px]
                font-medium
                text-[var(--text-muted)]
                sm:text-xs
              "
            >
              Your learning journey
            </span>
          </div>

          <span
            className="
              text-[10px]
              font-semibold
              text-[#00AFCF]
              sm:text-xs
            "
          >
            Active
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default HeroAnimation;