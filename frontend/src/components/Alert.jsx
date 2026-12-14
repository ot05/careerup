// Colored message box: type is "info", "success", "warning" or "error".
// Pass onClose to show a close button.

export default function Alert({ type = "info", title, children, onClose }) {
  // Errors interrupt screen readers ("alert"); other messages wait politely ("status")
  const role = type === "error" ? "alert" : "status";

  return (
    <div className={`alert alert--${type}`} role={role}>
      <div className="alert__content">
        {title && <p className="alert__title">{title}</p>}
        <div className="alert__message">{children}</div>
      </div>
      {onClose && (
        <button type="button" className="alert__close" onClick={onClose} aria-label="Dismiss this message">
          ×
        </button>
      )}
    </div>
  );
}
