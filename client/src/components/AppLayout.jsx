// Wraps every logged-in page: sidebar + top bar + page content + logout confirmation.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Sidebar from "./Sidebar.jsx";
import Navbar from "./Navbar.jsx";
import ConfirmDialog from "./ConfirmDialog.jsx";

function AppLayout({ title, subtitle, children }) {
  const { logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success("You have been logged out.");
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <Sidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onLogout={() => {
          setMenuOpen(false);
          setConfirmLogout(true);
        }}
      />
      {menuOpen && <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} />}

      <div className="main-area">
        <Navbar
          title={title}
          subtitle={subtitle}
          onMenu={() => setMenuOpen(true)}
          onLogout={() => setConfirmLogout(true)}
        />
        <main className="content">
          <div className="page">{children}</div>
        </main>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        variant="primary"
        title="Log out?"
        message="You will need to log in again to see your medicines."
        confirmText="Logout"
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </div>
  );
}

export default AppLayout;
