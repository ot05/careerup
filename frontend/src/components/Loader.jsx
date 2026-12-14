// Spinning circle with a message, shown while data is loading.
// role="status" lets screen readers announce the message.

export default function Loader({ message = "Loading…" }) {
  return (
    <div className="loader" role="status">
      <span className="loader__spinner" aria-hidden="true"></span>
      <p className="loader__text">{message}</p>
    </div>
  );
}
