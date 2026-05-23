import { ReactNode } from 'react';



export function ControlButton({ onClick, children, variant = 'ghost', disabled, isDark, title }) {
  const base = 'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 select-none'; 

  const variants  = {
    primary: 'bg-sky-500 hover:bg-sky-400 text-white focus:ring-sky-500 shadow-lg shadow-sky-500/30',
    secondary: isDark
      ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 focus:ring-slate-500'
      : 'bg-slate-200 hover:bg-slate-300 text-slate-700 focus:ring-slate-400',
    danger: 'bg-rose-500 hover:bg-rose-400 text-white focus:ring-rose-500 shadow-lg shadow-rose-500/30',
    ghost: isDark
      ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 focus:ring-slate-600'
      : 'bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 focus:ring-slate-300 shadow-sm',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      className={`${base} ${variants[variant]}`}
    >
      {children}
    </button>
  );
}
