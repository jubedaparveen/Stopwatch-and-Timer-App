import { useState } from 'react';
import { Sun, Moon, Watch, Timer   } from 'lucide-react';
import Stopwatch from './components/Stopwatch';
import TimerComponent from './components/Timer';



export default function App() {
  const [activeTab, setActiveTab] = useState('stopwatch');
  const [isDark, setIsDark] = useState(true);

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDark ? 'bg-slate-900' : 'bg-slate-50'}`}>

      <div className="relative max-w-lg mx-auto px-4 py-8 sm:py-16">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>
              Time<span className="text-sky-500">keeper</span>
            </h1>
            <p className={`text-sm mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Stopwatch &amp; Timer
            </p>
          </div>
          <button
            onClick={() => setIsDark(d => !d)}
            className={`p-2.5 rounded-xl border transition-all duration-200 hover:scale-105 active:scale-95
              ${isDark
                ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 shadow-sm'
              }`}
            title="Toggle dark mode"
            aria-label="Toggle dark mode"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        {/* Tabs */}
        <div className={`flex rounded-2xl p-1 mb-8 ${isDark ? 'bg-slate-800/60' : 'bg-white/80'} backdrop-blur-sm shadow-lg`}>
          {([
            { id: 'stopwatch', label: 'Stopwatch', icon: Watch },
            { id: 'timer', label: 'Timer', icon: Timer },
          ]).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-300
                ${activeTab === id
                  ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/30'
                  : isDark
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="transition-all duration-300">
          {activeTab === 'stopwatch' ? (
            <Stopwatch isDark={isDark} />
          ) : (
            <TimerComponent isDark={isDark} />
          )}
        </div>
      </div>
    </div>
  );
}
