import { useEffect, useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import {
  FiChevronDown,
  FiFileText,
  FiGrid,
  FiLogOut,
  FiMenu,
  FiMessageCircle,
  FiSearch,
  FiSettings,
  FiTarget,
  FiTrendingUp,
  FiUser,
  FiX,
  FiZap,
  FiBell,
  FiHome,
  FiArrowLeft,
} from "react-icons/fi";
import { onAuthStateChanged, signOut } from "firebase/auth";

import { auth } from "../../firebase/firebase";
import api from "../../services/api";

const DashboardLayout = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => auth.currentUser);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // =====================================================
  // GET CURRENT USER
  // =====================================================

  useEffect(() => {
    let prefetchTimer = null;

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        navigate("/login");
        return;
      }

      setUser(currentUser);

      // Sync once per session to avoid extra DB writes on every refresh
      const syncKey = `ssb_synced_${currentUser.uid}`;
      if (!sessionStorage.getItem(syncKey)) {
        sessionStorage.setItem(syncKey, "1");
        api
          .post("/auth/sync", {
            name: currentUser.displayName,
            photoURL: currentUser.photoURL,
          })
          .catch(() => {
            sessionStorage.removeItem(syncKey);
          });
      }

      // Delay background prefetch slightly so the active page's own API call runs first
      prefetchTimer = setTimeout(() => {
        const path = window.location.pathname;
        if (!path.includes("/materials")) {
          api
            .get("/materials", { params: { sort: "recent" } })
            .then((res) => {
              const list = res.data?.materials;
              if (Array.isArray(list)) {
                localStorage.setItem(
                  `ssb_materials_${currentUser.uid}`,
                  JSON.stringify(list)
                );
              }
            })
            .catch(() => {});
        }
        if (!path.includes("/quizzes")) {
          api
            .get("/quizzes")
            .then((res) => {
              if (res.data?.quizzes) {
                localStorage.setItem(
                  `ssb_quizzes_${currentUser.uid}`,
                  JSON.stringify({
                    quizzes: res.data.quizzes,
                    stats: res.data.stats,
                  })
                );
              }
            })
            .catch(() => {});
        }
        if (!path.includes("/progress")) {
          api
            .get("/progress")
            .then((res) => {
              if (res.data) {
                localStorage.setItem(
                  `ssb_progress_${currentUser.uid}`,
                  JSON.stringify(res.data)
                );
              }
            })
            .catch(() => {});
        }
        if (path !== "/dashboard") {
          api
            .get("/dashboard")
            .then((res) => {
              if (res.data) {
                localStorage.setItem(
                  `ssb_dashboard_${currentUser.uid}`,
                  JSON.stringify(res.data)
                );
              }
            })
            .catch(() => {});
        }
      }, 600);
    });

    return () => {
      if (prefetchTimer) clearTimeout(prefetchTimer);
      unsubscribe();
    };
  }, [navigate]);

  // =====================================================
  // GO TO HOME
  // =====================================================

  const handleGoHome = () => {
    setSidebarOpen(false);
    setProfileOpen(false);
    navigate("/");
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = async () => {
    try {
      await signOut(auth);

      setProfileOpen(false);
      setSidebarOpen(false);

      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // =====================================================
  // USER INFORMATION
  // =====================================================

  const displayName =
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "Student";

  const email = user?.email || "";

  const avatarLetter = displayName.charAt(0).toUpperCase();

  // =====================================================
  // NAVIGATION
  // =====================================================

  const navigationItems = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: FiGrid,
    },
    {
      label: "Study Materials",
      path: "/dashboard/materials",
      icon: FiFileText,
    },
    {
      label: "AI Tutor",
      path: "/dashboard/ai-tutor",
      icon: FiMessageCircle,
    },
    {
      label: "Quizzes",
      path: "/dashboard/quizzes",
      icon: FiTarget,
    },
    {
      label: "Progress",
      path: "/dashboard/progress",
      icon: FiTrendingUp,
    },
  ];

  // =====================================================
  // PREVENT FLASH BEFORE AUTH CHECK
  // =====================================================

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)]">
        <div className="flex flex-col items-center gap-4">
          <div
            className="
              flex
              h-12
              w-12
              animate-pulse
              items-center
              justify-center
              rounded-2xl
              bg-gradient-to-br
              from-[#6C63FF]
              to-[#00D1FF]
              text-xl
              font-bold
              text-white
            "
          >
            ✦
          </div>

          <p className="text-sm text-[var(--text-muted)]">
            Loading your workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">

      {/* =====================================================
          MOBILE SIDEBAR OVERLAY
      ====================================================== */}

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="
            fixed
            inset-0
            z-40
            bg-black/50
            backdrop-blur-sm
            lg:hidden
          "
        />
      )}

      {/* =====================================================
          SIDEBAR
      ====================================================== */}

      <aside
        className={`
          fixed
          inset-y-0
          left-0
          z-50
          flex
          w-72
          flex-col
          border-r
          border-[var(--border-color)]
          bg-[var(--bg-card)]
          transition-transform
          duration-300
          lg:w-64
          lg:translate-x-0
          ${
            sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >

        {/* -------------------------------------------------
            SIDEBAR HEADER
        -------------------------------------------------- */}

        <div
          className="
            flex
            h-20
            shrink-0
            items-center
            justify-between
            border-b
            border-[var(--border-color)]
            px-5
          "
        >

          {/* Logo + Brand */}

          <button
            type="button"
            onClick={handleGoHome}
            aria-label="Go to Smart Study Buddy home"
            className="
              group
              flex
              items-center
              gap-3
              rounded-xl
              text-left
              transition
              duration-200
              hover:opacity-90
            "
          >

            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-gradient-to-br
                from-[#6C63FF]
                to-[#00D1FF]
                text-lg
                font-bold
                text-white
                shadow-lg
                shadow-[#6C63FF]/20
                transition
                duration-300
                group-hover:scale-105
              "
            >
              ✦
            </div>

            <div>

              <p
                className="
                  text-sm
                  font-bold
                  tracking-tight
                  text-[var(--text-primary)]
                "
              >
                Smart Study
              </p>

              <p
                className="
                  text-xs
                  text-[var(--text-muted)]
                "
              >
                Buddy
              </p>

            </div>

          </button>

          {/* Mobile Close */}

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-lg
              text-[var(--text-muted)]
              transition
              hover:bg-[var(--bg-card-hover)]
              hover:text-[var(--text-primary)]
              lg:hidden
            "
          >
            <FiX size={19} />
          </button>

        </div>

        {/* -------------------------------------------------
            NAVIGATION
        -------------------------------------------------- */}

        <div className="flex-1 overflow-y-auto px-4 py-6">

          <p
            className="
              mb-3
              px-3
              text-[10px]
              font-bold
              uppercase
              tracking-[0.16em]
              text-[var(--text-muted)]
            "
          >
            Workspace
          </p>

          <nav className="space-y-1">

            {navigationItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/dashboard"}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => `
                    group
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    px-3
                    py-3
                    text-sm
                    font-medium
                    transition-all
                    duration-200

                    ${
                      isActive
                        ? `
                          bg-gradient-to-r
                          from-[#6C63FF]/15
                          to-[#00D1FF]/5
                          text-[var(--primary)]
                          shadow-sm
                        `
                        : `
                          text-[var(--text-secondary)]
                          hover:bg-[var(--bg-card-hover)]
                          hover:text-[var(--text-primary)]
                        `
                    }
                  `}
                >

                  {({ isActive }) => (
                    <>
                      <span
                        className={`
                          flex
                          h-9
                          w-9
                          items-center
                          justify-center
                          rounded-lg
                          transition

                          ${
                            isActive
                              ? "bg-[#6C63FF]/15"
                              : "bg-transparent group-hover:bg-[var(--bg-primary)]"
                          }
                        `}
                      >
                        <Icon size={18} />
                      </span>

                      <span>{item.label}</span>

                      {isActive && (
                        <span
                          className="
                            ml-auto
                            h-1.5
                            w-1.5
                            rounded-full
                            bg-[#00D1FF]
                            shadow-[0_0_8px_#00D1FF]
                          "
                        />
                      )}
                    </>
                  )}

                </NavLink>
              );
            })}

          </nav>

          {/* -------------------------------------------------
              AI QUICK ACTION
          -------------------------------------------------- */}

          <div className="mt-8">

            <p
              className="
                mb-3
                px-3
                text-[10px]
                font-bold
                uppercase
                tracking-[0.16em]
                text-[var(--text-muted)]
              "
            >
              Quick Access
            </p>

            <button
              type="button"
              onClick={() => {
                setSidebarOpen(false);
                navigate("/dashboard/ai-tutor");
              }}
              className="
                group
                relative
                w-full
                overflow-hidden
                rounded-2xl
                border
                border-[#6C63FF]/20
                bg-gradient-to-br
                from-[#6C63FF]/10
                to-[#00D1FF]/5
                p-4
                text-left
                transition-all
                duration-300
                hover:-translate-y-0.5
                hover:border-[#6C63FF]/40
              "
            >

              <div
                className="
                  pointer-events-none
                  absolute
                  -right-8
                  -top-8
                  h-20
                  w-20
                  rounded-full
                  bg-[#6C63FF]/20
                  blur-2xl
                "
              />

              <div
                className="
                  relative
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
                "
              >
                <FiZap size={17} />
              </div>

              <p className="relative mt-3 text-xs font-semibold">
                Ask AI Tutor
              </p>

              <p
                className="
                  relative
                  mt-1
                  text-[10px]
                  leading-4
                  text-[var(--text-muted)]
                "
              >
                Get instant help with your studies
              </p>

            </button>

          </div>

          {/* -------------------------------------------------
              BACK TO HOME
          -------------------------------------------------- */}

          <div className="mt-8">

            <button
              type="button"
              onClick={handleGoHome}
              className="
                group
                flex
                w-full
                items-center
                gap-3
                rounded-xl
                border
                border-[var(--border-color)]
                bg-[var(--bg-primary)]
                px-3
                py-3
                text-sm
                font-medium
                text-[var(--text-secondary)]
                transition-all
                duration-300
                hover:border-[#6C63FF]/30
                hover:bg-[var(--bg-card-hover)]
                hover:text-[var(--text-primary)]
              "
            >

              <span
                className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-lg
                  bg-[var(--bg-card)]
                  text-[var(--text-muted)]
                  transition
                  duration-300
                  group-hover:bg-[#6C63FF]/10
                  group-hover:text-[#8B83FF]
                "
              >
                <FiHome size={17} />
              </span>

              <span>Back to Home</span>

              <FiArrowLeft
                size={16}
                className="
                  ml-auto
                  transition-transform
                  duration-300
                  group-hover:-translate-x-1
                "
              />

            </button>

          </div>

        </div>

        {/* -------------------------------------------------
            SIDEBAR FOOTER
        -------------------------------------------------- */}

        <div
          className="
            shrink-0
            border-t
            border-[var(--border-color)]
            p-4
          "
        >

          {/* Settings */}

          <NavLink
            to="/dashboard/settings"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `
              flex
              items-center
              gap-3
              rounded-xl
              px-3
              py-2.5
              text-sm
              transition

              ${
                isActive
                  ? "bg-[var(--primary)]/10 text-[var(--primary)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]"
              }
            `}
          >
            <FiSettings size={17} />
            Settings
          </NavLink>

          {/* Logout */}

          <button
            type="button"
            onClick={handleLogout}
            className="
              mt-1
              flex
              w-full
              items-center
              gap-3
              rounded-xl
              px-3
              py-2.5
              text-sm
              text-red-400
              transition
              hover:bg-red-500/10
            "
          >
            <FiLogOut size={17} />
            Logout
          </button>

        </div>

      </aside>

      {/* =====================================================
          MAIN AREA
      ====================================================== */}

      <div className="min-h-screen lg:pl-64">

        {/* =================================================
            TOPBAR
        ================================================== */}

        <header
          className="
            sticky
            top-0
            z-30
            flex
            h-20
            items-center
            justify-between
            border-b
            border-[var(--border-color)]
            bg-[var(--bg-primary)]/80
            px-4
            backdrop-blur-xl
            sm:px-6
            lg:px-8
          "
        >

          {/* Left */}

          <div className="flex items-center gap-3">

            {/* Mobile Menu */}

            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--border-color)]
                bg-[var(--bg-card)]
                text-[var(--text-secondary)]
                transition
                hover:text-[var(--text-primary)]
                lg:hidden
              "
            >
              <FiMenu size={19} />
            </button>

            {/* Search */}

            <div className="relative hidden w-72 md:block lg:w-80">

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
                  h-10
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
                  transition
                  focus:border-[var(--primary)]/40
                  focus:ring-4
                  focus:ring-[var(--primary)]/10
                "
              />

            </div>

          </div>

          {/* Right */}

          <div className="flex items-center gap-2 sm:gap-3">

            {/* Mobile Search */}

            <button
              type="button"
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--border-color)]
                bg-[var(--bg-card)]
                text-[var(--text-secondary)]
                md:hidden
              "
            >
              <FiSearch size={18} />
            </button>

            {/* Notification */}

            <button
              type="button"
              className="
                relative
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--border-color)]
                bg-[var(--bg-card)]
                text-[var(--text-secondary)]
                transition
                hover:text-[var(--text-primary)]
              "
            >

              <FiBell size={18} />

              <span
                className="
                  absolute
                  right-2.5
                  top-2
                  h-1.5
                  w-1.5
                  rounded-full
                  bg-[#00D1FF]
                  shadow-[0_0_6px_#00D1FF]
                "
              />

            </button>

            {/* Divider */}

            <div
              className="
                hidden
                h-8
                w-px
                bg-[var(--border-color)]
                sm:block
              "
            />

            {/* Profile */}

            <div className="relative">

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
                  p-1.5
                  transition
                  hover:bg-[var(--bg-card-hover)]
                "
              >

                {/* Avatar */}

                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={displayName}
                    className="
                      h-9
                      w-9
                      rounded-xl
                      object-cover
                    "
                  />
                ) : (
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
                      to-[#A855F7]
                      text-sm
                      font-bold
                      text-white
                    "
                  >
                    {avatarLetter}
                  </div>
                )}

                <div className="hidden text-left sm:block">

                  <p className="max-w-28 truncate text-xs font-semibold">
                    {displayName}
                  </p>

                  <p className="max-w-28 truncate text-[10px] text-[var(--text-muted)]">
                    {email}
                  </p>

                </div>

                <FiChevronDown
                  size={15}
                  className="
                    hidden
                    text-[var(--text-muted)]
                    sm:block
                  "
                />

              </button>

              {/* Profile Dropdown */}

              {profileOpen && (
                <div
                  className="
                    absolute
                    right-0
                    top-14
                    z-50
                    w-64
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

                        <p className="truncate text-sm font-semibold">
                          {displayName}
                        </p>

                        <p className="truncate text-xs text-[var(--text-muted)]">
                          {email}
                        </p>

                      </div>

                    </div>

                  </div>

                  {/* Profile */}

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/dashboard/profile");
                    }}
                    className="
                      flex
                      w-full
                      items-center
                      gap-3
                      rounded-xl
                      px-3
                      py-2.5
                      text-sm
                      text-[var(--text-secondary)]
                      transition
                      hover:bg-[var(--bg-card-hover)]
                      hover:text-[var(--text-primary)]
                    "
                  >
                    <FiUser size={17} />
                    Profile
                  </button>

                  {/* Settings */}

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/dashboard/settings");
                    }}
                    className="
                      flex
                      w-full
                      items-center
                      gap-3
                      rounded-xl
                      px-3
                      py-2.5
                      text-sm
                      text-[var(--text-secondary)]
                      transition
                      hover:bg-[var(--bg-card-hover)]
                      hover:text-[var(--text-primary)]
                    "
                  >
                    <FiSettings size={17} />
                    Settings
                  </button>

                  {/* Back to Home */}

                  <button
                    type="button"
                    onClick={handleGoHome}
                    className="
                      flex
                      w-full
                      items-center
                      gap-3
                      rounded-xl
                      px-3
                      py-2.5
                      text-sm
                      text-[var(--text-secondary)]
                      transition
                      hover:bg-[var(--bg-card-hover)]
                      hover:text-[var(--text-primary)]
                    "
                  >
                    <FiHome size={17} />
                    Back to Home
                  </button>

                  <div className="my-1 h-px bg-[var(--border-color)]" />

                  {/* Logout */}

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
                      text-red-400
                      transition
                      hover:bg-red-500/10
                    "
                  >
                    <FiLogOut size={17} />
                    Logout
                  </button>

                </div>
              )}

            </div>

          </div>

        </header>

        {/* =================================================
            PAGE CONTENT
        ================================================== */}

        <main
          className="
            min-h-[calc(100vh-5rem)]
            px-4
            py-6
            sm:px-6
            sm:py-8
            lg:px-8
          "
        >
          <Outlet />
        </main>

      </div>

    </div>
  );
};

export default DashboardLayout;