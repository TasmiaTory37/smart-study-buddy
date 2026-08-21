import { motion } from "framer-motion";

const SectionHeading = ({
  eyebrow,
  title,
  highlight,
  description,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="mx-auto max-w-2xl text-center"
    >
      {eyebrow && (
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#6C63FF]/20 bg-[#6C63FF]/10 px-4 py-2">
          <span className="h-2 w-2 rounded-full bg-[#00D1FF] shadow-[0_0_10px_#00D1FF]" />

          <span className="text-xs font-medium text-[#B8B4FF] sm:text-sm">
            {eyebrow}
          </span>
        </div>
      )}

      <h2 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
        {title}{" "}
        {highlight && (
          <span className="bg-gradient-to-r from-[#6C63FF] via-[#A855F7] to-[#00D1FF] bg-clip-text text-transparent">
            {highlight}
          </span>
        )}
      </h2>

      {description && (
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-400 sm:text-base lg:text-lg">
          {description}
        </p>
      )}
    </motion.div>
  );
};

export default SectionHeading;