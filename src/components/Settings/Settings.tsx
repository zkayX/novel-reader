import React from 'react';
import { useAppStore } from '../../stores/appStore';

export const Settings: React.FC = () => {
  const { settings, updateSettings } = useAppStore();

  if (!settings) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-500 font-mono text-sm">
        Loading settings...
      </div>
    );
  }

  const handleFontSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateSettings({ font_size_px: Number(e.target.value) });
  };

  const handleOpacityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateSettings({ opacity_percent: Number(e.target.value) });
  };

  const incrementLines = () => {
    if (settings.lines_per_view < 10) {
      updateSettings({ lines_per_view: settings.lines_per_view + 1 });
    }
  };

  const decrementLines = () => {
    if (settings.lines_per_view > 1) {
      updateSettings({ lines_per_view: settings.lines_per_view - 1 });
    }
  };

  return (
    <div className="w-full h-full bg-zinc-950 text-zinc-100 p-8 font-sans select-none overflow-y-auto">
      <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-8 border-b border-zinc-800 pb-2">
        Reading Experience
      </h2>

      <div className="space-y-10">
        {/* Font Size Section */}
        <div className="group">
          <div className="flex justify-between items-end mb-3">
            <label htmlFor="font-size" className="text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">
              Font Size
            </label>
            <span className="text-xs font-mono text-indigo-400 bg-indigo-400/10 px-2 py-1 rounded">
              {settings.font_size_px}px
            </span>
          </div>
          <div className="relative flex items-center h-6">
            <input
              id="font-size"
              type="range"
              min="10"
              max="24"
              step="1"
              value={settings.font_size_px}
              onChange={handleFontSizeChange}
              className="w-full h-1 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <div className="flex justify-between text-[10px] text-zinc-600 font-mono mt-1">
            <span>10px</span>
            <span>24px</span>
          </div>
        </div>

        {/* Opacity Section */}
        <div className="group">
          <div className="flex justify-between items-end mb-3">
            <label htmlFor="opacity" className="text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">
              Background Opacity
            </label>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded">
              {Math.round(settings.opacity_percent * 100)}%
            </span>
          </div>
          <div className="relative flex items-center h-6">
            <input
              id="opacity"
              type="range"
              min="0.1"
              max="1.0"
              step="0.05"
              value={settings.opacity_percent}
              onChange={handleOpacityChange}
              className="w-full h-1 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
           <div className="flex justify-between text-[10px] text-zinc-600 font-mono mt-1">
            <span>10%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Lines Per View Section */}
        <div>
          <div className="flex justify-between items-end mb-3">
            <label className="text-sm font-medium text-zinc-400">
              Lines Per View
            </label>
            <span className="text-xs font-mono text-rose-400 bg-rose-400/10 px-2 py-1 rounded">
              {settings.lines_per_view}
            </span>
          </div>
          
          <div className="grid grid-cols-1 gap-2">
            <div className="flex items-center justify-between bg-zinc-900 rounded-lg p-1 border border-zinc-800">
              <button
                onClick={decrementLines}
                disabled={settings.lines_per_view <= 1}
                className="w-10 h-10 flex items-center justify-center rounded bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-600 text-zinc-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                aria-label="Decrease lines"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              </button>
              
              <div className="flex-1 text-center font-mono text-lg text-zinc-200">
                {settings.lines_per_view}
              </div>

              <button
                onClick={incrementLines}
                disabled={settings.lines_per_view >= 10}
                className="w-10 h-10 flex items-center justify-center rounded bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-600 text-zinc-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                aria-label="Increase lines"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              </button>
            </div>
            <p className="text-[10px] text-zinc-600 text-center pt-1">
              Adjusts how many lines appear at once
            </p>
          </div>
        </div>
      </div>

      <div className="mt-12 p-4 bg-zinc-900/50 border border-zinc-800/50 rounded-lg">
        <div className="flex items-start gap-3">
           <div className="w-1 h-1 mt-2 rounded-full bg-zinc-700 shrink-0" />
           <p className="text-xs text-zinc-500 leading-relaxed">
             Settings are saved automatically. Press <kbd className="font-mono bg-zinc-800 px-1 rounded text-zinc-400">Esc</kbd> or click outside to close the reader controls.
           </p>
        </div>
      </div>
    </div>
  );
};
