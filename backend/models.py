from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base


class Book(Base):
    __tablename__ = "books"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    filename = Column(String(255), nullable=False)
    original_filename = Column(String(255), nullable=False)
    total_lines = Column(Integer, default=0)
    file_size_bytes = Column(Integer, default=0)
    encoding = Column(String(50), default="utf-8")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    progress = relationship("ReadingProgress", back_populates="book", uselist=False, cascade="all, delete-orphan")


class ReadingProgress(Base):
    __tablename__ = "reading_progress"
    
    id = Column(Integer, primary_key=True, index=True)
    book_id = Column(Integer, ForeignKey("books.id", ondelete="CASCADE"), unique=True)
    current_line = Column(Integer, default=0)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    book = relationship("Book", back_populates="progress")


class Settings(Base):
    __tablename__ = "settings"
    
    id = Column(Integer, primary_key=True, index=True)
    font_size_px = Column(Integer, default=14)
    opacity_percent = Column(Float, default=0.95)
    lines_per_view = Column(Integer, default=1)
    window_width = Column(Integer, default=600)
    window_height = Column(Integer, default=80)
    theme = Column(String(50), default="dark")
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
