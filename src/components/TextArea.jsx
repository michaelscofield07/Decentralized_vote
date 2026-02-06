function TextArea({
  label,
  placeholder,
  value,
  onChange,
  rows = 4,
  error,
  disabled = false,
  required = false,
  helperText,
  maxLength,
  ...props
}) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-slate-200 mb-2">
          {label}
          {required && <span className="text-red-400 ml-1">*</span>}
        </label>
      )}
      <textarea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
        disabled={disabled}
        className={`w-full px-4 py-2 rounded-lg bg-slate-700 bg-opacity-50 border-2 transition-all focus:outline-none resize-none ${
          error
            ? 'border-red-500 focus:border-red-600 bg-red-500 bg-opacity-10'
            : 'border-slate-600 focus:border-cyan-500 focus:bg-opacity-100'
        } text-slate-100 placeholder-slate-400 disabled:opacity-50 disabled:cursor-not-allowed`}
        {...props}
      />
      <div className="flex justify-between items-end mt-1">
        <div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          {helperText && !error && <p className="text-sm text-slate-400">{helperText}</p>}
        </div>
        {maxLength && (
          <p className="text-xs text-slate-400">{value?.length || 0}/{maxLength}</p>
        )}
      </div>
    </div>
  );
}

export default TextArea;
