import { createContext, useContext, useMemo, useRef, useState } from "react";
import styles from "./ToastContext.module.css";

const ToastContext = createContext({
  pushToast: () => {},
});

const TOAST_VISIBLE_MS = 3200;
const TOAST_EXIT_MS = 320;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const removeToast = (id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    const timers = timersRef.current.get(id);
    if (timers) {
      window.clearTimeout(timers.hideTimer);
      window.clearTimeout(timers.removeTimer);
      timersRef.current.delete(id);
    }
  };

  const dismissToast = (id) => {
    setToasts((current) =>
      current.map((toast) =>
        toast.id === id ? { ...toast, exiting: true } : toast,
      ),
    );

    const currentTimers = timersRef.current.get(id);
    if (currentTimers?.hideTimer) {
      window.clearTimeout(currentTimers.hideTimer);
    }

    const removeTimer = window.setTimeout(() => {
      removeToast(id);
    }, TOAST_EXIT_MS);

    timersRef.current.set(id, {
      hideTimer: null,
      removeTimer,
    });
  };

  const pushToast = (message, variant = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToasts((current) => [...current, { id, message, variant, exiting: false }]);
    const hideTimer = window.setTimeout(() => {
      dismissToast(id);
    }, TOAST_VISIBLE_MS);
    timersRef.current.set(id, {
      hideTimer,
      removeTimer: null,
    });
  };

  const value = useMemo(() => ({ pushToast }), []);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className={styles.viewport} aria-live="polite" aria-atomic="true">
        {toasts.map((toast) => (
          <button
            key={toast.id}
            className={`${styles.toast} ${styles[toast.variant]} ${toast.exiting ? styles.toastExit : ""}`.trim()}
            onClick={() => dismissToast(toast.id)}
            type="button"
          >
            <span className={styles.dot} />
            <span>{toast.message}</span>
          </button>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
