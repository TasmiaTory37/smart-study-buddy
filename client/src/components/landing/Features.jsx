import { motion } from "framer-motion";
import {
  FiUploadCloud,
  FiFileText,
  FiHelpCircle,
  FiMessageCircle,
  FiBarChart2,
  FiZap,
  FiArrowUpRight,
} from "react-icons/fi";

const features = [
  {
    icon: FiUploadCloud,
    title: "Smart Material Input",
    description:
      "Upload your study materials and let Smart Study Buddy turn them into a structured learning experience.",
    tag: "Input",
    iconBg: "bg-[#6C63FF]/10",
    iconColor: "text-[#8B83FF]",
  },
  {
    icon: FiFileText,
    title: "AI-Powered Summary",
    description:
      "Get concise summaries that highlight the most important concepts from your study material.",
    tag: "Understand",
    iconBg: "bg-[#A855F7]/10",
    iconColor: "text-[#C084FC]",
  },
  {
    icon: FiHelpCircle,
    title: "Interactive Quiz",
    description:
      "Practice what you learned with automatically generated questions based on your material.",
    tag: "Practice",
    iconBg: "bg-[#00D1FF]/10",
    iconColor: "text-[#22D3EE]",
  },
  {
    icon: FiMessageCircle,
    title: "Explain My Mistake",
    description:
      "Understand exactly why your answer was wrong and learn the concept behind the mistake.",
    tag: "Learn",
    iconBg: "bg-[#6C63FF]/10",
    iconColor: "text-[#8B83FF]",
    featured: true,
  },
  {
    icon: FiBarChart2,
    title: "Progress Tracking",
    description:
      "Track your quiz performance and see how your learning improves over time.",
    tag: "Progress",
    iconBg: "bg-[#A855F7]/10",
    iconColor: "text-[#C084FC]",
  },
  {
    icon: FiZap,
    title: "Personalized Learning",
    description:
      "Study at your own pace with learning experiences designed around your goals.",
    tag: "Personalize",
    iconBg: "bg-[#00D1FF]/10",
    iconColor: "text-[#22D3EE]",
  },
];

const Features = () => {
  return (
    <section
      id="features"
      className="relative overflow-hidden bg-[#0B0F19] py-24 sm:py-28 lg:py-32"
    >
      {/* Background Glows */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#6C63FF]/5 blur-[130px]" />

      <div className="pointer-events-none absolute -right-40 bottom-20 h-96 w-96 rounded-full bg-[#00D1FF]/5 blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">

        {/* ================= SECTION HEADING ================= */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          {/* Label */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#6C63FF]/20 bg-[#6C63FF]/10 px-4 py-2">
            <span className="h-2 w-2 rounded-full bg-[#00D1FF] shadow-[0_0_10px_#00D1FF]" />

            <span className="text-sm font-medium text-[#B8B4FF]">
              Everything You Need to Learn Better
            </span>
          </div>

          {/* Heading */}
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Powerful Tools for{" "}
            <span className="bg-gradient-to-r from-[#6C63FF] via-[#A855F7] to-[#00D1FF] bg-clip-text text-transparent">
              Smarter Learning
            </span>
          </h2>

          {/* Description */}
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-gray-400 sm:text-lg">
            Everything you need to understand your material, practice
            effectively, and learn from your mistakes.
          </p>
        </motion.div>

        {/* ================= FEATURE GRID ================= */}
        <div className="mt-16 grid gap-5 md:grid-cols-2 lg:mt-20 lg:grid-cols-3">

          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.08,
                }}
                className="group"
              >
                <div
                  className={`relative h-full overflow-hidden rounded-3xl border p-7 transition-all duration-300 sm:p-8 ${
                    feature.featured
                      ? "border-[#6C63FF]/30 bg-gradient-to-br from-[#6C63FF]/10 via-[#A855F7]/5 to-white/[0.02] shadow-xl shadow-[#6C63FF]/5"
                      : "border-white/10 bg-white/[0.025] hover:-translate-y-1.5 hover:border-white/20 hover:bg-white/[0.04]"
                  }`}
                >
                  {/* Featured Glow */}
                  {feature.featured && (
                    <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-[#6C63FF]/10 blur-[80px]" />
                  )}

                  {/* Top */}
                  <div className="relative flex items-start justify-between">

                    {/* Icon */}
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl ${feature.iconBg} ${feature.iconColor} transition-transform duration-300 group-hover:scale-105`}
                    >
                      <Icon size={27} strokeWidth={1.7} />
                    </div>

                    {/* Tag */}
                    <span className="rounded-full border border-white/5 bg-white/[0.03] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.15em] text-gray-500">
                      {feature.tag}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="relative mt-7">

                    <h3 className="text-xl font-semibold text-white sm:text-2xl">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-gray-500">
                      {feature.description}
                    </p>
                  </div>

                  {/* Bottom */}
                  <div className="relative mt-8 flex items-center justify-between border-t border-white/5 pt-5">

                    <span className="text-xs font-medium text-gray-600 transition-colors duration-300 group-hover:text-gray-400">
                      Smart Study Buddy
                    </span>

                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-gray-600 transition-all duration-300 group-hover:border-[#6C63FF]/30 group-hover:bg-[#6C63FF]/10 group-hover:text-[#A8A2FF]">
                      <FiArrowUpRight size={15} />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}

        </div>

        {/* ================= MISTAKE EXPLANATION HIGHLIGHT ================= */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="relative mt-6 overflow-hidden rounded-3xl border border-[#6C63FF]/20 bg-gradient-to-br from-[#6C63FF]/10 via-[#A855F7]/5 to-[#00D1FF]/5 p-7 sm:p-10 lg:p-12"
        >
          {/* Glow */}
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#6C63FF]/10 blur-[100px]" />

          <div className="relative grid items-center gap-10 lg:grid-cols-2">

            {/* Left */}
            <div>
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6C63FF]/10 text-[#9B94FF]">
                <FiMessageCircle size={28} />
              </div>

              <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#8B83FF]">
                Learn From Every Mistake
              </p>

              <h3 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
                Don&apos;t just know that you&apos;re wrong.
                <br />

                <span className="text-[#B8B4FF]">
                  Understand why.
                </span>
              </h3>

              <p className="mt-5 max-w-lg text-sm leading-7 text-gray-400">
                When you answer incorrectly, Smart Study Buddy explains the
                mistake and helps you understand the concept behind it.
              </p>
            </div>

            {/* Right - Mock Explanation */}
            <div className="relative">
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="rounded-2xl border border-white/10 bg-[#0B0F19]/70 p-5 shadow-2xl backdrop-blur-xl"
              >
                {/* Question */}
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-600">
                    Your Answer
                  </p>

                  <p className="mt-2 text-sm font-medium text-white">
                    What is the main purpose of a CSS class?
                  </p>

                  <div className="mt-3 rounded-xl border border-red-500/10 bg-red-500/5 px-4 py-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">
                        To create HTML structure
                      </span>

                      <span className="text-xs font-semibold text-red-400">
                        Incorrect
                      </span>
                    </div>
                  </div>
                </div>

                {/* Explanation */}
                <div className="mt-5 rounded-xl border border-[#6C63FF]/15 bg-[#6C63FF]/5 p-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#6C63FF]/10 text-[#A8A2FF]">
                      ✦
                    </span>

                    <span className="text-xs font-semibold text-[#A8A2FF]">
                      AI Explanation
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-gray-400">
                    CSS classes are used to apply styles to one or more HTML
                    elements. HTML provides the structure, while CSS controls
                    how that structure looks.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Features;