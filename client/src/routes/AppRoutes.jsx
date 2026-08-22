import { Routes, Route } from "react-router-dom";

// Layouts
import MainLayout from "../layouts/MainLayout/MainLayout";
import DashboardLayout from "../layouts/DashboardLayout/DashboardLayout";

// Public Pages
import Home from "../pages/Home/Home";

// Auth
import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";

// Dashboard Pages
import Dashboard from "../pages/Dashboard/Dashboard";
import StudyMaterials from "../pages/Dashboard/StudyMaterials/StudyMaterials";
import AITutor from "../pages/Dashboard/AITutor";
import Quizzes from "../pages/Dashboard/Quizzes";
import Progress from "../pages/Dashboard/Progress";
import Profile from "../pages/Dashboard/Profile";
import Settings from "../pages/Dashboard/Settings";

const AppRoutes = () => {
  return (
    <Routes>

      {/* =====================================================
          PUBLIC PAGES
      ====================================================== */}

      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
      </Route>


      {/* =====================================================
          AUTHENTICATION
      ====================================================== */}

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      



      {/* =====================================================
          DASHBOARD
      ====================================================== */}

      <Route
        path="/dashboard"
        element={<DashboardLayout />}
      >
        {/* /dashboard */}
        <Route index element={<Dashboard />} />

        {/* /dashboard/materials */}
        <Route
          path="materials"
          element={<StudyMaterials />}
        />

        {/* /dashboard/ai-tutor */}
        <Route
          path="ai-tutor"
          element={<AITutor />}
        />

        {/* /dashboard/quizzes */}
        <Route
          path="quizzes"
          element={<Quizzes />}
        />

        {/* /dashboard/progress */}
        <Route
          path="progress"
          element={<Progress />}
        />

        {/* /dashboard/profile */}
        <Route
          path="profile"
          element={<Profile />}
        />

        {/* /dashboard/settings */}
        <Route
          path="settings"
          element={<Settings />}
        />
      </Route>

    </Routes>
  );
};

export default AppRoutes;