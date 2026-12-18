// Small pop-up messages (success / error / info) shown in the corner of the screen.
import { createContext, useContext, useState } from "react";
import Icon from "../components/Icon.jsx";

const ToastContext = createContext(null);
let nextId = 1;

const ICONS = { success: "checkCircle", error: "alert", info: "bell" };

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const show = (type, message) => {
    const id = nextId++;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]); // keep at most 4 on screen
    setTimeout(() => dismiss(id), type === "error" ? 6000 : 3500);
  };

  const toast = {
    success: (message) => show("success", message),
    error: (message) => show("error", message),
    info: (message) => show("info", message),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`} role={t.type === "error" ? "alert" : "status"}>
            <Icon name={ICONS[t.type]} size={20} />
            <span className="toast-message">{t.message}</span>
            <button className="toast-close" onClick={() => dismiss(t.id)} aria-label="Dismiss message">
              <Icon name="x" size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
