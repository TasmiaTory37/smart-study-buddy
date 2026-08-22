import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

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
  FiX,
  FiFile,
  FiCheckCircle,
  FiAlertCircle,
  FiTarget,
  FiMic,
} from "react-icons/fi";

import MaterialDetailsModal from "./MaterialDetailsModal";

/* =========================================================
   INITIAL MATERIALS
========================================================= */

const initialMaterials = [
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
    studyMode: "normal",
    fileUrl: null,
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
    studyMode: "normal",
    fileUrl: null,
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
    studyMode: "exam",
    fileUrl: null,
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
    studyMode: "viva",
    fileUrl: null,
  },
];

/* =========================================================
   STUDY MODE CONFIG
========================================================= */

const studyModes = [
  {
    id: "normal",
    title: "Normal Study",
    description: "Concise & clear summary",
    icon: <FiBookOpen size={18} />,
    iconBg: "bg-[#6C63FF]/10",
    iconColor: "text-[#8B83FF]",
    activeBorder: "border-[#6C63FF]/50",
    activeBg: "bg-[#6C63FF]/10",
    ring: "ring-[#6C63FF]/10",
  },
  {
    id: "exam",
    title: "Exam Mode",
    description: "Important exam-focused points",
    icon: <FiTarget size={18} />,
    iconBg: "bg-[#00D1FF]/10",
    iconColor: "text-[#22D3EE]",
    activeBorder: "border-[#00D1FF]/50",
    activeBg: "bg-[#00D1FF]/10",
    ring: "ring-[#00D1FF]/10",
  },
  {
    id: "viva",
    title: "Viva Mode",
    description: "Viva questions & key concepts",
    icon: <FiMic size={18} />,
    iconBg: "bg-[#A855F7]/10",
    iconColor: "text-[#C084FC]",
    activeBorder: "border-[#A855F7]/50",
    activeBg: "bg-[#A855F7]/10",
    ring: "ring-[#A855F7]/10",
  },
];

/* =========================================================
   MAIN COMPONENT
========================================================= */

