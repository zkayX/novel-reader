from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List


class BookBase(BaseModel):
    title: str


class BookCreate(BookBase):
    pass


class BookUpdate(BaseModel):
    title: Optional[str] = None


class BookResponse(BookBase):
    id: int
    filename: str
    original_filename: str
    total_lines: int
    file_size_bytes: int
    encoding: str
    created_at: datetime
    updated_at: Optional[datetime] = None
    current_line: int = 0
    
    class Config:
        from_attributes = True


class BookListResponse(BaseModel):
    books: List[BookResponse]
    total: int


class ReadingContent(BaseModel):
    book_id: int
    lines: List[str]
    start_line: int
    end_line: int
    total_lines: int
    current_line: int


class ProgressUpdate(BaseModel):
    current_line: int


class ProgressResponse(BaseModel):
    book_id: int
    current_line: int
    updated_at: datetime
    
    class Config:
        from_attributes = True


class SettingsBase(BaseModel):
    font_size_px: int = 14
    opacity_percent: float = 0.95
    lines_per_view: int = 1
    window_width: int = 600
    window_height: int = 80
    theme: str = "dark"


class SettingsUpdate(BaseModel):
    font_size_px: Optional[int] = None
    opacity_percent: Optional[float] = None
    lines_per_view: Optional[int] = None
    window_width: Optional[int] = None
    window_height: Optional[int] = None
    theme: Optional[str] = None


class SettingsResponse(SettingsBase):
    id: int
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True
