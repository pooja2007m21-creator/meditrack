// Shared two-panel layout for the Login and Register pages.
import Icon from "../components/Icon.jsx";
import Logo from "../components/Logo.jsx";

const FEATURES = [
  { icon: "bell", title: "Smart reminder labels", text: "Due Now, Upcoming and Missed at a glance." },
  { icon: "shield", title: "Private and secure", text: "Your medicines are visible only to you." },
  { icon: "checkCircle", title: "Track every dose", text: "Mark medicines as taken in one click." },
];

function AuthShell({ children }) {
  return (
    <div className="auth-layout">
      <aside className="auth-aside">
        <div className="aside-brand">
          <Logo size={44} />
          <span>MediMind</span>
        </div>
        <h2>Never miss a dose again.</h2>
        <p className="aside-lead">A simple, friendly way to organise your daily medicines.</p>
        <ul className="aside-features">
          {FEATURES.map((f) => (
            <li key={f.title}>
              <span className="aside-icon"><Icon name={f.icon} size={20} /></span>
              <div>
                <strong>{f.title}</strong>
                <span>{f.text}</span>
              </div>
            </li>
          ))}
        </ul>
        <p className="aside-note">Educational project. Not a medical product.</p>
      </aside>

      <section className="auth-main">
        <div className="auth-card">
          {/* shown only on small screens, where the left panel is hidden */}
          <div className="auth-brand-mobile">
            <Logo size={44} />
            <span>MediMind</span>
          </div>
          {children}
        </div>
      </section>
    </div>
  );
}

export default AuthShell;
