export default function Modal({ title, error, onClose, children }) {
  return (
    <div className="a-overlay">
      <div className="a-modal" role="dialog" aria-label={title}>
        <div className="a-bar">
          <h2>{title}</h2>
          <button className="a-ghost" onClick={onClose}>Close</button>
        </div>
        {error && <p className="a-error">{error}</p>}
        {children}
      </div>
    </div>
  );
}