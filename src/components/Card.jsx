function Card({ children, className = '' }) {
  return (
    <div className={`bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-lg shadow-xl hover:shadow-2xl transition-shadow ${className}`}>
      {children}
    </div>
  );
}

export default Card;
