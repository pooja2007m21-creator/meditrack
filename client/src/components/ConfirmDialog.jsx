// A proper confirmation pop-up (replaces the plain browser confirm box).
import { useEffect } from "react";
import Icon from "./Icon.jsx";
import Spinner from "./Spinner.jsx";

// Props: open, title, message, confirmText, cancelText, variant ("danger" | "primary"),
//        loading, onConfirm, onCancel
function ConfirmDialog({
  open,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  loading = false,
  onConfirm,
  onCancel,
}) {
  // Close with the Escape key
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={() => !loading && onCancel()}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`modal-icon modal-icon-${variant}`}>
          <Icon name={variant === "danger" ? "trash" : "logout"} size={24} />
        </div>
        <h3 id="confirm-title">{title}</h3>
        <p>{message}</p>
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={onCancel} disabled={loading} autoFocus>
            {cancelText}
          </button>
          <button
            className={`btn ${variant === "danger" ? "btn-danger-solid" : "btn-primary"}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && <Spinner light size={16} />}
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
