import { create } from 'zustand';
import { api, Book, Settings, ReadingContent } from '../api';

interface AppState {
  books: Book[];
  currentBook: Book | null;
  content: ReadingContent | null;
  settings: Settings | null;
  view: 'reader' | 'library' | 'settings';
  isLoading: boolean;

  loadBooks: () => Promise<void>;
  loadSettings: () => Promise<void>;
  selectBook: (book: Book) => Promise<void>;
  closeBook: () => void;
  nextLine: () => Promise<void>;
  prevLine: () => Promise<void>;
  goToLine: (line: number) => Promise<void>;
  uploadBook: (file: File) => Promise<void>;
  deleteBook: (bookId: number) => Promise<void>;
  updateSettings: (settings: Partial<Settings>) => Promise<void>;
  setView: (view: 'reader' | 'library' | 'settings') => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  books: [],
  currentBook: null,
  content: null,
  settings: null,
  view: 'library',
  isLoading: false,

  loadBooks: async () => {
    const response = await api.getBooks();
    set({ books: response.books });
  },

  loadSettings: async () => {
    const settings = await api.getSettings();
    set({ settings });
  },

  selectBook: async (book: Book) => {
    set({ isLoading: true });
    const linesPerView = get().settings?.lines_per_view || 1;
    const content = await api.getContent(book.id, book.current_line, linesPerView);
    set({ currentBook: book, content, view: 'reader', isLoading: false });
  },

  closeBook: () => {
    set({ currentBook: null, content: null, view: 'library' });
  },

  nextLine: async () => {
    const { currentBook, content, settings } = get();
    if (!currentBook || !content) return;

    const linesPerView = settings?.lines_per_view || 1;
    const nextLine = Math.min(content.current_line + linesPerView, currentBook.total_lines - 1);
    
    if (nextLine !== content.current_line) {
      const newContent = await api.getContent(currentBook.id, nextLine, linesPerView);
      await api.updateProgress(currentBook.id, nextLine);
      set({ content: newContent });
    }
  },

  prevLine: async () => {
    const { currentBook, content, settings } = get();
    if (!currentBook || !content) return;

    const linesPerView = settings?.lines_per_view || 1;
    const prevLine = Math.max(content.current_line - linesPerView, 0);
    
    if (prevLine !== content.current_line) {
      const newContent = await api.getContent(currentBook.id, prevLine, linesPerView);
      await api.updateProgress(currentBook.id, prevLine);
      set({ content: newContent });
    }
  },

  goToLine: async (line: number) => {
    const { currentBook, settings } = get();
    if (!currentBook) return;

    const linesPerView = settings?.lines_per_view || 1;
    const targetLine = Math.max(0, Math.min(line, currentBook.total_lines - 1));
    const newContent = await api.getContent(currentBook.id, targetLine, linesPerView);
    await api.updateProgress(currentBook.id, targetLine);
    set({ content: newContent });
  },

  uploadBook: async (file: File) => {
    set({ isLoading: true });
    await api.uploadBook(file);
    await get().loadBooks();
    set({ isLoading: false });
  },

  deleteBook: async (bookId: number) => {
    await api.deleteBook(bookId);
    await get().loadBooks();
  },

  updateSettings: async (newSettings: Partial<Settings>) => {
    const updated = await api.updateSettings(newSettings);
    set({ settings: updated });
  },

  setView: (view) => set({ view }),
}));
