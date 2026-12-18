import { useNavigate } from "react-router-dom";
import Icon from "./Icon.jsx";
import Spinner from "./Spinner.jsx";
import StatusBadge from "./StatusBadge.jsx";
import { describeTiming, formatDate, formatTime, getDateString, statusSlug } from "../utils/reminder.js";

// Props: medicine, label (Due Now / Upcoming / Missed / Taken), now, busy, onTaken, onDelete
function MedicineCard({ medicine, label, now, busy, onTaken, onDelete }) {
  const navigate = useNavigate();
  const [clock, suffix] = formatTime(medicine.time).split(" ");

  return (
    <article className={`med-card status-${statusSlug(label)}`}>
      <div className="med-time">
        <strong>{clock}</strong>
        <span>{suffix}</span>
      </div>

      <div className="med-body">
        <div className="med-head">
          <h3>{medicine.medicineName}</h3>
          <StatusBadge label={label} />
        </div>

        <div className="med-meta">
          <span className="meta-chip"><Icon name="pill" size={14} />{medicine.dosage}</span>
          <span className="meta-chip"><Icon name="calendar" size={14} />{formatDate(getDateString(medicine))}</span>
          <span className="meta-timing">{describeTiming(medicine, label, now)}</span>
        </div>

        {medicine.notes && (
          <p className="med-notes"><Icon name="fileText" size={14} />{medicine.notes}</p>
        )}
      </div>

      <div className="med-actions">
        {label !== "Taken" && (
          <button className="btn btn-success btn-sm" onClick={() => onTaken(medicine)} disabled={busy}>
            {busy ? <Spinner light size={15} /> : <Icon name="check" size={16} />}
            Mark as Taken
          </button>
        )}
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/edit-medicine/${medicine._id}`)}>
          <Icon name="edit" size={15} />
          Edit
        </button>
        <button className="btn btn-ghost-danger btn-sm" onClick={() => onDelete(medicine)}>
          <Icon name="trash" size={15} />
          Delete
        </button>
      </div>
    </article>
  );
}

export default MedicineCard;
