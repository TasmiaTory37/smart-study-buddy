import { Outlet } from "react-router-dom";

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      
      {/* Navbar */}
      <header>
        {/* তোমার Navbar এখানে থাকবে */}
      </header>

      {/* Page Content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer>
        {/* তোমার Footer এখানে থাকবে */}
      </footer>

    </div>
  );
};

export default MainLayout;