// Top bar: menu button (mobile), page title, date, Add Medicine and Logout.
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { formatLongDate, getInitials } from "../utils/helpers.js";
import Icon from "./Icon.jsx";
import Logo from "./Logo.jsx";

// Props: title, subtitle, onMenu, onLogout
function Navbar({ title, subtitle, onMenu, onLogout }) {
  const { user } = useAuth();

  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu">
        <Icon name="menu" size={22} />
      </button>

      <Link to="/dashboard" className="topbar-brand">
        <Logo size={30} />
      </Link>

      <div className="topbar-title">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>

      <div className="topbar-actions">
        <span className="date-chip">
          <Icon name="calendar" size={16} />
          {formatLongDate()}
        </span>
        <Link to="/add-medicine" className="btn btn-primary btn-sm topbar-add">
          <Icon name="plus" size={16} />
          <span>Add Medicine</span>
        </Link>
        <div className="topbar-user" title={user?.email}>
          <div className="avatar avatar-sm">{getInitials(user?.name)}</div>
          <span className="topbar-name">{user?.name}</span>
        </div>
        <button className="icon-btn" onClick={onLogout} aria-label="Logout" title="Logout">
          <Icon name="logout" size={20} />
        </button>
      </div>
    </header>
  );
}

export default Navbar;
