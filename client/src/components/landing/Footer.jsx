import {
  FiGithub,
  FiTwitter,
  FiLinkedin,
  FiMail,
} from "react-icons/fi";

const Footer = () => {
  return (
    <footer
      className="
        border-t
        border-[var(--border-color)]
        bg-[var(--bg-secondary)]
        transition-colors
        duration-300
      "
    >
      <div className="mx-auto max-w-7xl px-6 py-14 lg:px-8">
        {/* =====================================================
            MAIN FOOTER
        ====================================================== */}

        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* =================================================
              BRAND
          ================================================== */}

          <div className="lg:col-span-2">
            <a
              href="/"
              className="inline-flex items-center gap-2"
            >
              {/* Logo */}

              <div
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
                  text-white
                  shadow-lg
                  shadow-[#6C63FF]/10
                "
              >
                ✦
              </div>

              {/* Brand Name */}

              <span
                className="
                  text-lg
                  font-bold
                  text-[var(--text-primary)]
                "
              >
                Smart Study Buddy
              </span>
            </a>

            {/* Description */}

            <p
              className="
                mt-5
                max-w-md
                text-sm
                leading-6
                text-[var(--text-muted)]
              "
            >
              Your AI-powered study partner for turning study materials
              into focused learning, interactive practice, and meaningful
              feedback.
            </p>

            {/* =================================================
                SOCIAL
            ================================================== */}

            <div className="mt-6 flex items-center gap-3">
              {/* GitHub */}

              <a
                href="#"
                aria-label="GitHub"
                className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-lg
                  border
                  border-[var(--border-color)]
                  text-[var(--text-muted)]
                  transition-all
                  duration-300
                  hover:-translate-y-0.5
                  hover:border-[#6C63FF]/30
                  hover:bg-[#6C63FF]/[0.06]
                  hover:text-[var(--text-primary)]
                "
              >
                <FiGithub size={16} />
              </a>

              {/* Twitter */}

              <a
                href="#"
                aria-label="Twitter"
                className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-lg
                  border
                  border-[var(--border-color)]
                  text-[var(--text-muted)]
                  transition-all
                  duration-300
                  hover:-translate-y-0.5
                  hover:border-[#6C63FF]/30
                  hover:bg-[#6C63FF]/[0.06]
                  hover:text-[var(--text-primary)]
                "
              >
                <FiTwitter size={16} />
              </a>

              {/* LinkedIn */}

              <a
                href="#"
                aria-label="LinkedIn"
                className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-lg
                  border
                  border-[var(--border-color)]
                  text-[var(--text-muted)]
                  transition-all
                  duration-300
                  hover:-translate-y-0.5
                  hover:border-[#6C63FF]/30
                  hover:bg-[#6C63FF]/[0.06]
                  hover:text-[var(--text-primary)]
                "
              >
                <FiLinkedin size={16} />
              </a>

              {/* Email */}

              <a
                href="mailto:hello@smartstudybuddy.com"
                aria-label="Email"
                className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-lg
                  border
                  border-[var(--border-color)]
                  text-[var(--text-muted)]
                  transition-all
                  duration-300
                  hover:-translate-y-0.5
                  hover:border-[#6C63FF]/30
                  hover:bg-[#6C63FF]/[0.06]
                  hover:text-[var(--text-primary)]
                "
              >
                <FiMail size={16} />
              </a>
            </div>
          </div>

          {/* =================================================
              PRODUCT
          ================================================== */}

          <div>
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--text-primary)]
              "
            >
              Product
            </h3>

            <ul className="mt-5 space-y-3">
              <li>
                <a
                  href="#features"
                  className="
                    text-sm
                    text-[var(--text-muted)]
                    transition-colors
                    duration-300
                    hover:text-[var(--text-primary)]
                  "
                >
                  Features
                </a>
              </li>

              <li>
                <a
                  href="#study-modes"
                  className="
                    text-sm
                    text-[var(--text-muted)]
                    transition-colors
                    duration-300
                    hover:text-[var(--text-primary)]
                  "
                >
                  Study Modes
                </a>
              </li>

              <li>
                <a
                  href="#how-it-works"
                  className="
                    text-sm
                    text-[var(--text-muted)]
                    transition-colors
                    duration-300
                    hover:text-[var(--text-primary)]
                  "
                >
                  How It Works
                </a>
              </li>

              <li>
                <a
                  href="/register"
                  className="
                    text-sm
                    text-[var(--text-muted)]
                    transition-colors
                    duration-300
                    hover:text-[var(--text-primary)]
                  "
                >
                  Get Started
                </a>
              </li>
            </ul>
          </div>

          {/* =================================================
              ACCOUNT
          ================================================== */}

          <div>
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--text-primary)]
              "
            >
              Account
            </h3>

            <ul className="mt-5 space-y-3">
              <li>
                <a
                  href="/login"
                  className="
                    text-sm
                    text-[var(--text-muted)]
                    transition-colors
                    duration-300
                    hover:text-[var(--text-primary)]
                  "
                >
                  Login
                </a>
              </li>

              <li>
                <a
                  href="/register"
                  className="
                    text-sm
                    text-[var(--text-muted)]
                    transition-colors
                    duration-300
                    hover:text-[var(--text-primary)]
                  "
                >
                  Register
                </a>
              </li>

              <li>
                <a
                  href="/dashboard"
                  className="
                    text-sm
                    text-[var(--text-muted)]
                    transition-colors
                    duration-300
                    hover:text-[var(--text-primary)]
                  "
                >
                  Dashboard
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* =====================================================
            BOTTOM
        ====================================================== */}

        <div
          className="
            mt-12
            flex
            flex-col
            gap-4
            border-t
            border-[var(--border-color)]
            pt-6
            transition-colors
            duration-300
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
          {/* Copyright */}

          <p
            className="
              text-xs
              text-[var(--text-muted)]
            "
          >
            © {new Date().getFullYear()} Smart Study Buddy. All rights
            reserved.
          </p>

          {/* Legal Links */}

          <div className="flex gap-5">
            <a
              href="#"
              className="
                text-xs
                text-[var(--text-muted)]
                transition-colors
                duration-300
                hover:text-[var(--text-secondary)]
              "
            >
              Privacy
            </a>

            <a
              href="#"
              className="
                text-xs
                text-[var(--text-muted)]
                transition-colors
                duration-300
                hover:text-[var(--text-secondary)]
              "
            >
              Terms
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;