const StudyMaterials = () => {
  const fileInputRef = useRef(null);

  const [materials, setMaterials] = useState(
    initialMaterials
  );

  const [search, setSearch] = useState("");

  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);

  const [materialTitle, setMaterialTitle] = useState("");

  const [materialDescription, setMaterialDescription] =
    useState("");

  const [studyMode, setStudyMode] = useState("normal");

  const [isDragging, setIsDragging] = useState(false);

  const [isUploading, setIsUploading] = useState(false);

  const [uploadProgress, setUploadProgress] = useState(0);

  const [uploadSuccess, setUploadSuccess] = useState(false);

  const [error, setError] = useState("");

  /* =====================================================
     NEW:
     SELECTED MATERIAL
  ====================================================== */

  const [selectedMaterial, setSelectedMaterial] =
    useState(null);

  /* =====================================================
     OPEN UPLOAD MODAL
  ====================================================== */

  const openUploadModal = () => {
    setIsUploadOpen(true);
    setError("");
    setUploadSuccess(false);
    setStudyMode("normal");
  };

  /* =====================================================
     CLOSE UPLOAD MODAL
  ====================================================== */

  const closeUploadModal = () => {
    if (isUploading) return;

    setIsUploadOpen(false);

    setSelectedFile(null);

    setMaterialTitle("");

    setMaterialDescription("");

    setStudyMode("normal");

    setUploadProgress(0);

    setUploadSuccess(false);

    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  /* =====================================================
     FILE VALIDATION
  ====================================================== */

  const validateFile = (file) => {
    if (!file) return false;

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    const allowedExtensions = [
      "pdf",
      "doc",
      "docx",
    ];

    const extension = file.name
      .split(".")
      .pop()
      .toLowerCase();

    if (
      !allowedTypes.includes(file.type) &&
      !allowedExtensions.includes(extension)
    ) {
      setError(
        "Only PDF, DOC, and DOCX files are supported."
      );

      return false;
    }

    const maxSize = 20 * 1024 * 1024;

    if (file.size > maxSize) {
      setError("File size must be less than 20 MB.");

      return false;
    }

    setError("");

    return true;
  };

  /* =====================================================
     SELECT FILE
  ====================================================== */

  const handleFileSelect = (file) => {
    if (!validateFile(file)) {
      return;
    }

    setSelectedFile(file);

    const fileName = file.name
      .replace(/\.[^/.]+$/, "")
      .replace(/[-_]/g, " ");

    if (!materialTitle) {
      setMaterialTitle(fileName);
    }
  };

  /* =====================================================
     INPUT CHANGE
  ====================================================== */

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];

    if (file) {
      handleFileSelect(file);
    }
  };

  /* =====================================================
     DRAG ENTER
  ====================================================== */

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDragging(true);
  };

  /* =====================================================
     DRAG LEAVE
  ====================================================== */

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDragging(false);
  };

  /* =====================================================
     DRAG OVER
  ====================================================== */

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDragging(true);
  };

  /* =====================================================
     DROP
  ====================================================== */

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];

    if (file) {
      handleFileSelect(file);
    }
  };

  /* =====================================================
     REMOVE SELECTED FILE
  ====================================================== */

  const removeSelectedFile = () => {
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  /* =====================================================
     FORMAT FILE SIZE
  ====================================================== */

  const formatFileSize = (bytes) => {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  /* =====================================================
     GET FILE TYPE
  ====================================================== */

  const getFileType = (file) => {
    const extension = file.name
      .split(".")
      .pop()
      .toLowerCase();

    return extension.toUpperCase();
  };

  /* =====================================================
     GET MODE LABEL
  ====================================================== */

  const getModeLabel = (mode) => {
    if (mode === "exam") return "Exam Mode";

    if (mode === "viva") return "Viva Mode";

    return "Normal Study";
  };

  /* =====================================================
     UPLOAD MATERIAL
  ====================================================== */

  const handleUpload = async () => {
    setError("");

    if (!selectedFile) {
      setError(
        "Please select a study material first."
      );

      return;
    }

    if (!materialTitle.trim()) {
      setError(
        "Please enter a material title."
      );

      return;
    }

    if (!studyMode) {
      setError(
        "Please select a study mode."
      );

      return;
    }

    setIsUploading(true);

    setUploadProgress(0);

    /*
      -------------------------------------------------------
      FRONTEND-ONLY UPLOAD

      Since there is currently no backend/Firebase Storage,
      create a temporary browser URL for the uploaded file.

      This URL allows us to preview the PDF inside the
      Material Details modal.

      IMPORTANT:
      This will disappear after page refresh.
      -------------------------------------------------------
    */

    const fileUrl = URL.createObjectURL(
      selectedFile
    );

    const interval = setInterval(() => {
      setUploadProgress((previous) => {
        const next = previous + 10;

        if (next >= 100) {
          clearInterval(interval);

          return 100;
        }

        return next;
      });
    }, 150);

    setTimeout(() => {
      clearInterval(interval);

      const fileType =
        getFileType(selectedFile);

      const newMaterial = {
        id: Date.now(),

        title: materialTitle.trim(),

        description:
          materialDescription.trim() ||
          "Uploaded study material",

        type: fileType,

        size: formatFileSize(
          selectedFile.size
        ),

        progress: 0,

        lastStudied: "Just now",

        status: "AI Processing",

        studyMode: studyMode,

        icon:
          fileType === "PDF"
            ? "📄"
            : "📚",

        /*
          IMPORTANT:
          Store temporary browser URL.
        */

        fileUrl: fileUrl,

        /*
          Keep actual file reference.
        */

        file: selectedFile,
      };

      setMaterials((previous) => [
        newMaterial,
        ...previous,
      ]);

      setUploadProgress(100);

      setIsUploading(false);

      setUploadSuccess(true);

      setTimeout(() => {
        setIsUploadOpen(false);

        setSelectedFile(null);

        setMaterialTitle("");

        setMaterialDescription("");

        setStudyMode("normal");

        setUploadProgress(0);

        setUploadSuccess(false);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }, 1200);
    }, 1700);
  };

  /* =====================================================
     NEW:
     OPEN MATERIAL
  ====================================================== */

  const handleMaterialClick = (material) => {
    setSelectedMaterial(material);
  };

  /* =====================================================
     NEW:
     CLOSE MATERIAL DETAILS
  ====================================================== */

  const closeMaterialDetails = () => {
    setSelectedMaterial(null);
  };

  /* =====================================================
     NEW:
     CONTINUE STUDYING
  ====================================================== */

  const handleContinueStudying = (material) => {
    /*
      For now there is no backend/AI learning page.

      So we update the progress locally and keep the
      material details modal open.

      Later this button can navigate to:
      /dashboard/study-materials/:id
    */

    setMaterials((previous) =>
      previous.map((item) => {
        if (item.id !== material.id) {
          return item;
        }

        return {
          ...item,
          progress:
            item.progress < 100
              ? Math.min(
                  item.progress + 5,
                  100
                )
              : 100,
          lastStudied: "Just now",
        };
      })
    );

    setSelectedMaterial((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        progress:
          previous.progress < 100
            ? Math.min(
                previous.progress + 5,
                100
              )
            : 100,
        lastStudied: "Just now",
      };
    });
  };

  /* =====================================================
     FILTER MATERIALS
  ====================================================== */

  const filteredMaterials =
    materials.filter((material) => {
      const query =
        search.toLowerCase();

      return (
        material.title
          .toLowerCase()
          .includes(query) ||
        material.description
          .toLowerCase()
          .includes(query)
      );
    });

  return (
    <>
      <div className="mx-auto w-full max-w-7xl space-y-8">

        {/* =====================================================
            PAGE HEADER
        ====================================================== */}

        <motion.section
          initial={{
            opacity: 0,
            y: 18,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.5,
          }}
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

          <div
            className="
              relative
              z-10
              flex
              flex-col
              justify-between
              gap-6
              lg:flex-row
              lg:items-center
            "
          >
            <div>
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
                Organize your study materials, learn from
                your notes, and let AI turn them into
                interactive learning content.
              </p>
            </div>

            {/* Upload Button */}

            <button
              type="button"
              onClick={openUploadModal}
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
              <FiPlus
                size={18}
                className="
                  transition-transform
                  duration-300
                  group-hover:rotate-90
                "
              />

              Upload Material
            </button>
          </div>
        </motion.section>

        {/* =====================================================
            OVERVIEW STATS
        ====================================================== */}

        <section
          className="
            grid
            grid-cols-1
            gap-4
            sm:grid-cols-2
            xl:grid-cols-4
          "
        >
          <MaterialStat
            icon={<FiFileText size={20} />}
            iconBg="bg-[#6C63FF]/10"
            iconColor="text-[#8B83FF]"
            label="Total Materials"
            value={materials.length}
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
          initial={{
            opacity: 0,
            y: 15,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.5,
            delay: 0.1,
          }}
          className="
            flex
            flex-col
            gap-3
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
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
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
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
              <option value="recent">
                Recently added
              </option>

              <option value="oldest">
                Oldest first
              </option>

              <option value="progress">
                Progress
              </option>

              <option value="name">
                Name
              </option>
            </select>
          </div>
        </motion.section>

        {/* =====================================================
            MATERIALS HEADER
        ====================================================== */}

        <div className="flex items-center justify-between">
          <div>
            <h2
              className="
                text-lg
                font-bold
                text-[var(--text-primary)]
              "
            >
              Your Materials
            </h2>

            <p
              className="
                mt-1
                text-xs
                text-[var(--text-muted)]
              "
            >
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
            {materials.length} Materials
          </span>
        </div>

        {/* =====================================================
            MATERIAL GRID
        ====================================================== */}

        <section
          className="
            grid
            grid-cols-1
            gap-5
            md:grid-cols-2
            xl:grid-cols-3
          "
        >
          {filteredMaterials.map(
            (material, index) => (
              <MaterialCard
                key={material.id}
                material={material}
                index={index}
                onClick={() =>
                  handleMaterialClick(
                    material
                  )
                }
              />
            )
          )}

          {/* Upload New Material Card */}

          <motion.button
            type="button"
            onClick={openUploadModal}
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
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

            <h3
              className="
                mt-5
                text-sm
                font-semibold
              "
            >
              Add new material
            </h3>

            <p
              className="
                mt-2
                max-w-xs
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Upload your notes, PDFs or study documents
              and let AI help you understand them.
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
            NO SEARCH RESULT
        ====================================================== */}

        {filteredMaterials.length === 0 && (
          <div
            className="
              rounded-2xl
              border
              border-[var(--border-color)]
              bg-[var(--bg-card)]
              px-6
              py-12
              text-center
            "
          >
            <FiSearch
              size={28}
              className="
                mx-auto
                text-[var(--text-muted)]
              "
            />

            <p
              className="
                mt-4
                text-sm
                font-semibold
              "
            >
              No materials found
            </p>

            <p
              className="
                mt-1
                text-xs
                text-[var(--text-muted)]
              "
            >
              Try searching with a different keyword.
            </p>
          </div>
        )}

        {/* =====================================================
            AI INFO BANNER
        ====================================================== */}

        <motion.section
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.5,
            delay: 0.4,
          }}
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

          <div
            className="
              relative
              z-10
              flex
              flex-col
              gap-5
              sm:flex-row
              sm:items-center
            "
          >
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

              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--text-muted)]
                "
              >
                AI can generate mode-based summaries,
                explanations, quizzes, and practice
                questions from your uploaded materials.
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

      {/* =====================================================
          UPLOAD MATERIAL MODAL
      ====================================================== */}

      <AnimatePresence>
        {isUploadOpen && (
          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            className="
              fixed
              inset-0
              z-[100]
              flex
              items-center
              justify-center
              bg-black/60
              px-4
              py-6
              backdrop-blur-sm
            "
            onMouseDown={(e) => {
              if (
                e.target === e.currentTarget
              ) {
                closeUploadModal();
              }
            }}
          >
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.96,
                y: 15,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.96,
                y: 15,
              }}
              transition={{
                duration: 0.25,
              }}
              className="
                max-h-[90vh]
                w-full
                max-w-xl
                overflow-y-auto
                rounded-3xl
                border
                border-[var(--border-color)]
                bg-[var(--bg-card)]
                shadow-2xl
              "
            >
              {/* =================================================
                  MODAL HEADER
              ================================================== */}

              <div
                className="
                  flex
                  items-center
                  justify-between
                  border-b
                  border-[var(--border-color)]
                  px-6
                  py-5
                  sm:px-7
                "
              >
                <div className="flex items-center gap-3">
                  <div
                    className="
                      flex
                      h-10
                      w-10
                      items-center
                      justify-center
                      rounded-xl
                      bg-[#6C63FF]/10
                      text-[#8B83FF]
                    "
                  >
                    <FiUploadCloud size={19} />
                  </div>

                  <div>
                    <h2
                      className="
                        text-lg
                        font-bold
                        text-[var(--text-primary)]
                      "
                    >
                      Upload Material
                    </h2>

                    <p
                      className="
                        mt-0.5
                        text-xs
                        text-[var(--text-muted)]
                      "
                    >
                      Add a new study resource
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeUploadModal}
                  disabled={isUploading}
                  className="
                    flex
                    h-9
                    w-9
                    items-center
                    justify-center
                    rounded-xl
                    text-[var(--text-muted)]
                    transition
                    hover:bg-[var(--bg-card-hover)]
                    hover:text-[var(--text-primary)]
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  <FiX size={19} />
                </button>
              </div>

              {/* =================================================
                  MODAL BODY
              ================================================== */}

              <div className="space-y-5 p-6 sm:p-7">

                {/* Error */}

                {error && (
                  <motion.div
                    initial={{
                      opacity: 0,
                      y: -5,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    className="
                      flex
                      items-start
                      gap-2.5
                      rounded-xl
                      border
                      border-red-500/20
                      bg-red-500/10
                      px-4
                      py-3
                      text-xs
                      text-red-400
                    "
                  >
                    <FiAlertCircle
                      size={16}
                      className="mt-0.5 shrink-0"
                    />

                    <span>{error}</span>
                  </motion.div>
                )}

                {/* Success */}

                {uploadSuccess && (
                  <motion.div
                    initial={{
                      opacity: 0,
                      y: -5,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    className="
                      flex
                      items-center
                      gap-2.5
                      rounded-xl
                      border
                      border-emerald-500/20
                      bg-emerald-500/10
                      px-4
                      py-3
                      text-xs
                      text-emerald-400
                    "
                  >
                    <FiCheckCircle size={16} />

                    Material uploaded successfully!
                  </motion.div>
                )}

                {/* =================================================
                    DROPZONE
                ================================================== */}

                {!selectedFile ? (
                  <div
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onClick={() =>
                      fileInputRef.current?.click()
                    }
                    className={`
                      group
                      cursor-pointer
                      rounded-2xl
                      border-2
                      border-dashed
                      p-8
                      text-center
                      transition-all
                      duration-300
                      sm:p-10

                      ${
                        isDragging
                          ? "border-[#6C63FF] bg-[#6C63FF]/10"
                          : "border-[var(--border-color)] hover:border-[#6C63FF]/40 hover:bg-[#6C63FF]/5"
                      }
                    `}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileInput}
                      className="hidden"
                    />

                    <div
                      className="
                        mx-auto
                        flex
                        h-16
                        w-16
                        items-center
                        justify-center
                        rounded-2xl
                        bg-[#6C63FF]/10
                        text-[#8B83FF]
                        transition-all
                        duration-300
                        group-hover:scale-105
                      "
                    >
                      <FiUploadCloud size={28} />
                    </div>

                    <h3
                      className="
                        mt-5
                        text-sm
                        font-semibold
                        text-[var(--text-primary)]
                      "
                    >
                      Drop your file here
                    </h3>

                    <p
                      className="
                        mt-2
                        text-xs
                        text-[var(--text-muted)]
                      "
                    >
                      or click to browse from your computer
                    </p>

                    <div
                      className="
                        mt-4
                        flex
                        items-center
                        justify-center
                        gap-2
                      "
                    >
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
                        PDF
                      </span>

                      <span
                        className="
                          rounded-md
                          bg-[#6C63FF]/10
                          px-2
                          py-1
                          text-[10px]
                          font-bold
                          text-[#9B94FF]
                        "
                      >
                        DOC
                      </span>

                      <span
                        className="
                          rounded-md
                          bg-[#00D1FF]/10
                          px-2
                          py-1
                          text-[10px]
                          font-bold
                          text-[#22D3EE]
                        "
                      >
                        DOCX
                      </span>
                    </div>

                    <p
                      className="
                        mt-4
                        text-[10px]
                        text-[var(--text-muted)]
                      "
                    >
                      Maximum file size: 20 MB
                    </p>
                  </div>
                ) : (
                  /* =================================================
                     SELECTED FILE
                  ================================================== */

                  <div
                    className="
                      rounded-2xl
                      border
                      border-[var(--border-color)]
                      bg-[var(--bg-primary)]
                      p-4
                    "
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="
                          flex
                          h-12
                          w-12
                          shrink-0
                          items-center
                          justify-center
                          rounded-xl
                          bg-red-500/10
                          text-red-400
                        "
                      >
                        <FiFile size={22} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p
                          className="
                            truncate
                            text-sm
                            font-semibold
                            text-[var(--text-primary)]
                          "
                        >
                          {selectedFile.name}
                        </p>

                        <p
                          className="
                            mt-1
                            text-xs
                            text-[var(--text-muted)]
                          "
                        >
                          {getFileType(selectedFile)} •{" "}
                          {formatFileSize(
                            selectedFile.size
                          )}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={
                          removeSelectedFile
                        }
                        disabled={isUploading}
                        className="
                          flex
                          h-9
                          w-9
                          shrink-0
                          items-center
                          justify-center
                          rounded-xl
                          text-[var(--text-muted)]
                          transition
                          hover:bg-red-500/10
                          hover:text-red-400
                          disabled:opacity-50
                        "
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </div>
                )}

                {/* =================================================
                    MATERIAL TITLE
                ================================================== */}

                <div>
                  <label
                    htmlFor="materialTitle"
                    className="
                      mb-2
                      block
                      text-xs
                      font-semibold
                      text-[var(--text-secondary)]
                    "
                  >
                    Material title
                  </label>

                  <input
                    id="materialTitle"
                    type="text"
                    value={materialTitle}
                    onChange={(e) =>
                      setMaterialTitle(
                        e.target.value
                      )
                    }
                    placeholder="e.g. Data Structures & Algorithms"
                    disabled={isUploading}
                    className="
                      w-full
                      rounded-xl
                      border
                      border-[var(--border-color)]
                      bg-[var(--bg-primary)]
                      px-4
                      py-3
                      text-sm
                      text-[var(--text-primary)]
                      outline-none
                      placeholder:text-[var(--text-muted)]
                      transition-all
                      duration-300
                      focus:border-[var(--primary)]
                      focus:ring-4
                      focus:ring-[var(--primary)]/10
                      disabled:cursor-not-allowed
                      disabled:opacity-60
                    "
                  />
                </div>

                {/* =================================================
                    DESCRIPTION
                ================================================== */}

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="materialDescription"
                      className="
                        mb-2
                        block
                        text-xs
                        font-semibold
                        text-[var(--text-secondary)]
                      "
                    >
                      Description
                    </label>

                    <span
                      className="
                        text-[10px]
                        text-[var(--text-muted)]
                      "
                    >
                      Optional
                    </span>
                  </div>

                  <textarea
                    id="materialDescription"
                    rows={3}
                    value={materialDescription}
                    onChange={(e) =>
                      setMaterialDescription(
                        e.target.value
                      )
                    }
                    placeholder="Briefly describe what this material contains..."
                    disabled={isUploading}
                    className="
                      w-full
                      resize-none
                      rounded-xl
                      border
                      border-[var(--border-color)]
                      bg-[var(--bg-primary)]
                      px-4
                      py-3
                      text-sm
                      text-[var(--text-primary)]
                      outline-none
                      placeholder:text-[var(--text-muted)]
                      transition-all
                      duration-300
                      focus:border-[var(--primary)]
                      focus:ring-4
                      focus:ring-[var(--primary)]/10
                      disabled:cursor-not-allowed
                      disabled:opacity-60
                    "
                  />
                </div>

                {/* =================================================
                    STUDY MODE
                ================================================== */}

                <div>
                  <div className="mb-3">
                    <label
                      className="
                        block
                        text-xs
                        font-semibold
                        text-[var(--text-secondary)]
                      "
                    >
                      Choose study mode
                    </label>

                    <p
                      className="
                        mt-1
                        text-[11px]
                        text-[var(--text-muted)]
                      "
                    >
                      Choose how AI should analyze and summarize
                      your material.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {studyModes.map(
                      (mode) => {
                        const isSelected =
                          studyMode ===
                          mode.id;

                        return (
                          <motion.button
                            key={mode.id}
                            type="button"
                            whileHover={{
                              y: isUploading
                                ? 0
                                : -2,
                            }}
                            whileTap={{
                              scale:
                                isUploading
                                  ? 1
                                  : 0.98,
                            }}
                            onClick={() =>
                              setStudyMode(
                                mode.id
                              )
                            }
                            disabled={
                              isUploading
                            }
                            className={`
                              rounded-2xl
                              border
                              p-4
                              text-left
                              transition-all
                              duration-300

                              ${
                                isSelected
                                  ? `${mode.activeBorder} ${mode.activeBg} ring-2 ${mode.ring}`
                                  : "border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[#6C63FF]/30"
                              }

                              disabled:cursor-not-allowed
                              disabled:opacity-60
                            `}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div
                                className={`
                                  flex
                                  h-9
                                  w-9
                                  shrink-0
                                  items-center
                                  justify-center
                                  rounded-xl
                                  ${mode.iconBg}
                                  ${mode.iconColor}
                                `}
                              >
                                {mode.icon}
                              </div>

                              {isSelected && (
                                <FiCheckCircle
                                  size={16}
                                  className={
                                    mode.iconColor
                                  }
                                />
                              )}
                            </div>

                            <p
                              className="
                                mt-3
                                text-xs
                                font-bold
                                text-[var(--text-primary)]
                              "
                            >
                              {mode.title}
                            </p>

                            <p
                              className="
                                mt-1
                                text-[10px]
                                leading-4
                                text-[var(--text-muted)]
                              "
                            >
                              {
                                mode.description
                              }
                            </p>
                          </motion.button>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* =================================================
                    SELECTED MODE INFO
                ================================================== */}

                <motion.div
                  key={studyMode}
                  initial={{
                    opacity: 0,
                    y: 5,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  className="
                    flex
                    items-start
                    gap-3
                    rounded-xl
                    border
                    border-[#6C63FF]/15
                    bg-[#6C63FF]/5
                    p-4
                  "
                >
                  <div
                    className="
                      flex
                      h-8
                      w-8
                      shrink-0
                      items-center
                      justify-center
                      rounded-lg
                      bg-[#6C63FF]/10
                      text-[#8B83FF]
                    "
                  >
                    <FiZap size={16} />
                  </div>

                  <div>
                    <p
                      className="
                        text-xs
                        font-semibold
                        text-[var(--text-primary)]
                      "
                    >
                      {getModeLabel(
                        studyMode
                      )}{" "}
                      selected
                    </p>

                    <p
                      className="
                        mt-1
                        text-[11px]
                        leading-5
                        text-[var(--text-muted)]
                      "
                    >
                      {studyMode ===
                        "normal" &&
                        "AI will create a concise and easy-to-understand summary of your material."}

                      {studyMode ===
                        "exam" &&
                        "AI will focus on important concepts, definitions, key points, and exam-relevant information."}

                      {studyMode ===
                        "viva" &&
                        "AI will focus on core concepts, short explanations, important viva questions, and answers."}
                    </p>
                  </div>
                </motion.div>

                {/* =================================================
                    AI INFO
                ================================================== */}

                <div
                  className="
                    flex
                    items-start
                    gap-3
                    rounded-xl
                    border
                    border-[#6C63FF]/15
                    bg-[#6C63FF]/5
                    p-4
                  "
                >
                  <div
                    className="
                      flex
                      h-8
                      w-8
                      shrink-0
                      items-center
                      justify-center
                      rounded-lg
                      bg-[#6C63FF]/10
                      text-[#8B83FF]
                    "
                  >
                    <FiZap size={16} />
                  </div>

                  <div>
                    <p
                      className="
                        text-xs
                        font-semibold
                        text-[var(--text-primary)]
                      "
                    >
                      AI-powered processing
                    </p>

                    <p
                      className="
                        mt-1
                        text-[11px]
                        leading-5
                        text-[var(--text-muted)]
                      "
                    >
                      After uploading, AI will analyze your
                      material according to the selected study
                      mode and prepare it for learning.
                    </p>
                  </div>
                </div>

                {/* =================================================
                    UPLOAD PROGRESS
                ================================================== */}

                {isUploading && (
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className="
                          text-xs
                          font-medium
                          text-[var(--text-secondary)]
                        "
                      >
                        Processing in{" "}
                        {getModeLabel(
                          studyMode
                        )}
                        ...
                      </span>

                      <span
                        className="
                          text-xs
                          font-semibold
                          text-[var(--primary)]
                        "
                      >
                        {uploadProgress}%
                      </span>
                    </div>

                    <div
                      className="
                        mt-2
                        h-2
                        overflow-hidden
                        rounded-full
                        bg-[var(--border-color)]
                      "
                    >
                      <motion.div
                        animate={{
                          width: `${uploadProgress}%`,
                        }}
                        transition={{
                          duration: 0.2,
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
                  </div>
                )}
              </div>

              {/* =================================================
                  MODAL FOOTER
              ================================================== */}

              <div
                className="
                  flex
                  flex-col-reverse
                  gap-3
                  border-t
                  border-[var(--border-color)]
                  px-6
                  py-5
                  sm:flex-row
                  sm:justify-end
                  sm:px-7
                "
              >
                <button
                  type="button"
                  onClick={closeUploadModal}
                  disabled={isUploading}
                  className="
                    rounded-xl
                    border
                    border-[var(--border-color)]
                    bg-[var(--bg-card)]
                    px-5
                    py-3
                    text-sm
                    font-medium
                    text-[var(--text-secondary)]
                    transition-all
                    hover:bg-[var(--bg-card-hover)]
                    hover:text-[var(--text-primary)]
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={
                    isUploading ||
                    !selectedFile ||
                    !materialTitle.trim() ||
                    !studyMode
                  }
                  className="
                    inline-flex
                    items-center
                    justify-center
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
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  {isUploading ? (
                    <>
                      <span
                        className="
                          h-4
                          w-4
                          animate-spin
                          rounded-full
                          border-2
                          border-white/30
                          border-t-white
                        "
                      />

                      Processing...
                    </>
                  ) : (
                    <>
                      <FiUploadCloud size={17} />

                      Upload & Process
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================
          MATERIAL DETAILS MODAL
      ====================================================== */}

      <AnimatePresence>
        {selectedMaterial && (
          <MaterialDetailsModal
            material={selectedMaterial}
            onClose={
              closeMaterialDetails
            }
            onContinue={
              handleContinueStudying
            }
          />
        )}
      </AnimatePresence>
    </>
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
      whileHover={{
        y: -3,
      }}
      transition={{
        duration: 0.2,
      }}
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

const MaterialCard = ({
  material,
  index,
  onClick,
}) => {
  const getModeLabel = (mode) => {
    if (mode === "exam") {
      return "Exam Mode";
    }

    if (mode === "viva") {
      return "Viva Mode";
    }

    return "Normal Study";
  };

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 20,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.4,
        delay: index * 0.08,
      }}
      whileHover={{
        y: -4,
      }}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (
          e.key === "Enter" ||
          e.key === " "
        ) {
          e.preventDefault();

          onClick();
        }
      }}
      className="
        group
        cursor-pointer
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-color)]
        bg-[var(--bg-card)]
        transition-all
        duration-300
        hover:border-[#6C63FF]/30
        hover:shadow-xl
        hover:shadow-black/10
        focus:outline-none
        focus:ring-2
        focus:ring-[#6C63FF]/30
      "
    >
      {/* =====================================================
          CARD TOP
      ====================================================== */}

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
              transition-transform
              duration-300
              group-hover:scale-105
            "
          >
            {material.icon}
          </div>

          {/* More button */}

          <button
            type="button"
            onClick={(e) => {
              /*
                Prevent card click when clicking
                the three-dot button.
              */

              e.stopPropagation();
            }}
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
            className={`
              rounded-md
              px-2
              py-1
              text-[10px]
              font-bold

              ${
                material.type === "PDF"
                  ? "bg-red-500/10 text-red-400"
                  : material.type === "DOC"
                    ? "bg-[#6C63FF]/10 text-[#9B94FF]"
                    : "bg-[#00D1FF]/10 text-[#22D3EE]"
              }
            `}
          >
            {material.type}
          </span>

          <span
            className="
              text-[10px]
              text-[var(--text-muted)]
            "
          >
            {material.size}
          </span>

          <span
            className="
              ml-auto
              flex
              items-center
              gap-1
              text-[10px]
              text-[var(--text-muted)]
            "
          >
            <FiClock size={12} />

            {material.lastStudied}
          </span>
        </div>

        {/* Study Mode Badge */}

        <div className="mt-4">
          <span
            className={`
              inline-flex
              items-center
              gap-1.5
              rounded-lg
              px-2.5
              py-1.5
              text-[10px]
              font-semibold

              ${
                material.studyMode ===
                "exam"
                  ? "bg-[#00D1FF]/10 text-[#22D3EE]"
                  : material.studyMode ===
                      "viva"
                    ? "bg-[#A855F7]/10 text-[#C084FC]"
                    : "bg-[#6C63FF]/10 text-[#9B94FF]"
              }
            `}
          >
            {material.studyMode ===
              "exam" && (
              <FiTarget size={11} />
            )}

            {material.studyMode ===
              "viva" && (
              <FiMic size={11} />
            )}

            {material.studyMode ===
              "normal" && (
              <FiBookOpen size={11} />
            )}

            {getModeLabel(
              material.studyMode
            )}
          </span>
        </div>
      </div>

      {/* =====================================================
          PROGRESS
      ====================================================== */}

      <div
        className="
          border-t
          border-[var(--border-color)]
          px-5
          py-4
        "
      >
        <div className="flex items-center justify-between">
          <span
            className="
              text-[10px]
              text-[var(--text-muted)]
            "
          >
            Learning progress
          </span>

          <span
            className="
              text-xs
              font-semibold
              text-[var(--primary)]
            "
          >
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
            initial={{
              width: 0,
            }}
            animate={{
              width: `${material.progress}%`,
            }}
            transition={{
              duration: 0.8,
              delay:
                index * 0.08 + 0.2,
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
          <span
            className="
              flex
              items-center
              gap-1.5
              text-[10px]
              text-emerald-400
            "
          >
            <span
              className="
                h-1.5
                w-1.5
                rounded-full
                bg-emerald-400
              "
            />

            {material.status}
          </span>

          <span
            className="
              text-xs
              font-semibold
              text-[var(--primary)]
              transition
              group-hover:text-[var(--primary-hover)]
            "
          >
            Open Material →
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default StudyMaterials;