import { useEffect, useRef, useState } from 'react';

export const Loading = ({ text = 'Loading…' }) => (
  <div className="state">
    <div className="spinner" />
    <p>{text}</p>
  </div>
);

export const Empty = ({ children }) => <div className="state empty">{children}</div>;

export const ErrorNote = ({ children }) => (children ? <p className="error" role="alert">{children}</p> : null);

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map(([key, label]) => (
        <button key={key} type="button" role="tab" aria-selected={value === key} onClick={() => onChange(key)}>
          {label}
        </button>
      ))}
    </div>
  );
}

/** Bottom sheet, the easiest thing to reach with a thumb. */
export function Sheet({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="close" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** In-app replacement for <select>, so the list looks the same on every device. */
export function Dropdown({ label, placeholder, options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return undefined;
    const onOutside = (e) => !root.current.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', onOutside);
    root.current.querySelector('[role=listbox]').scrollIntoView({ block: 'nearest' });
    return () => document.removeEventListener('pointerdown', onOutside);
  }, [open]);

  const pick = (next) => {
    setOpen(false);
    trigger.current.focus();
    if (next !== value) onChange(next);
  };

  const onKeyDown = (e) => {
    if (!open) return;
    if (e.key === 'Escape') {
      e.stopPropagation(); // close only the list, not a sheet around it
      setOpen(false);
      trigger.current.focus();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const items = [...root.current.querySelectorAll('[role=option]:not(:disabled)')];
      const at = items.indexOf(document.activeElement);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      items[at < 0 ? 0 : (at + step + items.length) % items.length]?.focus();
    }
  };

  return (
    <div className="dropdown" ref={root} onKeyDown={onKeyDown} onBlur={(e) => e.relatedTarget && !root.current.contains(e.relatedTarget) && setOpen(false)}>
      <button
        type="button"
        ref={trigger}
        className="dropdown-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${selected?.label ?? placeholder}`}
        onClick={() => setOpen((o) => !o)}
      >
        <span className={selected ? undefined : 'placeholder'}>{selected?.label ?? placeholder}</span>
        <i aria-hidden="true" />
      </button>
      {open && (
        <div className="dropdown-list" role="listbox" aria-label={label}>
          {options.length === 0 && <p className="muted">No options</p>}
          {options.map((o) => (
            <button key={o.value} type="button" role="option" aria-selected={o.value === value} disabled={o.disabled} onClick={() => pick(o.value)}>
              <span>{o.label}</span>
              {o.value === value && <b aria-hidden="true">✓</b>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Chips({ options, value, onChange }) {
  return (
    <div className="chips">
      {options.map(([key, label]) => (
        <button key={String(key)} type="button" className="chip" aria-pressed={value === key} onClick={() => onChange(key)}>
          {label}
        </button>
      ))}
    </div>
  );
}

export const OverBalls = ({ balls }) => (
  <div className="balls">
    {balls.map((b, i) => (
      <span key={i} className={`ball ${b.kind}`}>{b.label}</span>
    ))}
  </div>
);
