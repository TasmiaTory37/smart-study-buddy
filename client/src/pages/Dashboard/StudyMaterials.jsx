import { motion } from "framer-motion";
import {
  FiBookOpen,
  FiClock,
  FiFileText,
  FiFilter,
  FiMoreHorizontal,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiUploadCloud,
  FiZap,
} from "react-icons/fi";

const materials = [
  {
    id: 1,
    title: "Data Structures & Algorithms",
    description: "Trees, Graphs, Searching & Sorting",
    type: "PDF",
    size: "4.8 MB",
    progress: 68,
    lastStudied: "Today",
    status: "Ready",
    icon: "📘",
  },
  {
    id: 2,
    title: "React Advanced Concepts",
    description: "Hooks, Context API & Performance",
    type: "PDF",
    size: "3.2 MB",
    progress: 45,
    lastStudied: "Yesterday",
    status: "Ready",
    icon: "⚛️",
  },
  {
    id: 3,
    title: "Database Management System",
    description: "SQL, Normalization & Transactions",
    type: "PDF",
    size: "5.6 MB",
    progress: 32,
    lastStudied: "2 days ago",
    status: "AI Ready",
    icon: "🗄️",
  },
  {
    id: 4,
    title: "Computer Networks",
    description: "OSI Model, TCP/IP & Routing",
    type: "PDF",
    size: "6.1 MB",
    progress: 12,
    lastStudied: "5 days ago",
    status: "Ready",
    icon: "🌐",
  },
];

