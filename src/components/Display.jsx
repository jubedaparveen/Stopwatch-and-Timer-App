

export default function Display({ time, label, isAlert, isDark }) {
  return (
    <div className="flex flex-col items-center gap-2">
      {label && (
        <span className={`text-xs font-semibold tracking-widest uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          {label}
        </span>
      )}
      <div
        className={`
          font-mono font-bold tracking-tight transition-all duration-300
          text-5xl sm:text-6xl md:text-7xl
          ${isAlert
            ? 'text-red-400 animate-pulse'
            : isDark
              ? 'text-white'
              : 'text-slate-800'
          }
        `}
      >
        {time}
      </div>
    </div>
  );
}
