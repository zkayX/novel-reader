import { useEffect } from 'react';
import { useAppStore } from './stores/appStore';
import { Reader } from './components/Reader/Reader';
import { Library } from './components/Library/Library';
import { Settings } from './components/Settings/Settings';

function App() {
  const { view, loadBooks, loadSettings, setView, currentBook } = useAppStore();

  useEffect(() => {
    loadBooks();
    loadSettings();
  }, [loadBooks, loadSettings]);

  if (view === 'reader' && currentBook) {
    return (
      <div className="h-screen w-screen overflow-hidden">
        <Reader />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200">
      <nav className="fixed top-0 left-0 right-0 z-40 bg-neutral-950/90 backdrop-blur-sm border-b border-neutral-800/50">
        <div className="max-w-7xl mx-auto px-8 py-4 flex gap-6">
          <button
            onClick={() => setView('library')}
            className={`text-sm font-medium transition-colors ${
              view === 'library' 
                ? 'text-white' 
                : 'text-neutral-500 hover:text-neutral-300'
            }`}
          >
            Library
          </button>
          <button
            onClick={() => setView('settings')}
            className={`text-sm font-medium transition-colors ${
              view === 'settings' 
                ? 'text-white' 
                : 'text-neutral-500 hover:text-neutral-300'
            }`}
          >
            Settings
          </button>
        </div>
      </nav>

      <div className="pt-16">
        {view === 'library' && <Library />}
        {view === 'settings' && <Settings />}
      </div>
    </div>
  );
}

export default App;