const StudyMaterials = () => {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">

      {/* =====================================================
          PAGE HEADER
      ====================================================== */}

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="
          relative
          overflow-hidden
          rounded-3xl
          border
          border-[var(--border-color)]
          bg-[var(--bg-card)]
          p-6
          sm:p-8
        "
      >
        {/* Background Glow */}

        <div
          className="
            pointer-events-none
            absolute
            -right-20
            -top-24
            h-72
            w-72
            rounded-full
            bg-[#6C63FF]/10
            blur-[100px]
          "
        />

        <div
          className="
            pointer-events-none
            absolute
            -bottom-24
            right-1/3
            h-60
            w-60
            rounded-full
            bg-[#00D1FF]/10
            blur-[100px]
          "
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">

          <div>

            {/* Label */}

            <div
              className="
                mb-4
                inline-flex
                items-center
                gap-2
                rounded-full
                border
                border-[#6C63FF]/20
                bg-[#6C63FF]/10
                px-3
                py-1.5
                text-xs
                font-medium
                text-[#9B94FF]
              "
            >
              <FiBookOpen size={13} />

              Your Learning Library
            </div>

            {/* Heading */}

            <h1
              className="
                text-3xl
                font-bold
                tracking-tight
                text-[var(--text-primary)]
                sm:text-4xl
              "
            >
              Study Materials
            </h1>

            <p
              className="
                mt-3
                max-w-2xl
                text-sm
                leading-6
                text-[var(--text-muted)]
                sm:text-base
              "
            >
              Organize your study materials, learn from your notes,
              and let AI turn them into interactive learning content.
            </p>

          </div>

          {/* Upload Button */}

          <button
            type="button"
            className="
              group
              inline-flex
              w-fit
              items-center
              gap-2
              rounded-xl
              bg-[var(--primary)]
              px-5
              py-3
              text-sm
              font-semibold
              text-white
              shadow-lg
              shadow-[var(--primary)]/20
              transition-all
              duration-300
              hover:-translate-y-0.5
              hover:bg-[var(--primary-hover)]
              hover:shadow-xl
            "
          >
            <FiPlus size={18} />

            Upload Material
          </button>

        </div>
      </motion.section>


      {/* =====================================================
          OVERVIEW STATS
      ====================================================== */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <MaterialStat
          icon={<FiFileText size={20} />}
          iconBg="bg-[#6C63FF]/10"
          iconColor="text-[#8B83FF]"
          label="Total Materials"
          value="24"
        />

        <MaterialStat
          icon={<FiBookOpen size={20} />}
          iconBg="bg-[#00D1FF]/10"
          iconColor="text-[#22D3EE]"
          label="Currently Studying"
          value="8"
        />

        <MaterialStat
          icon={<FiZap size={20} />}
          iconBg="bg-[#A855F7]/10"
          iconColor="text-[#C084FC]"
          label="AI Processed"
          value="19"
        />

        <MaterialStat
          icon={<FiClock size={20} />}
          iconBg="bg-emerald-500/10"
          iconColor="text-emerald-400"
          label="Study Time"
          value="18.5h"
        />

      </section>


      {/* =====================================================
          SEARCH + FILTER
      ====================================================== */}

      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="
          flex
          flex-col
          gap-3
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >

        {/* Search */}

        <div className="relative w-full sm:max-w-md">

          <FiSearch
            size={17}
            className="
              pointer-events-none
              absolute
              left-4
              top-1/2
              -translate-y-1/2
              text-[var(--text-muted)]
            "
          />

          <input
            type="text"
            placeholder="Search your materials..."
            className="
              h-11
              w-full
              rounded-xl
              border
              border-[var(--border-color)]
              bg-[var(--bg-card)]
              pl-11
              pr-4
              text-sm
              text-[var(--text-primary)]
              outline-none
              placeholder:text-[var(--text-muted)]
              transition-all
              duration-300
              focus:border-[var(--primary)]/40
              focus:ring-4
              focus:ring-[var(--primary)]/10
            "
          />

        </div>

        {/* Filters */}

        <div className="flex items-center gap-2">

          <button
            type="button"
            className="
              inline-flex
              h-11
              items-center
              gap-2
              rounded-xl
              border
              border-[var(--border-color)]
              bg-[var(--bg-card)]
              px-4
              text-sm
              font-medium
              text-[var(--text-secondary)]
              transition-all
              hover:bg-[var(--bg-card-hover)]
              hover:text-[var(--text-primary)]
            "
          >
            <FiFilter size={16} />

            <span>Filter</span>
          </button>

          <select
            className="
              h-11
              rounded-xl
              border
              border-[var(--border-color)]
              bg-[var(--bg-card)]
              px-3
              text-sm
              text-[var(--text-secondary)]
              outline-none
              transition
              focus:border-[var(--primary)]/40
            "
            defaultValue="recent"
          >
            <option value="recent">Recently added</option>
            <option value="oldest">Oldest first</option>
            <option value="progress">Progress</option>
            <option value="name">Name</option>
          </select>

        </div>

      </motion.section>


      {/* =====================================================
          MATERIALS HEADER
      ====================================================== */}

      <div className="flex items-center justify-between">

        <div>

          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Your Materials
          </h2>

          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Continue learning from where you left off.
          </p>

        </div>

        <span
          className="
            rounded-lg
            bg-[var(--primary)]/10
            px-2.5
            py-1
            text-xs
            font-semibold
            text-[var(--primary)]
          "
        >
          24 Materials
        </span>

      </div>


      {/* =====================================================
          MATERIAL GRID
      ====================================================== */}

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

        {materials.map((material, index) => (
          <MaterialCard
            key={material.id}
            material={material}
            index={index}
          />
        ))}

        {/* Upload New Material Card */}

        <motion.button
          type="button"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.4,
            delay: 0.4,
          }}
          className="
            group
            flex
            min-h-[280px]
            flex-col
            items-center
            justify-center
            rounded-2xl
            border
            border-dashed
            border-[var(--border-color)]
            bg-[var(--bg-card)]
            p-6
            text-center
            transition-all
            duration-300
            hover:border-[#6C63FF]/40
            hover:bg-[#6C63FF]/5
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
              bg-[#6C63FF]/10
              text-[#8B83FF]
              transition-all
              duration-300
              group-hover:scale-110
              group-hover:bg-[#6C63FF]/15
            "
          >
            <FiUploadCloud size={24} />
          </div>

          <h3 className="mt-5 text-sm font-semibold">
            Add new material
          </h3>

          <p className="mt-2 max-w-xs text-xs leading-5 text-[var(--text-muted)]">
            Upload your notes, PDFs or study documents and
            let AI help you understand them.
          </p>

          <span
            className="
              mt-4
              text-xs
              font-semibold
              text-[var(--primary)]
            "
          >
            Upload file →
          </span>

        </motion.button>

      </section>


      {/* =====================================================
          AI INFO BANNER
      ====================================================== */}

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="
          relative
          overflow-hidden
          rounded-3xl
          border
          border-[#6C63FF]/20
          bg-gradient-to-r
          from-[#6C63FF]/10
          via-[var(--bg-card)]
          to-[#00D1FF]/5
          p-6
          sm:p-7
        "
      >

        <div
          className="
            pointer-events-none
            absolute
            -right-16
            -top-16
            h-40
            w-40
            rounded-full
            bg-[#6C63FF]/15
            blur-[70px]
          "
        />

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center">

          <div
            className="
              flex
              h-12
              w-12
              shrink-0
              items-center
              justify-center
              rounded-2xl
              bg-gradient-to-br
              from-[#6C63FF]
              to-[#00D1FF]
              text-white
              shadow-lg
              shadow-[#6C63FF]/20
            "
          >
            <FiZap size={22} />
          </div>

          <div className="flex-1">

            <p className="text-sm font-bold">
              Turn your materials into active learning
            </p>

            <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
              AI can generate summaries, explanations, quizzes,
              and practice questions from your uploaded materials.
            </p>

          </div>

          <button
            type="button"
            className="
              inline-flex
              w-fit
              items-center
              gap-2
              rounded-xl
              border
              border-[var(--border-color)]
              bg-[var(--bg-card)]
              px-4
              py-2.5
              text-xs
              font-semibold
              transition-all
              hover:border-[#6C63FF]/30
              hover:bg-[var(--bg-card-hover)]
            "
          >
            Explore AI
          </button>

        </div>

      </motion.section>

    </div>
  );
};


/* =========================================================
   MATERIAL STAT
========================================================= */

const MaterialStat = ({
  icon,
  iconBg,
  iconColor,
  label,
  value,
}) => {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="
        rounded-2xl
        border
        border-[var(--border-color)]
        bg-[var(--bg-card)]
        p-5
      "
    >

      <div
        className={`
          flex
          h-10
          w-10
          items-center
          justify-center
          rounded-xl
          ${iconBg}
          ${iconColor}
        `}
      >
        {icon}
      </div>

      <p
        className="
          mt-4
          text-xs
          font-medium
          text-[var(--text-muted)]
        "
      >
        {label}
      </p>

      <p className="mt-1 text-2xl font-bold">
        {value}
      </p>

    </motion.div>
  );
};


/* =========================================================
   MATERIAL CARD
========================================================= */

const MaterialCard = ({ material, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.08,
      }}
      whileHover={{ y: -4 }}
      className="
        group
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-color)]
        bg-[var(--bg-card)]
        transition-shadow
        duration-300
        hover:shadow-xl
        hover:shadow-black/10
      "
    >

      {/* Card Top */}

      <div className="p-5">

        <div className="flex items-start justify-between gap-4">

          <div
            className="
              flex
              h-12
              w-12
              shrink-0
              items-center
              justify-center
              rounded-2xl
              bg-[var(--bg-primary)]
              text-xl
            "
          >
            {material.icon}
          </div>

          <button
            type="button"
            className="
              flex
              h-8
              w-8
              items-center
              justify-center
              rounded-lg
              text-[var(--text-muted)]
              transition
              hover:bg-[var(--bg-card-hover)]
              hover:text-[var(--text-primary)]
            "
          >
            <FiMoreHorizontal size={18} />
          </button>

        </div>

        <div className="mt-5">

          <h3
            className="
              truncate
              text-sm
              font-bold
              text-[var(--text-primary)]
            "
          >
            {material.title}
          </h3>

          <p
            className="
              mt-1
              truncate
              text-xs
              text-[var(--text-muted)]
            "
          >
            {material.description}
          </p>

        </div>

        {/* Meta */}

        <div className="mt-4 flex items-center gap-3">

          <span
            className="
              rounded-md
              bg-red-500/10
              px-2
              py-1
              text-[10px]
              font-bold
              text-red-400
            "
          >
            {material.type}
          </span>

          <span className="text-[10px] text-[var(--text-muted)]">
            {material.size}
          </span>

          <span className="ml-auto flex items-center gap-1 text-[10px] text-[var(--text-muted)]">
            <FiClock size={12} />
            {material.lastStudied}
          </span>

        </div>

      </div>


      {/* Progress */}

      <div
        className="
          border-t
          border-[var(--border-color)]
          px-5
          py-4
        "
      >

        <div className="flex items-center justify-between">

          <span className="text-[10px] text-[var(--text-muted)]">
            Learning progress
          </span>

          <span className="text-xs font-semibold text-[var(--primary)]">
            {material.progress}%
          </span>

        </div>

        <div
          className="
            mt-2
            h-1.5
            overflow-hidden
            rounded-full
            bg-[var(--border-color)]
          "
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${material.progress}%` }}
            transition={{
              duration: 0.8,
              delay: index * 0.08 + 0.2,
            }}
            className="
              h-full
              rounded-full
              bg-gradient-to-r
              from-[#6C63FF]
              to-[#00D1FF]
            "
          />
        </div>

        <div className="mt-3 flex items-center justify-between">

          <span className="flex items-center gap-1.5 text-[10px] text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {material.status}
          </span>

          <button
            type="button"
            className="
              text-xs
              font-semibold
              text-[var(--primary)]
              transition
              hover:text-[var(--primary-hover)]
            "
          >
            Continue →
          </button>

        </div>

      </div>

    </motion.div>
  );
};

export default StudyMaterials;