const API_BASE = 'http://127.0.0.1:8000';

export interface Book {
  id: number;
  title: string;
  filename: string;
  original_filename: string;
  total_lines: number;
  file_size_bytes: number;
  encoding: string;
  created_at: string;
  updated_at: string | null;
  current_line: number;
}

export interface BookListResponse {
  books: Book[];
  total: number;
}

export interface ReadingContent {
  book_id: number;
  lines: string[];
  start_line: number;
  end_line: number;
  total_lines: number;
  current_line: number;
}

export interface Settings {
  id: number;
  font_size_px: number;
  opacity_percent: number;
  lines_per_view: number;
  window_width: number;
  window_height: number;
  theme: string;
  updated_at: string | null;
}

export const api = {
  async getBooks(): Promise<BookListResponse> {
    const res = await fetch(`${API_BASE}/books`);
    return res.json();
  },

  async uploadBook(file: File): Promise<Book> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/books`, {
      method: 'POST',
      body: formData,
    });
    return res.json();
  },

  async deleteBook(bookId: number): Promise<void> {
    await fetch(`${API_BASE}/books/${bookId}`, { method: 'DELETE' });
  },

  async getContent(bookId: number, line?: number, count: number = 1): Promise<ReadingContent> {
    const params = new URLSearchParams();
    if (line !== undefined) params.append('line', line.toString());
    params.append('count', count.toString());
    const res = await fetch(`${API_BASE}/reading/${bookId}/content?${params}`);
    return res.json();
  },

  async updateProgress(bookId: number, currentLine: number): Promise<void> {
    await fetch(`${API_BASE}/reading/${bookId}/progress`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ current_line: currentLine }),
    });
  },

  async getSettings(): Promise<Settings> {
    const res = await fetch(`${API_BASE}/settings`);
    return res.json();
  },

  async updateSettings(settings: Partial<Settings>): Promise<Settings> {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    return res.json();
  },
};
