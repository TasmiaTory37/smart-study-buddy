import { motion } from "framer-motion";
import {
  FiUploadCloud,
  FiCpu,
  FiEdit3,
  FiTrendingUp,
  FiFileText,
  FiHelpCircle,
  FiMessageCircle,
  FiTarget,
} from "react-icons/fi";

const steps = [
  {
    number: "01",
    icon: FiUploadCloud,
    title: "Upload Your Material",
    description:
      "Upload your notes, PDFs, or study materials and let Smart Study Buddy understand what you need to learn.",
  },
  {
    number: "02",
    icon: FiCpu,
    title: "AI Understands",
    description:
      "Our AI analyzes your material and turns complex information into simple, structured learning content.",
  },
  {
    number: "03",
    icon: FiEdit3,
    title: "Practice & Learn",
    description:
      "Generate summaries, quizzes, and practice questions based on the material you are studying.",
  },
  {
    number: "04",
    icon: FiTrendingUp,
    title: "Improve",
    description:
      "Review your mistakes, understand your weak areas, and improve your performance with personalized guidance.",
  },
];

const features = [
  {
    icon: FiFileText,
    title: "AI-Powered Summary",
    description:
      "Turn lengthy study materials into clear and easy-to-understand summaries.",
  },
  {
    icon: FiHelpCircle,
    title: "Smart Quiz Generation",
    description:
      "Create practice questions from your own study materials to test your understanding.",
  },
  {
    icon: FiMessageCircle,
    title: "Mistake Guidance",
    description:
      "Understand why your answer was wrong instead of simply seeing the correct answer.",
  },
  {
    icon: FiTarget,
    title: "Personalized Practice",
    description:
      "Focus on the areas that need more attention and practice at your own pace.",
  },
];

