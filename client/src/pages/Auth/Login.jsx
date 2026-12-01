import { useState } from "react";
import { motion } from "framer-motion";
import {
  FiArrowLeft,
  FiArrowRight,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiShield,
} from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { useNavigate } from "react-router-dom";

import { auth } from "../../firebase/firebase";
import api from "../../services/api";

const Login = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [error, setError] = useState("");

  // =====================================================
  // EMAIL + PASSWORD LOGIN
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    const email = e.currentTarget.email.value.trim();
    const password = e.currentTarget.password.value;

    try {
      // Remember me functionality
      await setPersistence(
        auth,
        rememberMe
          ? browserLocalPersistence
          : browserSessionPersistence
      );

      // Firebase Email/Password Login
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      console.log("Login successful:", user);

      await api
        .post("/auth/sync", {
          name: user.displayName,
          photoURL: user.photoURL,
        })
        .catch(() => {});

      // Redirect to Dashboard
      navigate("/dashboard");
    } catch (error) {
      console.error("Login error:", error);

      switch (error.code) {
        case "auth/invalid-email":
          setError("Please enter a valid email address.");
          break;

        case "auth/invalid-credential":
          setError("Invalid email or password.");
          break;

        case "auth/user-not-found":
          setError("No account found with this email.");
          break;

        case "auth/wrong-password":
          setError("Incorrect password.");
          break;

        case "auth/user-disabled":
          setError("This account has been disabled.");
          break;

        case "auth/too-many-requests":
          setError(
            "Too many unsuccessful attempts. Please try again later."
          );
          break;

        default:
          setError("Unable to sign in. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // GOOGLE LOGIN
  // =====================================================

  const handleGoogleLogin = async () => {
    setError("");
    setGoogleLoading(true);

    try {
      const provider = new GoogleAuthProvider();

      provider.setCustomParameters({
        prompt: "select_account",
      });

      // Remember me functionality
      await setPersistence(
        auth,
        rememberMe
          ? browserLocalPersistence
          : browserSessionPersistence
      );

      // Google Login
      const result = await signInWithPopup(auth, provider);

      const user = result.user;

      console.log("Google login successful:", user);

      await api
        .post("/auth/sync", {
          name: user.displayName,
          photoURL: user.photoURL,
        })
        .catch(() => {});

      // Redirect to Dashboard
      navigate("/dashboard");
    } catch (error) {
      console.error("Google login error:", error);

      switch (error.code) {
        case "auth/popup-closed-by-user":
          setError("Google sign-in was cancelled.");
          break;

        case "auth/popup-blocked":
          setError(
            "Google sign-in popup was blocked. Please allow popups."
          );
          break;

        case "auth/cancelled-popup-request":
          setError("Google sign-in was cancelled.");
          break;

        case "auth/account-exists-with-different-credential":
          setError(
            "An account already exists with this email using another sign-in method."
          );
          break;

        default:
          setError(
            "Unable to sign in with Google. Please try again."
          );
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-300">
      <div className="flex min-h-screen w-full">

        {/* =====================================================
            LEFT SIDE — BRAND / VISUAL
        ====================================================== */}

        <section className="relative hidden overflow-hidden lg:flex lg:w-[48%] xl:w-1/2">
          <div className="absolute inset-0 bg-[var(--bg-primary)]" />

          {/* Glow */}
          <div className="pointer-events-none absolute -left-32 top-1/4 h-80 w-80 rounded-full bg-[#6C63FF]/10 blur-[120px]" />

          <div className="pointer-events-none absolute bottom-10 right-[-100px] h-72 w-72 rounded-full bg-[#00D1FF]/8 blur-[120px]" />

          <div className="relative z-10 flex w-full flex-col justify-between px-10 py-10 xl:px-16">

            {/* =====================================================
                LOGO
            ====================================================== */}

            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex w-fit items-center gap-3"
            >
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
                  to-[#00D1FF]
                  text-lg
                  font-bold
                  text-white
                  shadow-lg
                  shadow-[#6C63FF]/20
                "
              >
                ✦
              </div>

              <span className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
                Smart Study Buddy
              </span>
            </button>

            {/* =====================================================
                MAIN VISUAL
            ====================================================== */}

            <div className="max-w-lg">

              {/* Small Label */}

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="
                  mb-6
                  inline-flex
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-[var(--border-color)]
                  bg-[var(--bg-card)]
                  px-3.5
                  py-2
                "
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#00D1FF]" />

                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Your AI Study Partner
                </span>
              </motion.div>

              {/* Heading */}

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="
                  text-4xl
                  font-bold
                  leading-[1.12]
                  tracking-tight
                  text-[var(--text-primary)]
                  xl:text-5xl
                "
              >
                Learn smarter.
                <br />

                <span className="bg-gradient-to-r from-[#6C63FF] via-[#A855F7] to-[#00D1FF] bg-clip-text text-transparent">
                  Understand better.
                </span>
              </motion.h1>

              {/* Description */}

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="
                  mt-6
                  max-w-md
                  text-base
                  leading-7
                  text-[var(--text-muted)]
                "
              >
                Turn your study materials into simple explanations,
                interactive quizzes, and personalized practice with
                your AI-powered study partner.
              </motion.p>

              {/* =====================================================
                  FEATURE CARDS
              ====================================================== */}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="mt-10 space-y-3"
              >

                {/* Feature 1 */}

                <div
                  className="
                    flex
                    items-center
                    gap-4
                    rounded-2xl
                    border
                    border-[var(--border-color)]
                    bg-[var(--bg-card)]
                    p-4
                    backdrop-blur-xl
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
                      bg-[#6C63FF]/10
                      text-[#8B83FF]
                    "
                  >
                    <FiShield size={18} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Personalized Learning
                    </p>

                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      Study at your own pace
                    </p>
                  </div>
                </div>

                {/* Feature 2 */}

                <div
                  className="
                    flex
                    items-center
                    gap-4
                    rounded-2xl
                    border
                    border-[var(--border-color)]
                    bg-[var(--bg-card)]
                    p-4
                    backdrop-blur-xl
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
                      bg-[#00D1FF]/10
                      text-[#22D3EE]
                    "
                  >
                    <FiArrowRight size={18} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Learn • Practice • Improve
                    </p>

                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      Everything in one place
                    </p>
                  </div>
                </div>

              </motion.div>
            </div>

            {/* Bottom Text */}

            <p className="text-xs text-[var(--text-muted)]">
              © {new Date().getFullYear()} Smart Study Buddy
            </p>

          </div>
        </section>

        {/* =====================================================
            RIGHT SIDE — LOGIN FORM
        ====================================================== */}

        <section
          className="
            flex
            min-h-screen
            w-full
            items-center
            justify-center
            bg-[var(--bg-primary)]
            px-5
            py-10
            sm:px-8
            lg:w-[52%]
            xl:w-1/2
          "
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              ease: "easeOut",
            }}
            className="w-full max-w-md"
          >

            {/* =====================================================
                MOBILE LOGO
            ====================================================== */}

            <div className="mb-10 flex justify-center lg:hidden">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="inline-flex items-center gap-3"
              >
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
                    to-[#00D1FF]
                    text-lg
                    font-bold
                    text-white
                  "
                >
                  ✦
                </div>

                <span className="text-lg font-bold text-[var(--text-primary)]">
                  Smart Study Buddy
                </span>
              </button>
            </div>

            {/* =====================================================
                HEADER
            ====================================================== */}

            <div className="text-center sm:text-left">

              <h2
                className="
                  text-3xl
                  font-bold
                  tracking-tight
                  text-[var(--text-primary)]
                  sm:text-4xl
                "
              >
                Welcome back
              </h2>

              <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">
                Sign in to continue your learning journey.
              </p>

              {/* =====================================================
                  BACK TO HOME BUTTON
              ====================================================== */}

              <button
                type="button"
                onClick={() => navigate("/")}
                className="
                  mt-5
                  inline-flex
                  items-center
                  gap-2
                  rounded-lg
                  border
                  border-[var(--border-color)]
                  bg-[var(--bg-card)]
                  px-3.5
                  py-2
                  text-xs
                  font-medium
                  text-[var(--text-secondary)]
                  transition-all
                  duration-300
                  hover:-translate-x-0.5
                  hover:border-[var(--primary)]/30
                  hover:bg-[var(--bg-card-hover)]
                  hover:text-[var(--text-primary)]
                "
              >
                <FiArrowLeft size={15} />

                Back to Home
              </button>

            </div>

            {/* =====================================================
                LOGIN CARD
            ====================================================== */}

            <div
              className="
                mt-8
                rounded-3xl
                border
                border-[var(--border-color)]
                bg-[var(--bg-card)]
                p-5
                shadow-xl
                shadow-black/5
                sm:p-7
              "
            >

              {/* Error Message */}

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="
                    mb-5
                    rounded-xl
                    border
                    border-red-500/20
                    bg-red-500/10
                    px-4
                    py-3
                    text-sm
                    text-red-400
                  "
                >
                  {error}
                </motion.div>
              )}

              {/* =====================================================
                  GOOGLE BUTTON
              ====================================================== */}

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleLoading || loading}
                className="
                  group
                  flex
                  w-full
                  items-center
                  justify-center
                  gap-3
                  rounded-xl
                  border
                  border-[var(--border-color)]
                  bg-[var(--bg-card)]
                  px-4
                  py-3.5
                  text-sm
                  font-medium
                  text-[var(--text-primary)]
                  transition-all
                  duration-300
                  hover:border-[var(--primary)]/30
                  hover:bg-[var(--bg-card-hover)]
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                "
              >
                {googleLoading ? (
                  <span
                    className="
                      h-5
                      w-5
                      animate-spin
                      rounded-full
                      border-2
                      border-[var(--border-color)]
                      border-t-[var(--primary)]
                    "
                  />
                ) : (
                  <FcGoogle
                    size={20}
                    className="
                      transition-transform
                      duration-300
                      group-hover:scale-105
                    "
                  />
                )}

                <span>
                  {googleLoading
                    ? "Signing in..."
                    : "Continue with Google"}
                </span>
              </button>

              {/* =====================================================
                  DIVIDER
              ====================================================== */}

              <div className="my-7 flex items-center gap-4">

                <div className="h-px flex-1 bg-[var(--border-color)]" />

                <span className="text-xs text-[var(--text-muted)]">
                  OR
                </span>

                <div className="h-px flex-1 bg-[var(--border-color)]" />

              </div>

              {/* =====================================================
                  FORM
              ====================================================== */}

              <form
                onSubmit={handleSubmit}
                className="space-y-5"
              >

                {/* =====================================================
                    EMAIL
                ====================================================== */}

                <div>

                  <label
                    htmlFor="email"
                    className="
                      mb-2
                      block
                      text-sm
                      font-medium
                      text-[var(--text-secondary)]
                    "
                  >
                    Email address
                  </label>

                  <div className="relative">

                    <FiMail
                      size={18}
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
                      id="email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                      disabled={loading}
                      className="
                        w-full
                        rounded-xl
                        border
                        border-[var(--border-color)]
                        bg-[var(--bg-primary)]
                        py-3.5
                        pl-11
                        pr-4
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

                </div>

                {/* =====================================================
                    PASSWORD
                ====================================================== */}

                <div>

                  <div className="mb-2 flex items-center justify-between">

                    <label
                      htmlFor="password"
                      className="
                        text-sm
                        font-medium
                        text-[var(--text-secondary)]
                      "
                    >
                      Password
                    </label>

                    <button
                      type="button"
                      onClick={() => navigate("/forgot-password")}
                      className="
                        text-xs
                        font-medium
                        text-[var(--primary)]
                        transition-colors
                        duration-300
                        hover:text-[var(--primary-hover)]
                      "
                    >
                      Forgot password?
                    </button>

                  </div>

                  <div className="relative">

                    <FiLock
                      size={18}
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
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                      disabled={loading}
                      className="
                        w-full
                        rounded-xl
                        border
                        border-[var(--border-color)]
                        bg-[var(--bg-primary)]
                        py-3.5
                        pl-11
                        pr-12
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

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((prev) => !prev)
                      }
                      disabled={loading}
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      className="
                        absolute
                        right-3
                        top-1/2
                        flex
                        h-8
                        w-8
                        -translate-y-1/2
                        items-center
                        justify-center
                        rounded-lg
                        text-[var(--text-muted)]
                        transition-colors
                        duration-200
                        hover:bg-[var(--bg-card-hover)]
                        hover:text-[var(--text-primary)]
                      "
                    >
                      {showPassword ? (
                        <FiEyeOff size={17} />
                      ) : (
                        <FiEye size={17} />
                      )}
                    </button>

                  </div>

                </div>

                {/* =====================================================
                    REMEMBER ME
                ====================================================== */}

                <div className="flex items-center">

                  <label className="flex cursor-pointer items-center gap-2.5">

                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) =>
                        setRememberMe(e.target.checked)
                      }
                      disabled={loading || googleLoading}
                      className="
                        h-4
                        w-4
                        cursor-pointer
                        rounded
                        border-[var(--border-color)]
                        accent-[#6C63FF]
                      "
                    />

                    <span className="text-xs text-[var(--text-muted)]">
                      Remember me
                    </span>

                  </label>

                </div>

                {/* =====================================================
                    SUBMIT
                ====================================================== */}

                <button
                  type="submit"
                  disabled={loading || googleLoading}
                  className="
                    group
                    flex
                    w-full
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    bg-[var(--primary)]
                    px-4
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
                    hover:shadow-[var(--primary)]/25
                    active:translate-y-0
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                >
                  {loading ? (
                    <>
                      <span
                        className="
                          h-5
                          w-5
                          animate-spin
                          rounded-full
                          border-2
                          border-white/30
                          border-t-white
                        "
                      />

                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign in

                      <FiArrowRight
                        size={18}
                        className="
                          transition-transform
                          duration-300
                          group-hover:translate-x-1
                        "
                      />
                    </>
                  )}
                </button>

              </form>

            </div>

            {/* =====================================================
                REGISTER
            ====================================================== */}

            <p className="mt-7 text-center text-sm text-[var(--text-muted)]">
              Don't have an account?{" "}

              <button
                type="button"
                onClick={() => navigate("/register")}
                className="
                  font-semibold
                  text-[var(--primary)]
                  transition-colors
                  duration-300
                  hover:text-[var(--primary-hover)]
                "
              >
                Create an account
              </button>
            </p>

            {/* =====================================================
                SECURITY NOTE
            ====================================================== */}

            <div className="mt-8 flex items-center justify-center gap-2">

              <FiShield
                size={14}
                className="text-[var(--text-muted)]"
              />

              <span className="text-[11px] text-[var(--text-muted)]">
                Your account information is securely protected.
              </span>

            </div>

          </motion.div>
        </section>
      </div>
    </main>
  );
};

export default Login;