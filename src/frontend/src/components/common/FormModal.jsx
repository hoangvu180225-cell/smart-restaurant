import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export default function FormModal({ title, subtitle, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return createPortal(
    <div className="login-overlay" onMouseDown={onClose}>
      <div className="mg-form-modal" role="dialog" aria-modal="true" onMouseDown={(e) => e.stopPropagation()}>
        <button type="button" className="login-close" onClick={onClose} aria-label="Đóng">
          <X size={18} />
        </button>
        <div className="mg-fm-head">
          <h3>{title}</h3>
          {subtitle && <p className="mg-muted">{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}

