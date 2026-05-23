import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Bell } from 'lucide-react';
import Display from './Display';
import { ControlButton } from './Controls';


function formatTimerDisplay(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60); 
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.00`;
}

function playBeep() {
  try {
    const ctx = new AudioContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.8);
  } catch {
    // AudioContext not available
  }
}

const PRESETS = [
  { label: '1 min', seconds: 60 },
  { label: '5 min', seconds: 300 },
  { label: '10 min', seconds: 600 },
  { label: '25 min', seconds: 1500 },
];

export default function Timer({ isDark }) {
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');
  const [seconds, setSeconds] = useState('');
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [configured, setConfigured] = useState(false);

  const intervalRef = useRef(null);
  const remainingRef = useRef(0);

  const totalInputSeconds =
    (parseInt(hours || '0') * 3600) +
    (parseInt(minutes || '0') * 60) +
    parseInt(seconds || '0');

  const configureTimer = useCallback(() => {
    if (totalInputSeconds <= 0) return;
    if (intervalRef.current) clearInterval(intervalRef.current);
    remainingRef.current = totalInputSeconds;
    setRemaining(totalInputSeconds);
    setRunning(false);
    setDone(false);
    setConfigured(true);
  }, [totalInputSeconds]);

  const start = useCallback(() => {
    if (running || remaining === 0) return;
    intervalRef.current = setInterval(() => {
      remainingRef.current -= 1;
      setRemaining(remainingRef.current);
      if (remainingRef.current <= 0) {
        clearInterval(intervalRef.current);
        setRunning(false);
        setDone(true);
        playBeep();
      }
    }, 1000);
    setRunning(true);
    setDone(false);
  }, [running, remaining]);

  const pause = useCallback(() => {
    if (!running) return;
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRunning(false);
  }, [running]);

  const reset = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    remainingRef.current = totalInputSeconds;
    setRemaining(totalInputSeconds);
    setRunning(false);
    setDone(false);
    setConfigured(false);
  }, [totalInputSeconds]);

  const applyPreset = (secs) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    setHours(h > 0 ? String(h) : '');
    setMinutes(m > 0 ? String(m) : '');
    setSeconds(s > 0 ? String(s) : '');
    remainingRef.current = secs;
    setRemaining(secs);
    setRunning(false);
    setDone(false);
    setConfigured(true);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.code === 'Space') { e.preventDefault(); running ? pause() : start(); }
      if (e.code === 'KeyR') reset();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [running, start, pause, reset]);

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const progress = configured && totalInputSeconds > 0
    ? (remaining / (remainingRef.current === 0 && !running ? remaining : totalInputSeconds)) * 100
    : 0;

  const inputClass = `w-20 text-center rounded-xl px-3 py-2.5 text-lg font-mono font-semibold border transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500
    ${isDark
      ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-500'
      : 'bg-white border-slate-200 text-slate-800 placeholder-slate-300 shadow-sm'
    }`;

  return (
    <div className="flex flex-col gap-8">
      {/* Input section */}
      <div className={`rounded-2xl p-8 flex flex-col items-center gap-6 ${isDark ? 'bg-slate-800/60' : 'bg-white/80'} backdrop-blur-sm shadow-xl`}>

        {/* Presets */}
        <div className="flex flex-wrap justify-center gap-2">
          {PRESETS.map(p => (
            <button
              key={p.label}
              onClick={() => applyPreset(p.seconds)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all duration-200 hover:scale-105 active:scale-95
                ${isDark
                  ? 'border-slate-600 text-slate-300 hover:bg-slate-700 hover:border-sky-500'
                  : 'border-slate-200 text-slate-600 hover:bg-sky-50 hover:border-sky-400 hover:text-sky-600'
                }
              `}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Time inputs */}
        <div className="flex items-center gap-2">
          <div className="flex flex-col items-center gap-1">
            <input
              type="number"
              min={0}
              max={99}
              placeholder="00"
              value={hours}
              onChange={e => { setHours(e.target.value); setConfigured(false); }}
              className={inputClass}
              disabled={running}
            />
            <span className={`text-xs font-medium ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>HH</span>
          </div>
          <span className={`text-3xl font-bold mb-4 ${isDark ? 'text-slate-500' : 'text-slate-300'}`}>:</span>
          <div className="flex flex-col items-center gap-1">
            <input
              type="number"
              min={0}
              max={59}
              placeholder="00"
              value={minutes}
              onChange={e => { setMinutes(e.target.value); setConfigured(false); }}
              className={inputClass}
              disabled={running}
            />
            <span className={`text-xs font-medium ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>MM</span>
          </div>
          <span className={`text-3xl font-bold mb-4 ${isDark ? 'text-slate-500' : 'text-slate-300'}`}>:</span>
          <div className="flex flex-col items-center gap-1">
            <input
              type="number"
              min={0}
              max={59}
              placeholder="00"
              value={seconds}
              onChange={e => { setSeconds(e.target.value); setConfigured(false); }}
              className={inputClass}
              disabled={running}
            />
            <span className={`text-xs font-medium ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>SS</span>
          </div>
        </div>

        {!configured ? (
          <ControlButton
            onClick={configureTimer}
            variant="primary"
            isDark={isDark}
            disabled={totalInputSeconds <= 0}
          >
            Set Timer
          </ControlButton>
        ) : (
          <>
            {/* Circular progress + display */}
            <div className="relative flex items-center justify-center w-48 h-48">
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50" cy="50" r="44"
                  fill="none"
                  stroke={isDark ? '#1e293b' : '#f1f5f9'}
                  strokeWidth="6"
                />
                <circle
                  cx="50" cy="50" r="44"
                  fill="none"
                  stroke={done ? '#f43f5e' : '#0ea5e9'}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 44}`}
                  strokeDashoffset={`${2 * Math.PI * 44 * (1 - progress / 100)}`}
                  className="transition-all duration-1000"
                />
              </svg>
              <Display
                time={formatTimerDisplay(remaining)}
                isAlert={done}
                isDark={isDark}
              />
            </div>

            {done && (
              <div className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold animate-bounce
                ${isDark ? 'bg-rose-900/30 text-rose-400' : 'bg-rose-50 text-rose-500'}
              `}>
                <Bell size={16} />
                Time's up!
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-3">
              {!running ? (
                <ControlButton onClick={start} variant="primary" isDark={isDark} disabled={remaining === 0 && !done} title="Start (Space)">
                  <Play size={16} />
                  {remaining === 0 ? 'Done' : 'Start'}
                </ControlButton>
              ) : (
                <ControlButton onClick={pause} variant="secondary" isDark={isDark} title="Pause (Space)">
                  <Pause size={16} />
                  Pause
                </ControlButton>
              )}
              <ControlButton onClick={reset} variant="danger" isDark={isDark} title="Reset (R)">
                <RotateCcw size={16} />
                Reset
              </ControlButton>
            </div>

            <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              Space to start/pause &middot; R to reset
            </p>
          </>
        )}
      </div>
    </div>
  );
}
