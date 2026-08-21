import { motion } from "framer-motion";
import {
  FiBookOpen,
  FiCheckCircle,
  FiClock,
  FiTrendingUp,
} from "react-icons/fi";

const experiences = [
  {
    icon: FiBookOpen,
    title: "Understand Faster",
    description:
      "Turn complex study material into concise, easy-to-understand concepts.",
  },
  {
    icon: FiCheckCircle,
    title: "Practice With Purpose",
    description:
      "Generate quizzes from your own material and test what you actually learned.",
  },
  {
    icon: FiClock,
    title: "Study Efficiently",
    description:
      "Choose the mode that matches your goal and focus on what matters most.",
  },
  {
    icon: FiTrendingUp,
    title: "Improve Continuously",
    description:
      "Review your mistakes and use feedback to strengthen your understanding.",
  },
];

const StudentExperience = () => {
  return (
    <section className="relative overflow-hidden bg-[#0B0F19] py-24 sm:py-28 lg:py-32">
      {/* Glow */}
      <div className="pointer-events-none absolute -left-32 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-[#A855F7]/5 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl"
        >
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#8B83FF]">
            A Better Study Experience
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Less confusion.
            <br />

            <span className="bg-gradient-to-r from-[#6C63FF] to-[#00D1FF] bg-clip-text text-transparent">
              More understanding.
            </span>
          </h2>

          <p className="mt-5 max-w-xl text-base leading-7 text-gray-400">
            Smart Study Buddy is designed to make the learning process more
            focused, interactive, and easier to improve.
          </p>
        </motion.div>

        {/* Experience Grid */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {experiences.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.1,
                }}
                className="group rounded-3xl border border-white/10 bg-white/[0.025] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#6C63FF]/20 hover:bg-white/[0.04]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#6C63FF]/10 text-[#8B83FF] transition-transform duration-300 group-hover:scale-110">
                  <Icon size={23} />
                </div>

                <h3 className="mt-6 text-lg font-semibold text-white">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-gray-500">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default StudentExperience;