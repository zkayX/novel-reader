from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Book, ReadingProgress
from ..schemas import ReadingContent, ProgressUpdate, ProgressResponse
from ..services.file_service import read_lines

router = APIRouter(prefix="/reading", tags=["reading"])


@router.get("/{book_id}/content", response_model=ReadingContent)
def get_reading_content(
    book_id: int,
    line: int = Query(default=None, description="Start line number (0-indexed)"),
    count: int = Query(default=1, ge=1, le=50),
    db: Session = Depends(get_db)
):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    if line is None:
        line = book.progress.current_line if book.progress else 0
    
    line = max(0, min(line, book.total_lines - 1))
    
    lines = read_lines(book.filename, line, count)
    
    return ReadingContent(
        book_id=book.id,
        lines=lines,
        start_line=line,
        end_line=line + len(lines) - 1,
        total_lines=book.total_lines,
        current_line=line
    )


@router.put("/{book_id}/progress", response_model=ProgressResponse)
def update_progress(
    book_id: int,
    progress_update: ProgressUpdate,
    db: Session = Depends(get_db)
):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    new_line = max(0, min(progress_update.current_line, book.total_lines - 1))
    
    progress = db.query(ReadingProgress).filter(ReadingProgress.book_id == book_id).first()
    if not progress:
        progress = ReadingProgress(book_id=book_id, current_line=new_line)
        db.add(progress)
    else:
        progress.current_line = new_line
    
    db.commit()
    db.refresh(progress)
    
    return ProgressResponse(
        book_id=book_id,
        current_line=progress.current_line,
        updated_at=progress.updated_at
    )


@router.get("/{book_id}/progress", response_model=ProgressResponse)
def get_progress(book_id: int, db: Session = Depends(get_db)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    progress = db.query(ReadingProgress).filter(ReadingProgress.book_id == book_id).first()
    if not progress:
        progress = ReadingProgress(book_id=book_id, current_line=0)
        db.add(progress)
        db.commit()
        db.refresh(progress)
    
    return ProgressResponse(
        book_id=book_id,
        current_line=progress.current_line,
        updated_at=progress.updated_at
    )
