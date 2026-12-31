import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
export const Svg = ({ html, ...p }) => <svg aria-hidden="true" {...p} dangerouslySetInnerHTML={{ __html: html }} />;
export const Xu = ({ n }) => <span className="nt-xu"><i aria-hidden="true" />{n}</span>;
export function Hop({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const truoc = document.activeElement; ref.current.focus();
    const esc = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('keydown', esc); if (truoc && truoc.focus) truoc.focus(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // gắn thẳng vào body: khung của pet có transform nên position:fixed bên trong sẽ bị nhốt lại
  return createPortal(
    <div className="nt-nen" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="nt-hop" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <button type="button" className="nt-x" aria-label="Đóng" onClick={onClose}>×</button>
        <h3>{title}</h3>{children}
      </div>
    </div>,
    document.body,
  );
}
