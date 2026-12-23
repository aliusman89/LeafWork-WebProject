import { useEffect, useRef } from 'react';
// Wraps the native <dialog> element (Escape key and focus handling come built in).
export default function Modal({ title, onClose, children }) {
  const ref = useRef();
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="modal-title" onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <div className="modal-head">
        <h2 id="modal-title">{title}</h2>
        <button type="button" className="close" onClick={() => ref.current.close()}>Close</button>
      </div>
      {children}
    </dialog>
  );
}
