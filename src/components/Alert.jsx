import { useState, useEffect } from 'react';

function Alert({ type = 'info', title, message, closeable = true, onClose }) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (type === 'success' || type === 'info') {
      const timer = setTimeout(() => setIsVisible(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [type]);

  const handleClose = () => {
    setIsVisible(false);
    if (onClose) onClose();
  };

  if (!isVisible) return null;

  const colors = {
    success: { bg: 'bg-green-500 bg-opacity-20', border: 'border-green-500', title: 'text-green-400', text: 'text-green-300', icon: '✓' },
    error: { bg: 'bg-red-500 bg-opacity-20', border: 'border-red-500', title: 'text-red-400', text: 'text-red-300', icon: '⚠' },
    warning: { bg: 'bg-yellow-500 bg-opacity-20', border: 'border-yellow-500', title: 'text-yellow-400', text: 'text-yellow-300', icon: '!' },
    info: { bg: 'bg-blue-500 bg-opacity-20', border: 'border-blue-500', title: 'text-blue-400', text: 'text-blue-300', icon: 'ⓘ' },
  };

  const color = colors[type];

  return (
    <div className={`${color.bg} border ${color.border} rounded-lg p-4 flex items-start gap-3`}>
      <span className={`${color.title} font-bold text-lg flex-shrink-0`}>{color.icon}</span>
      <div className="flex-1">
        {title && <p className={`${color.title} font-semibold mb-1`}>{title}</p>}
        {message && <p className={`${color.text} text-sm`}>{message}</p>}
      </div>
      {closeable && (
        <button
          onClick={handleClose}
          className={`${color.title} hover:opacity-70 transition-opacity flex-shrink-0`}
        >
          ✕
        </button>
      )}
    </div>
  );
}

export default Alert;
