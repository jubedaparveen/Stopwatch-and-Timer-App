import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Flag, Trash2 } from 'lucide-react';
import Display from './Display';
import { ControlButton } from './Controls';



function formatTime(ms) {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  const cs = Math.floor((ms % 1000) / 10);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

export default function Stopwatch({ isDark }) {
  const [elapsed, setElapsed] = useState(0); 
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState([]); 

  const intervalRef = useRef(null);   
  const startTimeRef = useRef(0);
  const accumulatedRef = useRef(0);

  const start = useCallback(() => {
    if (running) return;
    startTimeRef.current = Date.now();
    intervalRef.current = setInterval(() => {
      setElapsed(accumulatedRef.current + (Date.now() - startTimeRef.current));
    }, 10);
    setRunning(true);
  }, [running]);

  const pause = useCallback(() => {
    if (!running) return;
    if (intervalRef.current) clearInterval(intervalRef.current);
    accumulatedRef.current += Date.now() - startTimeRef.current;
    setRunning(false);
  }, [running]);

  const reset = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    accumulatedRef.current = 0;
    setElapsed(0);
    setRunning(false);
    setLaps([]);
  }, []);

  const addLap = useCallback(() => {
    if (elapsed === 0) return;
    setLaps(prev => {
      const prevRaw = prev.length > 0 ? prev[prev.length - 1].raw : 0;
      const newLap = {
        id: prev.length + 1,
        lapTime: formatTime(elapsed - prevRaw),
        total: formatTime(elapsed),
        raw: elapsed,
      };
      return [...prev, newLap];
    });
  }, [elapsed]);

  useEffect(() => {
    const handler = (e) => {
      if (e.target) return;
      if (e.code === 'Space') { e.preventDefault(); running ? pause() : start(); }
      if (e.code === 'KeyR') reset();
      if (e.code === 'KeyL') addLap();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [running, start, pause, reset, addLap]);

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const lapDurations = laps.map((lap, i) =>
    i === 0 ? lap.raw : lap.raw - laps[i - 1].raw
  );
  const minDuration = laps.length > 1 ? Math.min(...lapDurations) : -1;
  const maxDuration = laps.length > 1 ? Math.max(...lapDurations) : -1;

  return (
    <div className="flex flex-col gap-8">
      <div className={`rounded-2xl p-8 flex flex-col items-center gap-6 ${isDark ? 'bg-slate-800/60' : 'bg-white/80'} backdrop-blur-sm shadow-xl`}>
        <Display time={formatTime(elapsed)} isDark={isDark}  className="border-2 border-amber-400" />

        <div className="flex flex-wrap justify-center gap-3">
          {!running ? (
            <ControlButton onClick={start} variant="primary" isDark={isDark} title="Start (Space)">
              <Play size={16} />
              {elapsed === 0 ? 'Start' : 'Resume'}
            </ControlButton>
          ) : (
            <ControlButton onClick={pause} variant="secondary" isDark={isDark} title="Pause (Space)">
              <Pause size={16} />
              Pause
            </ControlButton>
          )}
          <ControlButton onClick={addLap} variant="ghost" isDark={isDark} disabled={!running && elapsed === 0} title="Lap (L)">
            <Flag size={16} />
            Lap
          </ControlButton>
          <ControlButton onClick={reset} variant="danger" isDark={isDark} disabled={elapsed === 0 && !running} title="Reset (R)">
            <RotateCcw size={16} />
            Reset
          </ControlButton>
        </div>

        <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
          Space to start/pause &middot; L for lap &middot; R to reset
        </p>
      </div>

      {laps.length > 0 && (
        <div className={`rounded-2xl overflow-hidden shadow-xl ${isDark ? 'bg-slate-800/60' : 'bg-white/80'} backdrop-blur-sm`}>
          <div className={`flex items-center justify-between px-6 py-4 border-b ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
            <span className={`font-semibold text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Lap Times <span className={`font-normal ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>({laps.length})</span>
            </span>
            <button
              onClick={() => setLaps([])}
              className={`p-1.5 rounded-lg transition-colors ${isDark ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-slate-100 text-slate-400'}`}
              title="Clear laps"
              aria-label="Clear laps"
            >
              <Trash2 size={14} />
            </button>
          </div>
          <div className={`max-h-64 overflow-y-auto scrollbar-thin`}>
            {[...laps].reverse().map((lap, reversedIdx) => {
              const idx = laps.length - 1 - reversedIdx;
              const duration = lapDurations[idx];
              const isFastest = laps.length > 1 && duration === minDuration;
              const isSlowest = laps.length > 1 && duration === maxDuration;

              return (
                <div
                  key={lap.id}
                  className={`flex items-center justify-between px-6 py-3 text-sm border-b last:border-0 transition-colors
                    ${isDark ? 'border-slate-700/50' : 'border-slate-50'}
                    ${isFastest ? (isDark ? 'bg-emerald-900/20' : 'bg-emerald-50') : ''}
                    ${isSlowest ? (isDark ? 'bg-rose-900/20' : 'bg-rose-50') : ''}
                  `}
                >
                  <span className={`font-medium w-14 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    #{lap.id}
                  </span>
                  <span className={`font-mono font-semibold flex-1 text-center
                    ${isFastest ? 'text-emerald-500' : isSlowest ? 'text-rose-500' : isDark ? 'text-slate-200' : 'text-slate-700'}
                  `}>
                    {lap.lapTime}
                  </span>
                  <span className={`font-mono text-xs w-28 text-right ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    {lap.total}
                  </span>
                </div>
              );
            })}
          </div>
          {laps.length > 1 && (
            <div className={`px-6 py-3 flex gap-4 text-xs border-t ${isDark ? 'border-slate-700 text-slate-500' : 'border-slate-100 text-slate-400'}`}>
              <span className="text-emerald-500 font-semibold">Fastest: {formatTime(minDuration)}</span>
              <span className="text-rose-500 font-semibold">Slowest: {formatTime(maxDuration)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
