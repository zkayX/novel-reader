import { useEffect, useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import { getCurrentWindow } from '@tauri-apps/api/window';

export const Reader = () => {
  const { content, settings, nextLine, prevLine, closeBook, isLoading } = useAppStore();
  const [showControls, setShowControls] = useState(false);

  useEffect(() => {
    const setupReaderMode = async () => {
      const win = getCurrentWindow();
      await win.setDecorations(false);
      await win.setAlwaysOnTop(true);
      await win.setSize({ width: 600, height: 80, type: 'Logical' } as any);
    };
    setupReaderMode();

    return () => {
      const restoreNormalMode = async () => {
        const win = getCurrentWindow();
        await win.setDecorations(true);
        await win.setAlwaysOnTop(false);
        await win.setSize({ width: 900, height: 600, type: 'Logical' } as any);
      };
      restoreNormalMode();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        nextLine();
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        prevLine();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeBook();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextLine, prevLine, closeBook]);

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.deltaY > 0) {
        nextLine();
      } else if (e.deltaY < 0) {
        prevLine();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [nextLine, prevLine]);

  if (!content || !settings) return null;

  const bgOpacity = settings.opacity_percent;

  return (
    <div
      data-tauri-drag-region
      className="h-screen w-screen overflow-hidden flex flex-col relative select-none cursor-move"
      style={{
        backgroundColor: `rgba(30, 30, 30, ${bgOpacity})`,
      }}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      <div 
        className="flex-1 flex flex-col justify-center px-4 py-2 w-full"
        data-tauri-drag-region
      >
        {content.lines.map((line: string, idx: number) => (
          <p
            key={idx}
            className="text-white font-sans leading-relaxed whitespace-pre-wrap"
            style={{ 
              fontSize: `${settings.font_size_px}px`,
              textShadow: '0 1px 2px rgba(0,0,0,0.8)'
            }}
            data-tauri-drag-region
          >
            {line || '\u00A0'}
          </p>
        ))}
      </div>

      <div 
        className={`absolute top-0 right-0 p-1 flex gap-1 transition-opacity duration-200 ${showControls ? 'opacity-100' : 'opacity-0'}`}
      >
        <button
          onClick={closeBook}
          className="text-white/70 hover:text-white hover:bg-white/20 rounded w-5 h-5 flex items-center justify-center text-xs"
          title="Close (Esc)"
        >
          x
        </button>
      </div>

      <div 
        className={`absolute bottom-0 left-0 right-0 px-2 py-1 flex justify-between items-center transition-opacity duration-200 ${showControls ? 'opacity-100' : 'opacity-0'}`}
        style={{ backgroundColor: `rgba(0,0,0,0.6)` }}
      >
        <div className="flex gap-1">
          <button
            onClick={prevLine}
            disabled={isLoading}
            className="text-white/70 hover:text-white disabled:opacity-30 px-2 py-0.5 rounded text-xs hover:bg-white/10"
          >
            Prev
          </button>
          <button
            onClick={nextLine}
            disabled={isLoading}
            className="text-white/70 hover:text-white disabled:opacity-30 px-2 py-0.5 rounded text-xs hover:bg-white/10"
          >
            Next
          </button>
        </div>
        
        <span className="text-white/50 text-xs font-mono">
          {content.current_line + 1} / {content.total_lines}
        </span>
      </div>
    </div>
  );
};
