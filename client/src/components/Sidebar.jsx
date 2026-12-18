import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getInitials } from "../utils/helpers.js";
import Icon from "./Icon.jsx";
import Logo from "./Logo.jsx";

const LINKS = [
  { to: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/medicines", label: "All Medicines", icon: "list" },
  { to: "/add-medicine", label: "Add Medicine", icon: "plus" },
];

// Props: open (mobile drawer), onClose, onLogout
function Sidebar({ open, onClose, onLogout }) {
  const { user } = useAuth();

  return (
    <aside className={`sidebar ${open ? "open" : ""}`} aria-label="Main navigation">
      <div className="sidebar-brand">
        <Logo size={40} />
        <div>
          <strong>MediMind</strong>
          <span>Medicine Reminder</span>
        </div>
        <button className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu">
          <Icon name="x" size={20} />
        </button>
      </div>

      <nav className="sidebar-nav">
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={onClose}
            className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}
          >
            <Icon name={link.icon} size={19} />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-card">
          <div className="avatar">{getInitials(user?.name)}</div>
          <div className="user-info">
            <strong>{user?.name}</strong>
            <span>{user?.email}</span>
          </div>
        </div>
        <button className="side-link logout-link" onClick={onLogout}>
          <Icon name="logout" size={19} />
          Logout
        </button>
        <p className="sidebar-note">Educational project. Not medical advice.</p>
      </div>
    </aside>
  );
}

export default Sidebar;
