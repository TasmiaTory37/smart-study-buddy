import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import {
  FiBookOpen,
  FiClock,
  FiFileText,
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
  FiEdit3,
  FiClipboard,
} from "react-icons/fi";

import MaterialDetailsModal from "./MaterialDetailsModal";
import api from "../../../services/api";
import { auth } from "../../../firebase/firebase";

const getMaterialsCacheKey = () =>
  `ssb_materials_${auth.currentUser?.uid || "default"}`;

const readCachedMaterials = () => {
  try {
    const raw = localStorage.getItem(getMaterialsCacheKey());
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const writeCachedMaterials = (list) => {
  try {
    localStorage.setItem(getMaterialsCacheKey(), JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
};

const refreshWorkspaceProgressCaches = () => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  api
    .get("/progress")
    .then((res) => {
      if (res.data) {
        localStorage.setItem(`ssb_progress_${uid}`, JSON.stringify(res.data));
      }
    })
    .catch(() => {});
  api
    .get("/dashboard")
    .then((res) => {
      if (res.data) {
        localStorage.setItem(`ssb_dashboard_${uid}`, JSON.stringify(res.data));
      }
    })
    .catch(() => {});
};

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
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [materials, setMaterials] = useState(() => readCachedMaterials() || []);
  const [isLoading, setIsLoading] = useState(() => !readCachedMaterials());
  const [studyTimeHours, setStudyTimeHours] = useState(0);

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [modeFilter, setModeFilter] = useState("");

  const [isUploadOpen, setIsUploadOpen] = useState(false);

  /* =====================================================
     MATERIAL INPUT TYPE
     
     file = upload PDF/DOC/DOCX
     text = paste raw text
  ====================================================== */

  const [inputType, setInputType] = useState("file");

  /* =====================================================
     FILE STATES
  ====================================================== */

  const [selectedFile, setSelectedFile] = useState(null);

  /* =====================================================
     TEXT STATE
  ====================================================== */

  const [rawText, setRawText] = useState("");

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
     SELECTED MATERIAL
  ====================================================== */

  const [selectedMaterial, setSelectedMaterial] =
    useState(null);

  useEffect(() => {
    let ignore = false;

    api
      .get("/materials", {
        params: {
          sort: sortBy,
          mode: modeFilter || undefined,
        },
      })
      .then((matRes) => {
        if (ignore) return;
        const fetched = matRes.data?.materials || [];
        setMaterials(fetched);
        if ((!sortBy || sortBy === "recent") && !modeFilter) {
          writeCachedMaterials(fetched);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch materials:", err);
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    api
      .get("/dashboard")
      .then((dashRes) => {
        if (!ignore && dashRes?.data?.stats) {
          setStudyTimeHours(dashRes.data.stats.studyTimeHours || 0);
        }
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, [sortBy, modeFilter]);

  /* =====================================================
     OPEN UPLOAD MODAL
  ====================================================== */

  const openUploadModal = () => {
    setIsUploadOpen(true);

    setError("");

    setUploadSuccess(false);

    setInputType("file");

    setStudyMode("normal");

    setSelectedFile(null);

    setRawText("");

    setMaterialTitle("");

    setMaterialDescription("");

    setUploadProgress(0);
  };

  /* =====================================================
     CLOSE UPLOAD MODAL
  ====================================================== */

  const closeUploadModal = () => {
    if (isUploading) return;

    setIsUploadOpen(false);

    setSelectedFile(null);

    setRawText("");

    setMaterialTitle("");

    setMaterialDescription("");

    setStudyMode("normal");

    setInputType("file");

    setUploadProgress(0);

    setUploadSuccess(false);

    setError("");

    setIsDragging(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  /* =====================================================
     CHANGE INPUT TYPE
  ====================================================== */

  const handleInputTypeChange = (type) => {
    if (isUploading) return;

    setInputType(type);

    setError("");

    /*
      Clear the other input when switching.
    */

    if (type === "file") {
      setRawText("");
    } else {
      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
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

    setInputType("file");

    setSelectedFile(file);

    const fileName = file.name
      .replace(/\.[^/.]+$/, "")
      .replace(/[-_]/g, " ");

    if (!materialTitle) {
      setMaterialTitle(fileName);
    }
  };

  /* =====================================================
     FILE INPUT CHANGE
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

    if (inputType !== "file") return;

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

    if (inputType !== "file") return;

    setIsDragging(true);
  };

  /* =====================================================
     DROP
  ====================================================== */

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDragging(false);

    if (inputType !== "file") return;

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
    if (mode === "exam") {
      return "Exam Mode";
    }

    if (mode === "viva") {
      return "Viva Mode";
    }

    return "Normal Study";
  };

  /* =====================================================
     VALIDATE RAW TEXT
  ====================================================== */

  const validateRawText = () => {
    if (!rawText.trim()) {
      setError(
        "Please paste some study material before processing."
      );

      return false;
    }

    /*
      Minimum text validation.
      
      This prevents submitting accidental empty
      or extremely short text.
    */

    if (rawText.trim().length < 20) {
      setError(
        "Please enter at least 20 characters of study material."
      );

      return false;
    }

    return true;
  };

  /* =====================================================
     UPLOAD / PROCESS MATERIAL
  ====================================================== */

  const handleUpload = async () => {
    setError("");

    /* =====================================================
       FILE VALIDATION
    ====================================================== */

    if (inputType === "file") {
      if (!selectedFile) {
        setError(
          "Please select a study material first."
        );

        return;
      }
    }

    /* =====================================================
       TEXT VALIDATION
    ====================================================== */

    if (inputType === "text") {
      if (!validateRawText()) {
        return;
      }
    }

    /* =====================================================
       TITLE VALIDATION
    ====================================================== */

    if (!materialTitle.trim()) {
      setError(
        "Please enter a material title."
      );

      return;
    }

    /* =====================================================
       STUDY MODE VALIDATION
    ====================================================== */

    if (!studyMode) {
      setError(
        "Please select a study mode."
      );

      return;
    }

    setIsUploading(true);
    setUploadProgress(10);

    try {
      let response;
      if (inputType === "file" && selectedFile) {
        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("title", materialTitle.trim());
        formData.append(
          "description",
          materialDescription.trim() || "Uploaded study material"
        );
        formData.append("studyMode", studyMode);

        response = await api.post("/materials", formData, {
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              const pct = Math.min(
                90,
                Math.round((progressEvent.loaded * 90) / progressEvent.total)
              );
              setUploadProgress(pct);
            }
          },
        });
      } else {
        setUploadProgress(50);
        response = await api.post("/materials", {
          title: materialTitle.trim(),
          description:
            materialDescription.trim() || "Pasted study material",
          studyMode,
          content: rawText.trim(),
        });
      }

      const createdMaterial = response.data?.material;
      if (createdMaterial) {
        setMaterials((previous) => {
          const next = [createdMaterial, ...previous];
          writeCachedMaterials(next);
          return next;
        });
        refreshWorkspaceProgressCaches();
      }

      setUploadProgress(100);
      setIsUploading(false);
      setUploadSuccess(true);

      setTimeout(() => {
        setIsUploadOpen(false);
        setSelectedFile(null);
        setRawText("");
        setMaterialTitle("");
        setMaterialDescription("");
        setStudyMode("normal");
        setInputType("file");
        setUploadProgress(0);
        setUploadSuccess(false);
        setIsDragging(false);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }, 900);
    } catch (err) {
      console.error("Upload material error:", err);
      setIsUploading(false);
      setUploadProgress(0);
      setError(
        err.response?.status === 413
          ? "File is too large for serverless upload (max ~4.5 MB on Vercel). Try a smaller file or paste text."
          : err.response?.data?.message ||
              (!err.response
                ? `Cannot reach backend server (${err.message || "Network Error"}).`
                : "Failed to upload and process study material.")
      );
    }
  };

  /* =====================================================
     OPEN MATERIAL
  ====================================================== */

  const handleMaterialClick = async (material) => {
    setSelectedMaterial(material);
    if (!material.aiSummary && !material.content) {
      try {
        const res = await api.get(`/materials/${material.id}`);
        if (res.data?.material) {
          setSelectedMaterial((current) =>
            current?.id === material.id ? res.data.material : current
          );
          setMaterials((previous) =>
            previous.map((item) =>
              item.id === material.id ? res.data.material : item
            )
          );
        }
      } catch (err) {
        console.error("Failed to load material details:", err);
      }
    }
  };

  /* =====================================================
     CLOSE MATERIAL DETAILS
  ====================================================== */

  const closeMaterialDetails = () => {
    setSelectedMaterial(null);
  };

  /* =====================================================
     CONTINUE STUDYING
  ====================================================== */

  const handleContinueStudying = async (material) => {
    try {
      const res = await api.patch(`/materials/${material.id}/progress`, {
        increment: 5,
      });
      const updated = res.data?.material;
      if (updated) {
        setMaterials((previous) =>
          previous.map((item) => (item.id === updated.id ? updated : item))
        );
        setSelectedMaterial(updated);
        refreshWorkspaceProgressCaches();
      }
    } catch (err) {
      console.error("Failed to update material progress:", err);
    }
  };

  const handleMaterialUpdated = (updatedMaterial) => {
    setMaterials((previous) =>
      previous.map((item) =>
        item.id === updatedMaterial.id ? updatedMaterial : item
      )
    );
    setSelectedMaterial(updatedMaterial);
  };

  const handleDeleteMaterial = async (materialId) => {
    try {
      await api.delete(`/materials/${materialId}`);
      setMaterials((previous) => {
        const next = previous.filter((item) => item.id !== materialId);
        writeCachedMaterials(next);
        return next;
      });
      if (selectedMaterial?.id === materialId) {
        setSelectedMaterial(null);
      }
    } catch (err) {
      console.error("Failed to delete material:", err);
    }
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
                Organize your study materials, paste
                your notes, upload documents, and let AI
                turn them into interactive learning content.
              </p>
            </div>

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

              Add Material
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
            value={materials.filter((m) => m.progress > 0 && m.progress < 100).length}
          />

          <MaterialStat
            icon={<FiZap size={20} />}
            iconBg="bg-[#A855F7]/10"
            iconColor="text-[#C084FC]"
            label="AI Processed"
            value={materials.filter((m) => m.status === "AI Ready" || m.aiSummary).length}
          />

          <MaterialStat
            icon={<FiClock size={20} />}
            iconBg="bg-emerald-500/10"
            iconColor="text-emerald-400"
            label="Study Time"
            value={`${studyTimeHours}h`}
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
            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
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
            >
              <option value="">All Modes</option>
              <option value="normal">Normal Study</option>
              <option value="exam">Exam Mode</option>
              <option value="viva">Viva Mode</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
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
          {isLoading && materials.length === 0 ? (
            [0, 1, 2].map((skeletonIdx) => (
              <div
                key={skeletonIdx}
                className="h-[280px] animate-pulse rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5"
              >
                <div className="h-12 w-12 rounded-2xl bg-[var(--border-color)]" />
                <div className="mt-5 h-4 w-2/3 rounded bg-[var(--border-color)]" />
                <div className="mt-2 h-3 w-full rounded bg-[var(--border-color)]" />
                <div className="mt-8 h-2 w-full rounded-full bg-[var(--border-color)]" />
              </div>
            ))
          ) : (
            filteredMaterials.map((material, index) => (
              <MaterialCard
                key={material.id}
                material={material}
                index={index}
                onClick={() => handleMaterialClick(material)}
                onDelete={() => handleDeleteMaterial(material.id)}
              />
            ))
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
              <FiPlus size={24} />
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
              Upload a PDF, document, or paste your
              notes directly.
            </p>

            <span
              className="
                mt-4
                text-xs
                font-semibold
                text-[var(--primary)]
              "
            >
              Add material →
            </span>
          </motion.button>
        </section>

        {/* =====================================================
            NO SEARCH RESULT
        ====================================================== */}

        {!isLoading && filteredMaterials.length === 0 && (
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
                questions from your uploaded files or
                pasted notes.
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
          ADD MATERIAL MODAL
      ===================================================== */}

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
                    <FiPlus size={19} />
                  </div>

                  <div>
                    <h2
                      className="
                        text-lg
                        font-bold
                        text-[var(--text-primary)]
                      "
                    >
                      Add Material
                    </h2>

                    <p
                      className="
                        mt-0.5
                        text-xs
                        text-[var(--text-muted)]
                      "
                    >
                      Upload a file or paste your notes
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

                {/* =================================================
                    ERROR
                ================================================== */}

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

                {/* =================================================
                    SUCCESS
                ================================================== */}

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

                    Material added successfully!
                  </motion.div>
                )}

                {/* =================================================
                    INPUT TYPE SWITCHER
                ================================================== */}

                <div>
                  <p
                    className="
                      mb-3
                      text-xs
                      font-semibold
                      text-[var(--text-secondary)]
                    "
                  >
                    How do you want to add your material?
                  </p>

                  <div
                    className="
                      grid
                      grid-cols-2
                      gap-3
                    "
                  >
                    {/* FILE OPTION */}

                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() =>
                        handleInputTypeChange("file")
                      }
                      className={`
                        group
                        rounded-2xl
                        border
                        p-4
                        text-left
                        transition-all
                        duration-300

                        ${
                          inputType === "file"
                            ? "border-[#6C63FF]/50 bg-[#6C63FF]/10 ring-2 ring-[#6C63FF]/10"
                            : "border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[#6C63FF]/30"
                        }

                        disabled:cursor-not-allowed
                        disabled:opacity-60
                      `}
                    >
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

                      <p
                        className="
                          mt-3
                          text-xs
                          font-bold
                          text-[var(--text-primary)]
                        "
                      >
                        Upload File
                      </p>

                      <p
                        className="
                          mt-1
                          text-[10px]
                          leading-4
                          text-[var(--text-muted)]
                        "
                      >
                        PDF, DOC or DOCX
                      </p>
                    </button>

                    {/* TEXT OPTION */}

                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() =>
                        handleInputTypeChange("text")
                      }
                      className={`
                        group
                        rounded-2xl
                        border
                        p-4
                        text-left
                        transition-all
                        duration-300

                        ${
                          inputType === "text"
                            ? "border-[#00D1FF]/50 bg-[#00D1FF]/10 ring-2 ring-[#00D1FF]/10"
                            : "border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[#00D1FF]/30"
                        }

                        disabled:cursor-not-allowed
                        disabled:opacity-60
                      `}
                    >
                      <div
                        className="
                          flex
                          h-10
                          w-10
                          items-center
                          justify-center
                          rounded-xl
                          bg-[#00D1FF]/10
                          text-[#22D3EE]
                        "
                      >
                        <FiEdit3 size={19} />
                      </div>

                      <p
                        className="
                          mt-3
                          text-xs
                          font-bold
                          text-[var(--text-primary)]
                        "
                      >
                        Paste Text
                      </p>

                      <p
                        className="
                          mt-1
                          text-[10px]
                          leading-4
                          text-[var(--text-muted)]
                        "
                      >
                        Paste your notes directly
                      </p>
                    </button>
                  </div>
                </div>

                {/* =================================================
                    FILE MODE
                ================================================== */}

                {inputType === "file" && (
                  <>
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
                  </>
                )}

                {/* =================================================
                    RAW TEXT MODE
                ================================================== */}

                {inputType === "text" && (
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <label
                          htmlFor="rawText"
                          className="
                            block
                            text-xs
                            font-semibold
                            text-[var(--text-secondary)]
                          "
                        >
                          Paste your study material
                        </label>

                        <p
                          className="
                            mt-1
                            text-[10px]
                            text-[var(--text-muted)]
                          "
                        >
                          Copy your notes, lecture content,
                          textbook text, or any study material
                          and paste it here.
                        </p>
                      </div>

                      <FiClipboard
                        size={18}
                        className="text-[#22D3EE]"
                      />
                    </div>

                    <textarea
                      id="rawText"
                      rows={10}
                      value={rawText}
                      onChange={(e) => {
                        setRawText(e.target.value);

                        if (error) {
                          setError("");
                        }
                      }}
                      placeholder={`Paste your study material here...

Example:

Binary Search is an efficient searching algorithm used on sorted arrays. It works by repeatedly dividing the search interval in half...`}
                      disabled={isUploading}
                      className="
                        w-full
                        resize-none
                        rounded-2xl
                        border
                        border-[var(--border-color)]
                        bg-[var(--bg-primary)]
                        px-4
                        py-4
                        text-sm
                        leading-6
                        text-[var(--text-primary)]
                        outline-none
                        placeholder:text-[var(--text-muted)]
                        transition-all
                        duration-300
                        focus:border-[#00D1FF]/40
                        focus:ring-4
                        focus:ring-[#00D1FF]/10
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                      "
                    />

                    <div className="mt-2 flex items-center justify-between">
                      <span
                        className="
                          text-[10px]
                          text-[var(--text-muted)]
                        "
                      >
                        {rawText.length} characters
                      </span>

                      <span
                        className="
                          text-[10px]
                          text-[var(--text-muted)]
                        "
                      >
                        {rawText.trim()
                          ? rawText.trim().split(/\s+/).length
                          : 0}{" "}
                        words
                      </span>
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
                      Choose how AI should analyze and
                      summarize your material.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {studyModes.map(
                      (mode) => {
                        const isSelected =
                          studyMode === mode.id;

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
                            disabled={isUploading}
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
                              {mode.description}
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
                      {getModeLabel(studyMode)} selected
                    </p>

                    <p
                      className="
                        mt-1
                        text-[11px]
                        leading-5
                        text-[var(--text-muted)]
                      "
                    >
                      {studyMode === "normal" &&
                        "AI will create a concise and easy-to-understand summary of your material."}

                      {studyMode === "exam" &&
                        "AI will focus on important concepts, definitions, key points, and exam-relevant information."}

                      {studyMode === "viva" &&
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
                      After adding your material, AI can
                      analyze it according to the selected
                      study mode and prepare it for learning.
                    </p>
                  </div>
                </div>

                {/* =================================================
                    PROCESSING PROGRESS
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
                        {getModeLabel(studyMode)}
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
                    !materialTitle.trim() ||
                    !studyMode ||
                    (inputType === "file" &&
                      !selectedFile) ||
                    (inputType === "text" &&
                      !rawText.trim())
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
                      {inputType === "file" ? (
                        <FiUploadCloud size={17} />
                      ) : (
                        <FiEdit3 size={17} />
                      )}

                      {inputType === "file"
                        ? "Upload & Process"
                        : "Add & Process"}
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
            onClose={closeMaterialDetails}
            onContinue={handleContinueStudying}
            onMaterialUpdated={handleMaterialUpdated}
            onAskTutor={(mat) => {
              closeMaterialDetails();
              navigate(`/dashboard/ai-tutor?materialId=${mat.id}`);
            }}
            onGenerateQuiz={(mat) => {
              closeMaterialDetails();
              navigate(`/dashboard/quizzes?materialId=${mat.id}`);
            }}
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
  onDelete,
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
        duration: 0.25,
        delay: Math.min(index * 0.03, 0.2),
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

          <button
            type="button"
            title="Delete material"
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.();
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
              hover:bg-red-500/10
              hover:text-red-400
            "
          >
            <FiTrash2 size={16} />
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
                    : material.type === "DOCX"
                      ? "bg-[#00D1FF]/10 text-[#22D3EE]"
                      : "bg-emerald-500/10 text-emerald-400"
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
                material.studyMode === "exam"
                  ? "bg-[#00D1FF]/10 text-[#22D3EE]"
                  : material.studyMode === "viva"
                    ? "bg-[#A855F7]/10 text-[#C084FC]"
                    : "bg-[#6C63FF]/10 text-[#9B94FF]"
              }
            `}
          >
            {material.studyMode === "exam" && (
              <FiTarget size={11} />
            )}

            {material.studyMode === "viva" && (
              <FiMic size={11} />
            )}

            {material.studyMode === "normal" && (
              <FiBookOpen size={11} />
            )}

            {getModeLabel(material.studyMode)}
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