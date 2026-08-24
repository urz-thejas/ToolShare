// ===== Button.jsx =====
export const Button = ({
  children, variant = 'primary', size = '', type = 'button',
  onClick, disabled, loading, fullWidth, className = '', ...props
}) => {
  const cls = [
    'btn',
    `btn-${variant}`,
    size && `btn-${size}`,
    fullWidth && 'btn-full',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button type={type} className={cls} onClick={onClick} disabled={disabled || loading} {...props}>
      {loading && <span className="spinner" style={{ width: 16, height: 16 }} />}
      {children}
    </button>
  );
};

// ===== Input.jsx =====
export const Input = ({
  label, name, type = 'text', placeholder, value, onChange,
  error, required, disabled, readOnly, className = '', ...props
}) => (
  <div className="mb-4">
    {label && (
      <label className="form-label" htmlFor={name}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
    )}
    <input
      id={name}
      name={name}
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      disabled={disabled}
      readOnly={readOnly}
      className={`form-input ${error ? 'error' : ''} ${className}`}
      {...props}
    />
    {error && <p className="form-error">{error}</p>}
  </div>
);

// ===== Textarea.jsx =====
export const Textarea = ({
  label, name, placeholder, value, onChange,
  error, required, rows = 4, className = '', ...props
}) => (
  <div className="mb-4">
    {label && (
      <label className="form-label" htmlFor={name}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
    )}
    <textarea
      id={name}
      name={name}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      rows={rows}
      className={`form-input ${error ? 'error' : ''} ${className}`}
      style={{ resize: 'vertical', minHeight: `${rows * 24}px` }}
      {...props}
    />
    {error && <p className="form-error">{error}</p>}
  </div>
);

// ===== Select.jsx =====
export const Select = ({
  label, name, value, onChange, options = [],
  error, required, placeholder, disabled, className = '', ...props
}) => (
  <div className="mb-4">
    {label && (
      <label className="form-label" htmlFor={name}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
    )}
    <select
      id={name}
      name={name}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`form-input ${error ? 'error' : ''} ${className}`}
      style={{ cursor: 'pointer' }}
      {...props}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
    {error && <p className="form-error">{error}</p>}
  </div>
);

// ===== Badge.jsx =====
export const Badge = ({ children, variant = 'neutral', className = '' }) => (
  <span className={`wf-badge badge-${variant} ${className}`}
    style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 99 }}>
    {children}
  </span>
);

// ===== LoadingSpinner.jsx =====
export const LoadingSpinner = ({ size = 'md', center = false }) => {
  const sizes = { sm: 16, md: 24, lg: 40 };
  const px = sizes[size] || 24;
  const spinner = (
    <div
      className="spinner"
      style={{ width: px, height: px, borderWidth: size === 'sm' ? 2 : 2.5 }}
    />
  );
  if (center) return (
    <div className="flex items-center justify-center py-12">{spinner}</div>
  );
  return spinner;
};

// ===== EmptyState.jsx =====
export const EmptyState = ({ icon, title, description, action }) => (
  <div className="empty-state">
    {icon && <div style={{ fontSize: 48, marginBottom: 12 }}>{icon}</div>}
    <h3 style={{ fontSize: 16, fontWeight: 700, color: '#374151', marginBottom: 6 }}>{title}</h3>
    {description && <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 16 }}>{description}</p>}
    {action}
  </div>
);

// ===== ErrorState.jsx =====
export const ErrorState = ({ message, onRetry }) => (
  <div className="empty-state">
    <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
    <h3 style={{ fontSize: 15, fontWeight: 600, color: '#dc2626', marginBottom: 6 }}>
      {message || 'Something went wrong'}
    </h3>
    {onRetry && (
      <button className="btn btn-secondary btn-sm" onClick={onRetry}>Try again</button>
    )}
  </div>
);

// ===== Modal.jsx =====
export const Modal = ({ isOpen, onClose, title, children, maxWidth = 520 }) => {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth }}>
        {title && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{title}</h2>
            <button
              onClick={onClose}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#64748b' }}
              aria-label="Close"
            >×</button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
};

// ===== StarRating.jsx =====
export const StarRating = ({ value = 0, max = 5, interactive = false, onChange }) => (
  <div style={{ display: 'flex', gap: 2 }}>
    {Array.from({ length: max }).map((_, i) => (
      <span
        key={i}
        onClick={interactive && onChange ? () => onChange(i + 1) : undefined}
        style={{
          fontSize: 16,
          color: i < value ? '#f59e0b' : '#e2e8f0',
          cursor: interactive ? 'pointer' : 'default',
          userSelect: 'none',
        }}
      >★</span>
    ))}
  </div>
);

// ===== Avatar.jsx =====
export const Avatar = ({ src, name = '', size = 40 }) => {
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  if (src) return (
    <img
      src={src}
      alt={name}
      width={size}
      height={size}
      style={{ borderRadius: '50%', objectFit: 'cover', flexShrink: 0, border: '2px solid #e2e8f0' }}
    />
  );
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: '#dbeafe', color: '#2563eb',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.36, fontWeight: 700, flexShrink: 0,
    }}>{initials || '?'}</div>
  );
};
