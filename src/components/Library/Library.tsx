import React, { useCallback, useEffect, useState, useRef } from 'react';
import { useAppStore } from '../../stores/appStore';
import { Book } from '../../api';

// --- Icons ---

const UploadIcon = ({ className }: { className?: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const TrashIcon = ({ className }: { className?: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
  </svg>
);

const BookIcon = ({ className }: { className?: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

const PlusIcon = ({ className }: { className?: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

// --- Utils ---

const formatBytes = (bytes: number) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const getProgress = (book: Book) => {
  if (book.total_lines === 0) return 0;
  return Math.min(100, Math.round((book.current_line / book.total_lines) * 100));
};

// --- Component ---

export const Library: React.FC = () => {
  const { books, loadBooks, uploadBook, selectBook, deleteBook, isLoading } = useAppStore();
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    const txtFiles = files.filter(f => f.name.endsWith('.txt') || f.type === 'text/plain');

    if (txtFiles.length > 0) {
      // Handle the first one for now as uploadBook takes single file
      await uploadBook(txtFiles[0]);
    }
  }, [uploadBook]);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await uploadBook(e.target.files[0]);
    }
  }, [uploadBook]);

  const handleDelete = async (e: React.MouseEvent, bookId: number) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to remove this book?')) {
      await deleteBook(bookId);
    }
  };

  return (
    <div 
      className={`min-h-screen bg-neutral-950 text-neutral-200 p-8 transition-colors duration-300 ${isDragging ? 'bg-neutral-900' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <header className="flex justify-between items-center mb-12 max-w-7xl mx-auto">
        <div>
          <h1 className="text-3xl font-serif font-light tracking-wide text-neutral-100">Library</h1>
          <p className="text-neutral-500 text-sm mt-1 font-mono tracking-wider uppercase">
            {books.length} {books.length === 1 ? 'Volume' : 'Volumes'}
          </p>
        </div>
        
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="group flex items-center gap-2 px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-lg transition-all duration-300 hover:border-neutral-700"
          disabled={isLoading}
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-neutral-600 border-t-neutral-300 rounded-full animate-spin" />
          ) : (
            <PlusIcon className="w-5 h-5 text-neutral-400 group-hover:text-neutral-200 transition-colors" />
          )}
          <span className="text-sm font-medium text-neutral-400 group-hover:text-neutral-200 transition-colors">Import Book</span>
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept=".txt,text/plain"
          onChange={handleFileSelect}
        />
      </header>

      <div className="max-w-7xl mx-auto">
        {books.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[60vh] border-2 border-dashed border-neutral-800 rounded-xl bg-neutral-900/20 text-neutral-500 gap-4">
            <div className="p-6 bg-neutral-900 rounded-full">
              <UploadIcon className="w-10 h-10 opacity-50" />
            </div>
            <p className="text-lg font-light">Drag and drop a .txt file here</p>
            <p className="text-xs font-mono uppercase tracking-widest opacity-60">or click Import Book</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((book: Book) => {
              const progress = getProgress(book);
              return (
                <div 
                  key={book.id}
                  onClick={() => selectBook(book)}
                  className="group relative flex flex-col p-6 bg-neutral-900/50 border border-neutral-800/50 rounded-xl hover:bg-neutral-900 hover:border-neutral-700 transition-all duration-300 cursor-pointer overflow-hidden"
                >
                  {/* Progress Bar Background */}
                  <div className="absolute bottom-0 left-0 w-full h-1 bg-neutral-800">
                    <div 
                      className="h-full bg-amber-700/80 transition-all duration-500" 
                      style={{ width: `${progress}%` }} 
                    />
                  </div>

                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3 bg-neutral-950 rounded-lg border border-neutral-800/50 group-hover:border-neutral-700 transition-colors">
                      <BookIcon className="w-6 h-6 text-neutral-400 group-hover:text-amber-700/80 transition-colors duration-300" />
                    </div>
                    <button 
                      onClick={(e) => handleDelete(e, book.id)}
                      className="p-2 -mr-2 -mt-2 text-neutral-600 hover:text-red-400 hover:bg-red-950/30 rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100"
                      title="Delete book"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-auto">
                    <h3 className="text-lg font-serif font-medium text-neutral-200 mb-2 line-clamp-2 leading-snug group-hover:text-white transition-colors">
                      {book.title}
                    </h3>
                    
                    <div className="flex justify-between items-end border-t border-neutral-800/50 pt-4 mt-2">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-mono text-neutral-500 uppercase tracking-wider">Progress</span>
                        <span className={`text-sm font-medium ${progress === 100 ? 'text-amber-600' : 'text-neutral-300'}`}>
                          {progress}%
                        </span>
                      </div>
                      <div className="flex flex-col gap-1 items-end">
                        <span className="text-xs font-mono text-neutral-500 uppercase tracking-wider">Size</span>
                        <span className="text-sm text-neutral-400">{formatBytes(book.file_size_bytes)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      
      {/* Upload Overlay */}
      {isDragging && (
        <div className="absolute inset-0 bg-neutral-950/90 z-50 flex items-center justify-center backdrop-blur-sm border-2 border-amber-900/50 m-4 rounded-xl">
          <div className="text-center animate-pulse">
            <UploadIcon className="w-16 h-16 text-amber-700 mx-auto mb-4" />
            <h2 className="text-2xl font-serif text-amber-100">Drop to Import</h2>
          </div>
        </div>
      )}
    </div>
  );
};