const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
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
          BACKGROUND GLOWS
      ====================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          left-[-180px]
          top-1/3
          h-96
          w-96
          rounded-full
          bg-[#6C63FF]/10
          blur-[140px]
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          bottom-10
          right-[-180px]
          h-96
          w-96
          rounded-full
          bg-[#00D1FF]/10
          blur-[140px]
        "
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
        {/* =====================================================
            HEADER
        ====================================================== */}

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          {/* Label */}

          <span
            className="
              inline-flex
              items-center
              rounded-full
              border
              border-[#6C63FF]/20
              bg-[#6C63FF]/10
              px-4
              py-2
              text-xs
              font-semibold
              uppercase
              tracking-[0.18em]
              text-[#A8A2FF]
            "
          >
            How It Works
          </span>

          {/* Heading */}

          <h2
            className="
              mt-5
              text-3xl
              font-bold
              tracking-tight
              text-[var(--text-primary)]
              transition-colors
              duration-300
              sm:text-4xl
              lg:text-5xl
            "
          >
            From study material to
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
              {" "}
              smarter learning.
            </span>
          </h2>

          {/* Description */}

          <p
            className="
              mx-auto
              mt-5
              max-w-xl
              text-base
              leading-7
              text-[var(--text-muted)]
              transition-colors
              duration-300
              sm:text-lg
            "
          >
            Smart Study Buddy transforms your study materials into
            personalized learning experiences that help you understand,
            practice, and improve.
          </p>
        </motion.div>

        {/* =====================================================
            STEPS
        ====================================================== */}

        <div className="relative mt-16 lg:mt-20">
          {/* Connecting Line - Desktop */}

          <div
            className="
              pointer-events-none
              absolute
              left-[12.5%]
              right-[12.5%]
              top-[48px]
              hidden
              h-px
              bg-gradient-to-r
              from-[#6C63FF]/10
              via-[#6C63FF]/50
              to-[#00D1FF]/10
              lg:block
            "
          />

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.1,
                  }}
                  className="group relative"
                >
                  {/* Number + Icon */}

                  <div className="relative z-10 flex items-center justify-center">
                    <div
                      className="
                        flex
                        h-24
                        w-24
                        items-center
                        justify-center
                        rounded-3xl
                        border
                        border-[var(--border-color)]
                        bg-[var(--bg-secondary)]
                        shadow-xl
                        shadow-black/10
                        transition-all
                        duration-300
                        group-hover:-translate-y-1
                        group-hover:border-[#6C63FF]/40
                        group-hover:shadow-[#6C63FF]/10
                      "
                    >
                      <div
                        className="
                          flex
                          h-14
                          w-14
                          items-center
                          justify-center
                          rounded-2xl
                          bg-gradient-to-br
                          from-[#6C63FF]/20
                          to-[#00D1FF]/10
                          text-[#9B94FF]
                          transition-all
                          duration-300
                          group-hover:from-[#6C63FF]/30
                          group-hover:to-[#00D1FF]/20
                          group-hover:text-white
                        "
                      >
                        <Icon size={25} />
                      </div>
                    </div>

                    {/* Step Number */}

                    <span
                      className="
                        absolute
                        -right-1
                        -top-2
                        flex
                        h-7
                        w-7
                        items-center
                        justify-center
                        rounded-full
                        border
                        border-[#6C63FF]/20
                        bg-[var(--bg-primary)]
                        text-[10px]
                        font-bold
                        text-[#8B83FF]
                        transition-colors
                        duration-300
                      "
                    >
                      {step.number}
                    </span>
                  </div>

                  {/* Text */}

                  <div className="mt-7 text-center">
                    <h3
                      className="
                        text-base
                        font-semibold
                        text-[var(--text-primary)]
                        transition-colors
                        duration-300
                      "
                    >
                      {step.title}
                    </h3>

                    <p
                      className="
                        mt-3
                        text-sm
                        leading-6
                        text-[var(--text-muted)]
                        transition-colors
                        duration-300
                      "
                    >
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* =====================================================
            FEATURES
        ====================================================== */}

        <div
          id="features"
          className="scroll-mt-24"
        >
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="
              mt-24
              border-t
              border-[var(--border-color)]
              pt-20
              transition-colors
              duration-300
              sm:mt-28
              sm:pt-24
            "
          >
            <div className="grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
              {/* =================================================
                  LEFT CONTENT
              ================================================== */}

              <div>
                <p
                  className="
                    text-sm
                    font-semibold
                    uppercase
                    tracking-[0.18em]
                    text-[#8B83FF]
                  "
                >
                  Built for smarter studying
                </p>

                <h3
                  className="
                    mt-4
                    text-3xl
                    font-bold
                    tracking-tight
                    text-[var(--text-primary)]
                    transition-colors
                    duration-300
                    sm:text-4xl
                  "
                >
                  Everything you need
                  <span
                    className="
                      bg-gradient-to-r
                      from-[#6C63FF]
                      to-[#00D1FF]
                      bg-clip-text
                      text-transparent
                    "
                  >
                    {" "}
                    learn better.
                  </span>
                </h3>

                <p
                  className="
                    mt-5
                    max-w-lg
                    text-base
                    leading-7
                    text-[var(--text-muted)]
                    transition-colors
                    duration-300
                  "
                >
                  Instead of using multiple tools for different parts of your
                  study routine, Smart Study Buddy brings your learning
                  workflow together in one intelligent platform.
                </p>

                {/* Small Highlight */}

                <div
                  className="
                    mt-8
                    inline-flex
                    items-center
                    gap-3
                    rounded-2xl
                    border
                    border-[#6C63FF]/20
                    bg-[#6C63FF]/5
                    px-4
                    py-3
                  "
                >
                  <div
                    className="
                      flex
                      h-9
                      w-9
                      items-center
                      justify-center
                      rounded-xl
                      bg-[#6C63FF]/15
                      text-[#9B94FF]
                    "
                  >
                    <FiCpu size={18} />
                  </div>

                  <div>
                    <p
                      className="
                        text-xs
                        font-semibold
                        text-[var(--text-primary)]
                        transition-colors
                        duration-300
                      "
                    >
                      One intelligent study partner
                    </p>

                    <p
                      className="
                        mt-0.5
                        text-xs
                        text-[var(--text-muted)]
                        transition-colors
                        duration-300
                      "
                    >
                      Learn • Practice • Improve
                    </p>
                  </div>
                </div>
              </div>

              {/* =================================================
                  RIGHT FEATURE GRID
              ================================================== */}

              <div className="grid gap-4 sm:grid-cols-2">
                {features.map((feature, index) => {
                  const Icon = feature.icon;

                  return (
                    <motion.div
                      key={feature.title}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.45,
                        delay: index * 0.08,
                      }}
                      className="
                        group
                        rounded-2xl
                        border
                        border-[var(--border-color)]
                        bg-[var(--bg-card)]
                        p-6
                        transition-all
                        duration-300
                        hover:-translate-y-1
                        hover:border-[#6C63FF]/25
                        hover:bg-[var(--bg-card-hover)]
                      "
                    >
                      {/* Icon */}

                      <div
                        className="
                          flex
                          h-11
                          w-11
                          items-center
                          justify-center
                          rounded-xl
                          bg-gradient-to-br
                          from-[#6C63FF]/15
                          to-[#00D1FF]/10
                          text-[#9B94FF]
                          transition-all
                          duration-300
                          group-hover:from-[#6C63FF]/25
                          group-hover:to-[#00D1FF]/15
                          group-hover:text-white
                        "
                      >
                        <Icon size={20} />
                      </div>

                      {/* Feature Title */}

                      <h4
                        className="
                          mt-5
                          text-sm
                          font-semibold
                          text-[var(--text-primary)]
                          transition-colors
                          duration-300
                        "
                      >
                        {feature.title}
                      </h4>

                      {/* Feature Description */}

                      <p
                        className="
                          mt-2
                          text-sm
                          leading-6
                          text-[var(--text-muted)]
                          transition-colors
                          duration-300
                        "
                      >
                        {feature.description}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;