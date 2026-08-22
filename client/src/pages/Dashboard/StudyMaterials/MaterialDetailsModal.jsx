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
} from "react-icons/fi";

const MaterialDetailsModal = ({
  material,
  onClose,
  onContinue,
}) => {
  if (!material) return null;

  const getModeLabel = (mode) => {
    if (mode === "exam") return "Exam Mode";
    if (mode === "viva") return "Viva Mode";
    return "Normal Study";
  };

  const getModeDescription = (mode) => {
    if (mode === "exam") {
      return "Focus on important concepts, definitions, key points, and exam-relevant information.";
    }

    if (mode === "viva") {
      return "Focus on core concepts, short explanations, important viva questions, and answers.";
    }

    return "Create a concise and easy-to-understand learning experience from your material.";
  };

  const getModeIcon = (mode) => {
    if (mode === "exam") {
      return <FiTarget size={17} />;
    }

    if (mode === "viva") {
      return <FiMic size={17} />;
    }

    return <FiBookOpen size={17} />;
  };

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

  const modeClasses = getModeClasses(material.studyMode);

  const hasPdf = Boolean(material.fileUrl);

  const handleOpenPdf = () => {
    if (!material.fileUrl) return;

    window.open(
      material.fileUrl,
      "_blank",
      "noopener,noreferrer"
    );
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
              <div
                className="
                  flex
                  h-11
                  w-11
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-[#6C63FF]/10
                  text-[#8B83FF]
                "
              >
                <FiFileText size={20} />
              </div>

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
                PDF PREVIEW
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
                    Preview your uploaded document
                  </p>
                </div>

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

              {hasPdf ? (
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
                    This is one of the sample materials. PDF
                    preview will be available for newly uploaded
                    files.
                  </p>
                </div>
              )}
            </div>

            {/* ===================================================
                DETAILS
            ==================================================== */}

            <div className="space-y-5 p-5 sm:p-6">
              {/* Material Info */}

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

              {/* Study Mode */}

              <div
                className={`
                  rounded-2xl
                  border
                  p-4
                  ${modeClasses.wrapper}
                `}
              >
                <div className="flex items-start gap-3">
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
                      {getModeDescription(material.studyMode)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Progress */}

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

              {/* AI Information */}

              <div
                className="
                  rounded-2xl
                  border
                  border-[#6C63FF]/15
                  bg-gradient-to-br
                  from-[#6C63FF]/10
                  to-[#00D1FF]/5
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
                      bg-gradient-to-br
                      from-[#6C63FF]
                      to-[#00D1FF]
                      text-white
                    "
                  >
                    <FiZap size={17} />
                  </div>

                  <div>
                    <p
                      className="
                        text-xs
                        font-bold
                        text-[var(--text-primary)]
                      "
                    >
                      AI-powered learning
                    </p>

                    <p
                      className="
                        mt-1
                        text-[10px]
                        leading-5
                        text-[var(--text-muted)]
                      "
                    >
                      Your material will be transformed into
                      interactive learning content based on your
                      selected study mode.
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}

              <div className="grid grid-cols-2 gap-3">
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
                    File type
                  </p>

                  <p
                    className="
                      mt-1
                      text-xs
                      font-bold
                      text-[var(--text-primary)]
                    "
                  >
                    {material.type}
                  </p>
                </div>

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
                    File size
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

              {/* Continue Button */}

              <button
                type="button"
                onClick={() => onContinue(material)}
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
                <FiBookOpen size={17} />

                Continue Studying

                <FiArrowRight
                  size={16}
                  className="
                    transition-transform
                    duration-300
                    group-hover:translate-x-1
                  "
                />
              </button>

              {/* Close */}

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