export default function Button({ children, onClick, disabled, variant = 'primary', className = '' }) {
  if (variant === 'primary') {
    return (
      <div className="relative group inline-block w-full sm:w-auto cursor-pointer">
        {/* The glowing animated aura - now Rose/Fuchsia/Violet */}
        <div className={`absolute -inset-0.5 bg-gradient-to-r from-rose-500 via-fuchsia-500 to-violet-500 rounded-2xl blur-md opacity-50 group-hover:opacity-100 transition duration-500 group-hover:duration-200 animate-tilt ${disabled ? 'hidden' : ''}`}></div>
        
        <button
          onClick={onClick}
          disabled={disabled}
          className={`relative cursor-pointer w-full sm:w-auto px-8 py-4 bg-zinc-950 border border-zinc-800 rounded-2xl leading-none flex items-center justify-center gap-3 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
        >
          <span className="text-zinc-100 font-bold tracking-wide text-lg group-hover:text-white transition-colors duration-200">
            {children}
          </span>
          <span className="group-hover:translate-x-1 transition-transform duration-300">
            <svg className="w-5 h-5 text-fuchsia-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
          </span>
        </button>
      </div>
    );
  }

  const baseStyle = "px-6 py-3 font-semibold rounded-xl transition-all duration-300 active:scale-95 flex items-center justify-center border";
  const variants = {
    secondary: "bg-zinc-900/50 hover:bg-zinc-800 text-zinc-300 hover:text-white border-zinc-700/50 hover:border-zinc-600 backdrop-blur-sm",
    danger: "bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/20 hover:border-red-500/50"
  };

  return (
    <button onClick={onClick} disabled={disabled} className={`cursor-pointer ${baseStyle} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
}