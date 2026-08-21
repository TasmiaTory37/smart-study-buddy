import { useEffect, useState } from "react";
import {
  FiArrowRight,
  FiChevronDown,
  FiGrid,
  FiLogOut,
  FiMenu,
  FiUser,
  FiX,
} from "react-icons/fi";
import { onAuthStateChanged, signOut } from "firebase/auth";

import ThemeToggle from "../ThemeToggle";
import { auth } from "../../firebase/firebase";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);

  // =====================================================
  // FIREBASE AUTH STATE
  // =====================================================

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  // =====================================================
  // CLOSE MOBILE MENU
  // =====================================================

  const closeMenu = () => {
    setIsOpen(false);
  };

  // =====================================================
  // NAVIGATION LINKS
  // =====================================================

  const navLinks = [
    {
      name: "Features",
      href: "#features",
    },
    {
      name: "How It Works",
      href: "#how-it-works",
    },
    {
      name: "Study Modes",
      href: "#study-modes",
    },
  ];

  // =====================================================
  // USER INFORMATION
  // =====================================================

  const displayName =
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "Student";

  const avatarLetter = displayName
    .charAt(0)
    .toUpperCase();

  // =====================================================
  // DASHBOARD NAVIGATION
  // =====================================================

  const goToDashboard = () => {
    setProfileOpen(false);
    closeMenu();

    window.location.href = "/dashboard";
  };

  // =====================================================
  // PROFILE NAVIGATION
  // =====================================================

  const goToProfile = () => {
    setProfileOpen(false);
    closeMenu();

    window.location.href = "/dashboard/profile";
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = async () => {
    try {
      await signOut(auth);

      // Close all menus
      setProfileOpen(false);
      setIsOpen(false);

      // Redirect to login page
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <header
      className="
        fixed
        left-0
        top-0
        z-50
        w-full
        border-b
        border-[var(--border-color)]
        bg-[var(--bg-primary)]
        transition-colors
        duration-300
      "
    >
      {/* =====================================================
          NAVBAR
      ====================================================== */}

      <nav
        className="
          mx-auto
          flex
          h-[72px]
          w-full
          max-w-7xl
          items-center
          justify-between
          px-4
          sm:px-6
          lg:h-20
          lg:px-8
        "
      >
        {/* =====================================================
            LOGO
        ====================================================== */}

        <a
          href="/"
          onClick={closeMenu}
          className="
            group
            flex
            min-w-0
            items-center
            gap-2.5
          "
        >
          {/* Logo Icon */}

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
              text-base
              font-bold
              text-white
              shadow-lg
              shadow-[#6C63FF]/20
              transition-all
              duration-300
              group-hover:scale-105
              group-hover:shadow-[#6C63FF]/30
              sm:h-10
              sm:w-10
              sm:text-lg
            "
          >
            ✦
          </div>

          {/* Logo Text */}

          <span
            className="
              truncate
              text-[15px]
              font-semibold
              tracking-tight
              text-[var(--text-primary)]
              transition-colors
              duration-300
              sm:text-lg
            "
          >
            Smart Study
            <span className="text-[#6C63FF]"> Buddy</span>
          </span>
        </a>

        {/* =====================================================
            DESKTOP NAVIGATION
        ====================================================== */}

        <div className="hidden items-center gap-7 md:flex lg:gap-9">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="
                group
                relative
                py-2
                text-sm
                font-medium
                text-[var(--text-secondary)]
                transition-colors
                duration-200
                hover:text-[var(--text-primary)]
              "
            >
              {link.name}

              {/* Hover underline */}

              <span
                className="
                  absolute
                  bottom-0
                  left-1/2
                  h-px
                  w-0
                  -translate-x-1/2
                  bg-gradient-to-r
                  from-[#6C63FF]
                  to-[#00D1FF]
                  transition-all
                  duration-300
                  group-hover:w-full
                "
              />
            </a>
          ))}
        </div>

        {/* =====================================================
            DESKTOP ACTIONS
        ====================================================== */}

        <div className="hidden items-center gap-3 md:flex">

          {/* Theme Toggle */}

          <ThemeToggle />

          {/* =================================================
              LOGGED IN USER
          ================================================= */}

          {user ? (
            <div className="relative">

              {/* User Button */}

              <button
                type="button"
                onClick={() =>
                  setProfileOpen((prev) => !prev)
                }
                className="
                  flex
                  items-center
                  gap-2.5
                  rounded-xl
                  border
                  border-[var(--border-color)]
                  bg-[var(--bg-card)]
                  px-2
                  py-1.5
                  transition-all
                  duration-200
                  hover:border-[var(--primary)]/30
                  hover:bg-[var(--bg-card-hover)]
                "
              >

                {/* Avatar */}

                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={displayName}
                    className="
                      h-8
                      w-8
                      rounded-lg
                      object-cover
                    "
                  />
                ) : (
                  <div
                    className="
                      flex
                      h-8
                      w-8
                      items-center
                      justify-center
                      rounded-lg
                      bg-gradient-to-br
                      from-[#6C63FF]
                      to-[#A855F7]
                      text-xs
                      font-bold
                      text-white
                    "
                  >
                    {avatarLetter}
                  </div>
                )}

                {/* Name */}

                <div className="hidden max-w-28 text-left lg:block">
                  <p
                    className="
                      truncate
                      text-xs
                      font-semibold
                      text-[var(--text-primary)]
                    "
                  >
                    {displayName}
                  </p>

                  <p
                    className="
                      text-[10px]
                      text-[var(--text-muted)]
                    "
                  >
                    Logged in
                  </p>
                </div>

                <FiChevronDown
                  size={15}
                  className="text-[var(--text-muted)]"
                />

              </button>

              {/* =================================================
                  PROFILE DROPDOWN
              ================================================== */}

              {profileOpen && (
                <div
                  className="
                    absolute
                    right-0
                    top-14
                    z-50
                    w-60
                    overflow-hidden
                    rounded-2xl
                    border
                    border-[var(--border-color)]
                    bg-[var(--bg-card)]
                    p-2
                    shadow-2xl
                  "
                >

                  {/* User Info */}

                  <div
                    className="
                      mb-2
                      border-b
                      border-[var(--border-color)]
                      px-3
                      py-3
                    "
                  >
                    <div className="flex items-center gap-3">

                      {user?.photoURL ? (
                        <img
                          src={user.photoURL}
                          alt={displayName}
                          className="
                            h-10
                            w-10
                            rounded-xl
                            object-cover
                          "
                        />
                      ) : (
                        <div
                          className="
                            flex
                            h-10
                            w-10
                            items-center
                            justify-center
                            rounded-xl
                            bg-gradient-to-br
                            from-[#6C63FF]
                            to-[#A855F7]
                            text-sm
                            font-bold
                            text-white
                          "
                        >
                          {avatarLetter}
                        </div>
                      )}

                      <div className="min-w-0">

                        <p
                          className="
                            truncate
                            text-sm
                            font-semibold
                            text-[var(--text-primary)]
                          "
                        >
                          {displayName}
                        </p>

                        <p
                          className="
                            truncate
                            text-xs
                            text-[var(--text-muted)]
                          "
                        >
                          {user?.email}
                        </p>

                      </div>

                    </div>
                  </div>

                  {/* =================================================
                      DASHBOARD
                  ================================================== */}

                  <button
                    type="button"
                    onClick={goToDashboard}
                    className="
                      flex
                      w-full
                      items-center
                      gap-3
                      rounded-xl
                      px-3
                      py-2.5
                      text-sm
                      font-medium
                      text-[var(--text-secondary)]
                      transition-all
                      duration-200
                      hover:bg-[var(--bg-card-hover)]
                      hover:text-[var(--text-primary)]
                    "
                  >
                    <FiGrid size={17} />

                    Dashboard
                  </button>

                  {/* =================================================
                      PROFILE
                  ================================================== */}

                  <button
                    type="button"
                    onClick={goToProfile}
                    className="
                      flex
                      w-full
                      items-center
                      gap-3
                      rounded-xl
                      px-3
                      py-2.5
                      text-sm
                      font-medium
                      text-[var(--text-secondary)]
                      transition-all
                      duration-200
                      hover:bg-[var(--bg-card-hover)]
                      hover:text-[var(--text-primary)]
                    "
                  >
                    <FiUser size={17} />

                    Profile
                  </button>

                  {/* Divider */}

                  <div className="my-1 h-px bg-[var(--border-color)]" />

                  {/* =================================================
                      LOGOUT
                  ================================================== */}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="
                      flex
                      w-full
                      items-center
                      gap-3
                      rounded-xl
                      px-3
                      py-2.5
                      text-sm
                      font-medium
                      text-red-400
                      transition-all
                      duration-200
                      hover:bg-red-500/10
                      hover:text-red-300
                    "
                  >
                    <FiLogOut size={17} />

                    Logout
                  </button>

                </div>
              )}
            </div>
          ) : (
            <>
              {/* =================================================
                  LOGIN
              ================================================== */}

              <a
                href="/login"
                className="
                  rounded-lg
                  px-3
                  py-2
                  text-sm
                  font-medium
                  text-[var(--text-secondary)]
                  transition-colors
                  duration-200
                  hover:text-[var(--text-primary)]
                "
              >
                Login
              </a>

              {/* =================================================
                  GET STARTED
              ================================================== */}

              <a
                href="/register"
                className="
                  group
                  flex
                  items-center
                  gap-2
                  rounded-xl
                  bg-[var(--primary)]
                  px-4
                  py-2.5
                  text-sm
                  font-semibold
                  text-white
                  shadow-lg
                  shadow-[#6C63FF]/20
                  transition-all
                  duration-300
                  hover:-translate-y-0.5
                  hover:bg-[var(--primary-hover)]
                  hover:shadow-[#6C63FF]/30
                  sm:px-5
                "
              >
                Get Started

                <FiArrowRight
                  size={16}
                  className="
                    transition-transform
                    duration-300
                    group-hover:translate-x-1
                  "
                />
              </a>
            </>
          )}
        </div>

        {/* =====================================================
            MOBILE MENU BUTTON
        ====================================================== */}

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-xl
            border
            border-[var(--border-color)]
            bg-[var(--bg-card)]
            text-[var(--text-secondary)]
            transition-all
            duration-200
            hover:bg-[var(--bg-card-hover)]
            hover:text-[var(--text-primary)]
            active:scale-95
            md:hidden
          "
          aria-label={
            isOpen
              ? "Close navigation menu"
              : "Open navigation menu"
          }
          aria-expanded={isOpen}
        >
          {isOpen ? (
            <FiX size={21} />
          ) : (
            <FiMenu size={21} />
          )}
        </button>
      </nav>

      {/* =====================================================
          MOBILE MENU
      ====================================================== */}

      <div
        className={`
          overflow-hidden
          border-t
          border-[var(--border-color)]
          bg-[var(--bg-primary)]
          transition-all
          duration-300
          md:hidden

          ${
            isOpen
              ? "max-h-[750px] opacity-100"
              : "pointer-events-none max-h-0 opacity-0"
          }
        `}
      >
        <div
          className="
            mx-auto
            max-w-7xl
            px-4
            pb-5
            pt-4
            sm:px-6
          "
        >

          {/* =================================================
              MOBILE LINKS
          ================================================== */}

          <div className="flex flex-col gap-1">

            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={closeMenu}
                className="
                  rounded-xl
                  px-4
                  py-3
                  text-sm
                  font-medium
                  text-[var(--text-secondary)]
                  transition-all
                  duration-200
                  hover:bg-[var(--bg-card-hover)]
                  hover:text-[var(--text-primary)]
                  active:bg-[var(--bg-card-hover)]
                "
              >
                {link.name}
              </a>
            ))}

          </div>

          {/* =================================================
              MOBILE ACTIONS
          ================================================== */}

          <div
            className="
              mt-3
              border-t
              border-[var(--border-color)]
              pt-4
            "
          >

            {/* Theme */}

            <div
              className="
                flex
                items-center
                justify-between
                rounded-xl
                px-4
                py-3
              "
            >
              <span
                className="
                  text-sm
                  font-medium
                  text-[var(--text-secondary)]
                "
              >
                Theme
              </span>

              <ThemeToggle />
            </div>

            {/* =================================================
                LOGGED IN MOBILE
            ================================================== */}

            {user ? (
              <div className="mt-2">

                {/* User Info */}

                <div
                  className="
                    flex
                    items-center
                    gap-3
                    rounded-2xl
                    border
                    border-[var(--border-color)]
                    bg-[var(--bg-card)]
                    px-4
                    py-3
                  "
                >

                  {/* Avatar */}

                  {user?.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={displayName}
                      className="
                        h-10
                        w-10
                        rounded-xl
                        object-cover
                      "
                    />
                  ) : (
                    <div
                      className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-xl
                        bg-gradient-to-br
                        from-[#6C63FF]
                        to-[#A855F7]
                        text-sm
                        font-bold
                        text-white
                      "
                    >
                      {avatarLetter}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">

                    <p
                      className="
                        truncate
                        text-sm
                        font-semibold
                        text-[var(--text-primary)]
                      "
                    >
                      {displayName}
                    </p>

                    <p
                      className="
                        truncate
                        text-xs
                        text-[var(--text-muted)]
                      "
                    >
                      {user?.email}
                    </p>

                  </div>

                </div>

                {/* Dashboard */}

                <button
                  type="button"
                  onClick={goToDashboard}
                  className="
                    mt-2
                    flex
                    w-full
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
                    shadow-[#6C63FF]/20
                    transition-all
                    duration-300
                    hover:bg-[var(--primary-hover)]
                    active:scale-[0.98]
                  "
                >
                  <FiGrid size={17} />

                  Dashboard

                  <FiArrowRight size={16} />
                </button>

                {/* Profile */}

                <button
                  type="button"
                  onClick={goToProfile}
                  className="
                    mt-2
                    flex
                    w-full
                    items-center
                    justify-center
                    gap-2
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
                    duration-200
                    hover:bg-[var(--bg-card-hover)]
                    hover:text-[var(--text-primary)]
                  "
                >
                  <FiUser size={17} />

                  View Profile
                </button>

                {/* =================================================
                    MOBILE LOGOUT
                ================================================== */}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="
                    mt-2
                    flex
                    w-full
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    border
                    border-red-500/20
                    bg-red-500/5
                    px-5
                    py-3
                    text-sm
                    font-medium
                    text-red-400
                    transition-all
                    duration-200
                    hover:border-red-500/30
                    hover:bg-red-500/10
                    hover:text-red-300
                    active:scale-[0.98]
                  "
                >
                  <FiLogOut size={17} />

                  Logout
                </button>

              </div>
            ) : (
              <>
                {/* =================================================
                    LOGIN
                ================================================== */}

                <a
                  href="/login"
                  onClick={closeMenu}
                  className="
                    mt-1
                    block
                    rounded-xl
                    px-4
                    py-3
                    text-sm
                    font-medium
                    text-[var(--text-secondary)]
                    transition-colors
                    hover:bg-[var(--bg-card-hover)]
                    hover:text-[var(--text-primary)]
                  "
                >
                  Login
                </a>

                {/* =================================================
                    GET STARTED
                ================================================== */}

                <a
                  href="/register"
                  onClick={closeMenu}
                  className="
                    mt-2
                    flex
                    w-full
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
                    shadow-[#6C63FF]/20
                    transition-all
                    duration-300
                    hover:bg-[var(--primary-hover)]
                    active:scale-[0.98]
                  "
                >
                  Get Started

                  <FiArrowRight size={16} />
                </a>
              </>
            )}

          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;