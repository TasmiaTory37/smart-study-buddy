import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import {
  FiBookOpen,
  FiClock,
  FiFile,
  FiFileText,
  FiExternalLink,
  FiTarget,
  FiMic,
  FiX,
  FiZap,
  FiCheckCircle,
  FiArrowRight,
  FiEdit3,
  FiMessageCircle,
  FiRefreshCw,
  FiDownload,
  FiPause,
  FiPlay,
  FiSquare,
} from "react-icons/fi";
import api from "../../../services/api";

function formatElapsed(totalSeconds) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

const MaterialDetailsModal = ({
  material,
  onClose,
  onContinue,
  onMaterialUpdated,
  onAskTutor,
  onGenerateQuiz,
}) => {
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [updatingProgress, setUpdatingProgress] = useState(false);
  const [progressNotice, setProgressNotice] = useState("");
  const [previewTab, setPreviewTab] = useState("pdf");
  const [timerStarted, setTimerStarted] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [selectedMode, setSelectedMode] = useState(
    material?.studyMode || "normal"
  );

  useEffect(() => {
    if (!timerRunning) return undefined;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  if (!material) return null;

  /* =========================================================
     MODE LABEL
  ========================================================= */

  const getModeLabel = (mode) => {
    if (mode === "exam") return "Exam Mode";
    if (mode === "viva") return "Viva Mode";

    return "Normal Study";
  };

  /* =========================================================
     MODE DESCRIPTION
  ========================================================= */

  const getModeDescription = (mode) => {
    if (mode === "exam") {
      return "Focus on important concepts, definitions, key points, and exam-relevant information.";
    }

    if (mode === "viva") {
      return "Focus on core concepts, short explanations, important viva questions, and answers.";
    }

    return "Create a concise and easy-to-understand learning experience from your material.";
  };

  /* =========================================================
     MODE ICON
  ========================================================= */

  const getModeIcon = (mode) => {
    if (mode === "exam") {
      return <FiTarget size={17} />;
    }

    if (mode === "viva") {
      return <FiMic size={17} />;
    }

    return <FiBookOpen size={17} />;
  };

  /* =========================================================
     MODE COLORS
  ========================================================= */

  const getModeClasses = (mode) => {
    if (mode === "exam") {
      return {
        wrapper: "border-[#00D1FF]/20 bg-[#00D1FF]/5",
        icon: "bg-[#00D1FF]/10 text-[#22D3EE]",
        badge: "bg-[#00D1FF]/10 text-[#22D3EE]",
      };
    }

    if (mode === "viva") {
      return {
        wrapper: "border-[#A855F7]/20 bg-[#A855F7]/5",
        icon: "bg-[#A855F7]/10 text-[#C084FC]",
        badge: "bg-[#A855F7]/10 text-[#C084FC]",
      };
    }

    return {
      wrapper: "border-[#6C63FF]/20 bg-[#6C63FF]/5",
      icon: "bg-[#6C63FF]/10 text-[#9B94FF]",
      badge: "bg-[#6C63FF]/10 text-[#9B94FF]",
    };
  };

  const modeClasses = getModeClasses(
    material.studyMode
  );

  /* =========================================================
     MATERIAL TYPE
     
     IMPORTANT:
     StudyMaterials.jsx stores:
     
     File:
       type: "PDF" / "DOC" / "DOCX"
       fileUrl: browser object URL
       content: ""
     
     Text:
       type: "TEXT"
       fileUrl: null
       content: rawText
  ========================================================= */

  const isTextMaterial =
    material.type?.toUpperCase() === "TEXT";

  const hasPdf = Boolean(
    material.fileUrl &&
      material.type?.toUpperCase() === "PDF"
  );

  /* =========================================================
     OPEN PDF
  ========================================================= */

  const handleOpenPdf = () => {
    if (!material.fileUrl) return;

    window.open(
      material.fileUrl,
      "_blank",
      "noopener,noreferrer"
    );
  };

  /* =========================================================
     TEXT CONTENT
     
     IMPORTANT:
     StudyMaterials.jsx stores pasted text in:
     
     material.content
  ========================================================= */

  const textContent =
    material.content?.trim() || "";

  const aiSummary = material.aiSummary;

  const handleRegenerateSummary = async (targetMode = selectedMode) => {
    if (generatingSummary) return;
    setGeneratingSummary(true);
    try {
      const res = await api.post(`/materials/${material.id}/summarize`, {
        studyMode: targetMode,
      });
      if (res.data?.material) {
        onMaterialUpdated?.(res.data.material);
      }
    } catch (err) {
      console.error("Failed to regenerate AI summary:", err);
    } finally {
      setGeneratingSummary(false);
    }
  };

  const handleExportSummary = (format = "md") => {
    const modeTitle = getModeLabel(aiSummary?.mode || material.studyMode);
    const lines = [
      `# ${material.title}`,
      `Mode: ${modeTitle}`,
      `Description: ${material.description || "N/A"}`,
      "",
      "## Overview",
      aiSummary?.overview || "No AI summary generated yet.",
      "",
    ];

    if (aiSummary?.keyPoints?.length > 0) {
      lines.push("## Key Points");
      aiSummary.keyPoints.forEach((pt, idx) => lines.push(`${idx + 1}. ${pt}`));
      lines.push("");
    }

    if (aiSummary?.qaList?.length > 0) {
      lines.push("## Practice Q&A");
      aiSummary.qaList.forEach((qa, idx) => {
        lines.push(`Q${idx + 1}: ${qa.question}`);
        lines.push(`A${idx + 1}: ${qa.answer}`);
        lines.push("");
      });
    }

    if (aiSummary?.studyTips?.length > 0) {
      lines.push("## Study Tips");
      aiSummary.studyTips.forEach((tip) => lines.push(`- ${tip}`));
      lines.push("");
    }

    const content = lines.join("\n");
    const blob = new Blob([content], {
      type: format === "md" ? "text/markdown;charset=utf-8" : "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const safeName = (material.title || "study-summary")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    a.href = url;
    a.download = `${safeName || "study-summary"}-${aiSummary?.mode || material.studyMode}.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="
          fixed
          inset-0
          z-[200]
          flex
          items-center
          justify-center
          bg-black/70
          px-4
          py-6
          backdrop-blur-sm
        "
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
      >
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.96,
            y: 20,
          }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
          }}
          exit={{
            opacity: 0,
            scale: 0.96,
            y: 20,
          }}
          transition={{
            duration: 0.25,
          }}
          className="
            flex
            max-h-[92vh]
            w-full
            max-w-6xl
            flex-col
            overflow-hidden
            rounded-3xl
            border
            border-[var(--border-color)]
            bg-[var(--bg-card)]
            shadow-2xl
          "
        >
          {/* =====================================================
              HEADER
          ====================================================== */}

          <div
            className="
              flex
              shrink-0
              items-center
              justify-between
              border-b
              border-[var(--border-color)]
              px-5
              py-4
              sm:px-7
            "
          >
            <div className="flex min-w-0 items-center gap-3">
              {/* Material Icon */}

              <div
                className={`
                  flex
                  h-11
                  w-11
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl

                  ${
                    isTextMaterial
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "bg-[#6C63FF]/10 text-[#8B83FF]"
                  }
                `}
              >
                {isTextMaterial ? (
                  <FiEdit3 size={20} />
                ) : (
                  <FiFileText size={20} />
                )}
              </div>

              {/* Title */}

              <div className="min-w-0">
                <h2
                  className="
                    truncate
                    text-base
                    font-bold
                    text-[var(--text-primary)]
                    sm:text-lg
                  "
                >
                  {material.title}
                </h2>

                <div
                  className="
                    mt-1
                    flex
                    flex-wrap
                    items-center
                    gap-2
                    text-xs
                    text-[var(--text-muted)]
                  "
                >
                  <span>{material.type}</span>

                  <span>•</span>

                  <span>{material.size}</span>

                  <span>•</span>

                  <span>{material.lastStudied}</span>
                </div>
              </div>
            </div>

            {/* Close Button */}

            <button
              type="button"
              onClick={onClose}
              className="
                ml-3
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                text-[var(--text-muted)]
                transition
                hover:bg-[var(--bg-card-hover)]
                hover:text-[var(--text-primary)]
              "
            >
              <FiX size={19} />
            </button>
          </div>

          {/* =====================================================
              CONTENT
          ====================================================== */}

          <div
            className="
              grid
              min-h-0
              flex-1
              overflow-y-auto
              lg:grid-cols-[1.35fr_0.65fr]
            "
          >
            {/* ===================================================
                MATERIAL PREVIEW
            ==================================================== */}

            <div
              className="
                min-h-[420px]
                border-b
                border-[var(--border-color)]
                bg-[var(--bg-primary)]
                p-4
                sm:p-5
                lg:min-h-0
                lg:border-b-0
                lg:border-r
              "
            >
              {/* Preview Header */}

              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p
                    className="
                      text-xs
                      font-semibold
                      text-[var(--text-secondary)]
                    "
                  >
                    Material Preview
                  </p>

                  <p
                    className="
                      mt-1
                      text-[10px]
                      text-[var(--text-muted)]
                    "
                  >
                    {isTextMaterial
                      ? "Preview your pasted study notes"
                      : "Preview your uploaded document"}
                  </p>
                </div>

                {/* Open PDF & Extracted Text Toggle */}

                <div className="flex flex-wrap items-center gap-2">
                  {hasPdf && textContent && (
                    <div className="inline-flex rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-0.5 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setPreviewTab("pdf")}
                        className={`rounded-md px-2.5 py-1 transition ${
                          previewTab === "pdf"
                            ? "bg-[var(--primary)] text-white"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewTab("text")}
                        className={`rounded-md px-2.5 py-1 transition ${
                          previewTab === "text"
                            ? "bg-[var(--primary)] text-white"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        Extracted Text
                      </button>
                    </div>
                  )}

                  {hasPdf && (
                    <button
                      type="button"
                      onClick={handleOpenPdf}
                      className="
                        inline-flex
                        items-center
                        gap-1.5
                        rounded-lg
                        border
                        border-[var(--border-color)]
                        bg-[var(--bg-card)]
                        px-3
                        py-2
                        text-[11px]
                        font-semibold
                        text-[var(--text-secondary)]
                        transition
                        hover:border-[#6C63FF]/30
                        hover:text-[var(--text-primary)]
                      "
                    >
                      <FiExternalLink size={13} />

                      Open PDF
                    </button>
                  )}
                </div>
              </div>

              {/* =================================================
                  TEXT PREVIEW
              ================================================== */}

              {isTextMaterial || (hasPdf && previewTab === "text") ? (
                <div
                  className="
                    h-[500px]
                    overflow-y-auto
                    rounded-2xl
                    border
                    border-[var(--border-color)]
                    bg-[var(--bg-card)]
                    lg:h-[calc(92vh-145px)]
                  "
                >
                  {/* Text Preview Header */}

                  <div
                    className="
                      sticky
                      top-0
                      z-10
                      border-b
                      border-[var(--border-color)]
                      bg-[var(--bg-card)]
                      px-5
                      py-4
                    "
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="
                          flex
                          h-9
                          w-9
                          items-center
                          justify-center
                          rounded-xl
                          bg-emerald-500/10
                          text-emerald-400
                        "
                      >
                        <FiEdit3 size={17} />
                      </div>

                      <div>
                        <p
                          className="
                            text-xs
                            font-bold
                            text-[var(--text-primary)]
                          "
                        >
                          Pasted Study Material
                        </p>

                        <p
                          className="
                            mt-0.5
                            text-[10px]
                            text-[var(--text-muted)]
                          "
                        >
                          Your original notes
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Actual Text */}

                  <div className="p-5">
                    {textContent ? (
                      <div
                        className="
                          whitespace-pre-wrap
                          break-words
                          rounded-xl
                          border
                          border-[var(--border-color)]
                          bg-[var(--bg-primary)]
                          p-5
                          text-sm
                          leading-7
                          text-[var(--text-secondary)]
                        "
                      >
                        {textContent}
                      </div>
                    ) : (
                      <div
                        className="
                          flex
                          min-h-[300px]
                          flex-col
                          items-center
                          justify-center
                          text-center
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
                            bg-emerald-500/10
                            text-emerald-400
                          "
                        >
                          <FiEdit3 size={24} />
                        </div>

                        <p
                          className="
                            mt-4
                            text-sm
                            font-semibold
                            text-[var(--text-primary)]
                          "
                        >
                          No text available
                        </p>

                        <p
                          className="
                            mt-1
                            max-w-sm
                            text-xs
                            leading-5
                            text-[var(--text-muted)]
                          "
                        >
                          This material does not contain
                          any pasted text.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ) : hasPdf ? (
                /* =================================================
                   PDF PREVIEW
                ================================================== */

                <div
                  className="
                    h-[500px]
                    overflow-hidden
                    rounded-2xl
                    border
                    border-[var(--border-color)]
                    bg-white
                    lg:h-[calc(92vh-145px)]
                  "
                >
                  <iframe
                    src={material.fileUrl}
                    title={material.title}
                    className="h-full w-full"
                  />
                </div>
              ) : (
                /* =================================================
                   DOC / DOCX / OTHER FILE
                ================================================== */

                <div
                  className="
                    flex
                    h-[500px]
                    flex-col
                    items-center
                    justify-center
                    rounded-2xl
                    border
                    border-dashed
                    border-[var(--border-color)]
                    bg-[var(--bg-card)]
                    px-6
                    text-center
                    lg:h-[calc(92vh-145px)]
                  "
                >
                  <div
                    className="
                      flex
                      h-16
                      w-16
                      items-center
                      justify-center
                      rounded-2xl
                      bg-[#6C63FF]/10
                      text-[#8B83FF]
                    "
                  >
                    <FiFile size={28} />
                  </div>

                  <h3
                    className="
                      mt-5
                      text-sm
                      font-bold
                      text-[var(--text-primary)]
                    "
                  >
                    Preview unavailable
                  </h3>

                  <p
                    className="
                      mt-2
                      max-w-sm
                      text-xs
                      leading-5
                      text-[var(--text-muted)]
                    "
                  >
                    This material does not have a browser
                    preview available. PDF preview is
                    available for uploaded PDF files.
                  </p>

                  {/* Open File */}

                  {material.fileUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        window.open(
                          material.fileUrl,
                          "_blank",
                          "noopener,noreferrer"
                        );
                      }}
                      className="
                        mt-5
                        inline-flex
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
                        text-[var(--text-secondary)]
                        transition
                        hover:border-[#6C63FF]/30
                        hover:text-[var(--text-primary)]
                      "
                    >
                      <FiExternalLink size={14} />

                      Open File
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* ===================================================
                DETAILS
            ==================================================== */}

            <div className="space-y-5 p-5 sm:p-6">
              {/* =================================================
                  MATERIAL INFO
              ================================================== */}

              <div>
                <p
                  className="
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wider
                    text-[var(--text-muted)]
                  "
                >
                  About this material
                </p>

                <p
                  className="
                    mt-2
                    text-sm
                    leading-6
                    text-[var(--text-secondary)]
                  "
                >
                  {material.description}
                </p>
              </div>

              {/* =================================================
                  STUDY MODE
              ================================================== */}

              <div
                className={`
                  rounded-2xl
                  border
                  p-4
                  ${modeClasses.wrapper}
                `}
              >
                <div className="flex items-start gap-3">
                  {/* Mode Icon */}

                  <div
                    className={`
                      flex
                      h-10
                      w-10
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      ${modeClasses.icon}
                    `}
                  >
                    {getModeIcon(material.studyMode)}
                  </div>

                  {/* Mode Content */}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className="
                          text-xs
                          font-bold
                          text-[var(--text-primary)]
                        "
                      >
                        {getModeLabel(material.studyMode)}
                      </p>

                      <span
                        className={`
                          rounded-lg
                          px-2
                          py-1
                          text-[9px]
                          font-bold
                          ${modeClasses.badge}
                        `}
                      >
                        AI MODE
                      </span>
                    </div>

                    <p
                      className="
                        mt-2
                        text-[11px]
                        leading-5
                        text-[var(--text-muted)]
                      "
                    >
                      {getModeDescription(
                        material.studyMode
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* =================================================
                  PROGRESS
              ================================================== */}

              <div
                className="
                  rounded-2xl
                  border
                  border-[var(--border-color)]
                  bg-[var(--bg-primary)]
                  p-4
                "
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FiBookOpen
                      size={15}
                      className="text-[#8B83FF]"
                    />

                    <span
                      className="
                        text-xs
                        font-semibold
                        text-[var(--text-secondary)]
                      "
                    >
                      Learning Progress
                    </span>
                  </div>

                  <span
                    className="
                      text-sm
                      font-bold
                      text-[var(--primary)]
                    "
                  >
                    {material.progress}%
                  </span>
                </div>

                {/* Progress Bar */}

                <div
                  className="
                    mt-3
                    h-2
                    overflow-hidden
                    rounded-full
                    bg-[var(--border-color)]
                  "
                >
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${material.progress}%`,
                    }}
                    transition={{
                      duration: 0.8,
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

                {/* Progress Meta */}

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
                    <FiCheckCircle size={12} />

                    {material.status}
                  </span>

                  <span
                    className="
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
              </div>

              {/* =================================================
                  AI SUMMARY / STUDY NOTES
              ================================================== */}

              <div className="rounded-2xl border border-[#6C63FF]/15 bg-gradient-to-br from-[#6C63FF]/10 to-[#00D1FF]/5 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6C63FF] to-[#00D1FF] text-white">
                      <FiZap size={17} />
                    </div>

                    <div>
                      <p className="text-xs font-bold text-[var(--text-primary)]">
                        AI Study Notes
                      </p>
                      <p className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                        {aiSummary
                          ? `Generated for ${getModeLabel(aiSummary.mode || material.studyMode)}`
                          : "Generate mode-based notes & Q&A"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRegenerateSummary(selectedMode)}
                    disabled={generatingSummary}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--text-secondary)] transition hover:border-[#6C63FF]/40 hover:text-[var(--text-primary)] disabled:opacity-50"
                  >
                    <FiRefreshCw
                      size={11}
                      className={generatingSummary ? "animate-spin" : ""}
                    />
                    {generatingSummary
                      ? "Generating..."
                      : aiSummary
                        ? "Regenerate"
                        : "Generate"}
                  </button>
                </div>

                {/* Mode Switcher */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {[
                    { id: "normal", label: "Normal" },
                    { id: "exam", label: "Exam" },
                    { id: "viva", label: "Viva" },
                  ].map((modeOpt) => {
                    const active = selectedMode === modeOpt.id;
                    return (
                      <button
                        key={modeOpt.id}
                        type="button"
                        disabled={generatingSummary}
                        onClick={() => {
                          setSelectedMode(modeOpt.id);
                          handleRegenerateSummary(modeOpt.id);
                        }}
                        className={`rounded-lg px-2.5 py-1 text-[10px] font-semibold transition ${
                          active
                            ? "bg-[var(--primary)] text-white"
                            : "border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {modeOpt.label} Mode
                      </button>
                    );
                  })}
                </div>

                {aiSummary && (
                  <div className="mt-4 space-y-3 border-t border-[var(--border-color)]/60 pt-3 text-xs">
                    {aiSummary.overview && (
                      <p className="leading-5 text-[var(--text-secondary)]">
                        {aiSummary.overview}
                      </p>
                    )}

                    {aiSummary.keyPoints?.length > 0 && (
                      <div>
                        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          Key Points
                        </p>
                        <ul className="space-y-1 text-[11px] leading-5 text-[var(--text-secondary)]">
                          {aiSummary.keyPoints.map((pt, idx) => (
                            <li key={idx} className="flex gap-1.5">
                              <span className="text-[#8B83FF]">•</span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {aiSummary.qaList?.length > 0 && (
                      <div>
                        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          Practice Q&A
                        </p>
                        <div className="space-y-2">
                          {aiSummary.qaList.map((qa, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-2.5"
                            >
                              <p className="text-[11px] font-semibold text-[var(--text-primary)]">
                                Q: {qa.question}
                              </p>
                              <p className="mt-1 text-[11px] leading-4 text-[var(--text-muted)]">
                                A: {qa.answer}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Export Summary Buttons */}
                    <div className="flex flex-wrap gap-2 border-t border-[var(--border-color)]/60 pt-3">
                      <button
                        type="button"
                        onClick={() => handleExportSummary("md")}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--text-secondary)] transition hover:border-[#6C63FF]/40 hover:text-[var(--text-primary)]"
                      >
                        <FiDownload size={11} />
                        Export .MD
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportSummary("txt")}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--text-secondary)] transition hover:border-[#6C63FF]/40 hover:text-[var(--text-primary)]"
                      >
                        <FiDownload size={11} />
                        Export .TXT
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* =================================================
                  QUICK STATS
              ================================================== */}

              <div className="grid grid-cols-2 gap-3">
                {/* Type */}

                <div
                  className="
                    rounded-xl
                    border
                    border-[var(--border-color)]
                    bg-[var(--bg-primary)]
                    p-3
                  "
                >
                  <p
                    className="
                      text-[10px]
                      text-[var(--text-muted)]
                    "
                  >
                    {isTextMaterial
                      ? "Content type"
                      : "File type"}
                  </p>

                  <p
                    className="
                      mt-1
                      text-xs
                      font-bold
                      text-[var(--text-primary)]
                    "
                  >
                    {isTextMaterial
                      ? "Pasted Text"
                      : material.type}
                  </p>
                </div>

                {/* Size */}

                <div
                  className="
                    rounded-xl
                    border
                    border-[var(--border-color)]
                    bg-[var(--bg-primary)]
                    p-3
                  "
                >
                  <p
                    className="
                      text-[10px]
                      text-[var(--text-muted)]
                    "
                  >
                    {isTextMaterial
                      ? "Text size"
                      : "File size"}
                  </p>

                  <p
                    className="
                      mt-1
                      text-xs
                      font-bold
                      text-[var(--text-primary)]
                    "
                  >
                    {material.size}
                  </p>
                </div>
              </div>

              {/* =================================================
                  CONTENT SUMMARY
              ================================================== */}

              {isTextMaterial && (
                <div
                  className="
                    rounded-2xl
                    border
                    border-emerald-500/15
                    bg-emerald-500/5
                    p-4
                  "
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="
                        flex
                        h-9
                        w-9
                        shrink-0
                        items-center
                        justify-center
                        rounded-xl
                        bg-emerald-500/10
                        text-emerald-400
                      "
                    >
                      <FiEdit3 size={17} />
                    </div>

                    <div className="min-w-0">
                      <p
                        className="
                          text-xs
                          font-bold
                          text-[var(--text-primary)]
                        "
                      >
                        Original text available
                      </p>

                      <p
                        className="
                          mt-1
                          text-[10px]
                          leading-5
                          text-[var(--text-muted)]
                        "
                      >
                        Your pasted study material is stored
                        and available in the preview section.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* =================================================
                  LIVE STUDY TIMER / CONTINUE STUDYING
              ================================================== */}

              <div className="space-y-2.5">
                {!timerStarted ? (
                  <button
                    type="button"
                    onClick={() => {
                      setProgressNotice("");
                      setElapsedSeconds(0);
                      setTimerStarted(true);
                      setTimerRunning(true);
                    }}
                    className="
                      group
                      flex
                      w-full
                      items-center
                      justify-center
                      gap-2
                      rounded-xl
                      bg-[var(--primary)]
                      px-5
                      py-3.5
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
                    <FiPlay size={16} />
                    {material.progress >= 100
                      ? "Start Review Session (100%)"
                      : `Start Study Session (${material.progress || 0}%)`}
                    <FiArrowRight
                      size={16}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </button>
                ) : (
                  <div className="rounded-2xl border border-[#6C63FF]/30 bg-[#6C63FF]/10 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            timerRunning
                              ? "animate-pulse bg-emerald-400"
                              : "bg-amber-400"
                          }`}
                        />
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          {timerRunning ? "Studying live..." : "Paused"}
                        </span>
                      </div>
                      <span className="font-mono text-lg font-bold text-[var(--primary)]">
                        {formatElapsed(elapsedSeconds)}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={updatingProgress}
                        onClick={() => setTimerRunning((prev) => !prev)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-card-hover)]"
                      >
                        {timerRunning ? (
                          <>
                            <FiPause size={13} />
                            Pause
                          </>
                        ) : (
                          <>
                            <FiPlay size={13} />
                            Resume
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={updatingProgress}
                        onClick={async () => {
                          if (updatingProgress) return;
                          setTimerRunning(false);
                          setUpdatingProgress(true);
                          setProgressNotice("");
                          const mins = Math.max(
                            1,
                            Math.round(elapsedSeconds / 60)
                          );
                          try {
                            const result = await onContinue(material, mins);
                            const updatedMat = result?.material;
                            const loggedMins = result?.loggedMinutes ?? mins;
                            const newPct =
                              updatedMat?.progress ??
                              Math.min(100, (material.progress || 0) + 5);
                            setTimerStarted(false);
                            setElapsedSeconds(0);
                            setProgressNotice(
                              `Session saved: +${loggedMins} min logged • Progress ${newPct}%`
                            );
                          } finally {
                            setUpdatingProgress(false);
                          }
                        }}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-60"
                      >
                        <FiSquare size={12} />
                        {updatingProgress ? "Saving..." : "Finish & Save"}
                      </button>
                    </div>
                  </div>
                )}

                {progressNotice && (
                  <p className="flex items-center justify-center gap-1.5 text-center text-xs font-medium text-emerald-400">
                    <FiCheckCircle size={13} />
                    {progressNotice}
                  </p>
                )}
              </div>

              {/* =================================================
                  ASK AI TUTOR
              ================================================== */}

              {onAskTutor && (
                <button
                  type="button"
                  onClick={() => onAskTutor(material)}
                  className="
                    flex
                    w-full
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    border
                    border-[#6C63FF]/30
                    bg-[#6C63FF]/10
                    px-5
                    py-3
                    text-xs
                    font-semibold
                    text-[#9B94FF]
                    transition
                    hover:bg-[#6C63FF]/20
                  "
                >
                  <FiMessageCircle size={15} />
                  Ask AI Tutor about this Material
                </button>
              )}

              {onGenerateQuiz && (
                <button
                  type="button"
                  onClick={() => onGenerateQuiz(material)}
                  className="
                    flex
                    w-full
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    border
                    border-[#00D1FF]/30
                    bg-[#00D1FF]/10
                    px-5
                    py-3
                    text-xs
                    font-semibold
                    text-[#22D3EE]
                    transition
                    hover:bg-[#00D1FF]/20
                  "
                >
                  <FiTarget size={15} />
                  Generate Quiz from Material
                </button>
              )}

              {/* =================================================
                  CLOSE
              ================================================== */}

              <button
                type="button"
                onClick={onClose}
                className="
                  w-full
                  rounded-xl
                  border
                  border-[var(--border-color)]
                  bg-[var(--bg-card)]
                  px-5
                  py-3
                  text-xs
                  font-semibold
                  text-[var(--text-secondary)]
                  transition
                  hover:bg-[var(--bg-card-hover)]
                  hover:text-[var(--text-primary)]
                "
              >
                Close
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default MaterialDetailsModal;