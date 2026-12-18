import Icon from "./Icon.jsx";
import { statusSlug } from "../utils/reminder.js";

const ICONS = { "Due Now": "bell", Upcoming: "clock", Missed: "alert", Taken: "checkCircle" };

function StatusBadge({ label }) {
  return (
    <span className={`badge badge-${statusSlug(label)}`}>
      <Icon name={ICONS[label]} size={13} />
      {label}
    </span>
  );
}

export default StatusBadge;
