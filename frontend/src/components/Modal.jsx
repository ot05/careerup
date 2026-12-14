// Accessible dialog box shown above the page.
// It closes with the Escape key, the × button or a click on the dark background,
// moves the keyboard focus inside when it opens and gives it back when it closes.

import { useEffect, useId, useRef } from "react";

export default function Modal({ isOpen, title, onClose, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  // Keep the latest onClose in a ref, so the effect below does not run again
  // (and steal the focus) every time the parent re-renders
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return;

    // Remember which element had the focus (the button that opened the modal)
    const previouslyFocused = document.activeElement;
    dialogRef.current.focus();
    document.body.classList.add("no-scroll");

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onCloseRef.current();
      }
    }
    document.addEventListener("keydown", handleKeyDown);

    // Clean up when the modal closes
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.classList.remove("no-scroll");
      if (previouslyFocused && previouslyFocused.focus) {
        previouslyFocused.focus();
      }
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  // Close only when the click is on the background itself, not inside the dialog
  function handleBackgroundClick(event) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  return (
    <div className="modal" onMouseDown={handleBackgroundClick}>
      <div
        className="modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex="-1"
        ref={dialogRef}
      >
        <div className="modal__header">
          <h2 id={titleId} className="modal__title">
            {title}
          </h2>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="modal__body">{children}</div>
      </div>
    </div>
  );
}
