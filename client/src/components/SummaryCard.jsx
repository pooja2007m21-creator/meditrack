import Icon from "./Icon.jsx";

// Props: label, value, sub (small text), icon, tone (total | due-now | upcoming | missed)
function SummaryCard({ label, value, sub, icon, tone = "total" }) {
  return (
    <div className={`stat-card tone-${tone}`}>
      <div className="stat-icon"><Icon name={icon} size={22} /></div>
      <div className="stat-body">
        <span className="stat-value">{value}</span>
        <span className="stat-label">{label}</span>
        {sub && <span className="stat-sub">{sub}</span>}
      </div>
    </div>
  );
}

export default SummaryCard;
