from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
import os

from ..database import get_db
from ..models import Book, ReadingProgress
from ..schemas import BookResponse, BookListResponse, BookUpdate
from ..services.file_service import save_book_file, delete_book_file

router = APIRouter(prefix="/books", tags=["books"])


@router.get("", response_model=BookListResponse)
def list_books(db: Session = Depends(get_db)):
    books = db.query(Book).order_by(Book.updated_at.desc(), Book.created_at.desc()).all()
    
    result = []
    for book in books:
        current_line = 0
        if book.progress:
            current_line = book.progress.current_line
        
        result.append(BookResponse(
            id=book.id,
            title=book.title,
            filename=book.filename,
            original_filename=book.original_filename,
            total_lines=book.total_lines,
            file_size_bytes=book.file_size_bytes,
            encoding=book.encoding,
            created_at=book.created_at,
            updated_at=book.updated_at,
            current_line=current_line
        ))
    
    return BookListResponse(books=result, total=len(result))


@router.post("", response_model=BookResponse)
async def upload_book(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    if not file.filename.endswith('.txt'):
        raise HTTPException(status_code=400, detail="Only .txt files are supported")
    
    content = await file.read()
    filename, encoding, total_lines, file_size = save_book_file(content, file.filename)
    
    title = os.path.splitext(file.filename)[0]
    
    book = Book(
        title=title,
        filename=filename,
        original_filename=file.filename,
        total_lines=total_lines,
        file_size_bytes=file_size,
        encoding=encoding
    )
    db.add(book)
    db.commit()
    db.refresh(book)
    
    progress = ReadingProgress(book_id=book.id, current_line=0)
    db.add(progress)
    db.commit()
    
    return BookResponse(
        id=book.id,
        title=book.title,
        filename=book.filename,
        original_filename=book.original_filename,
        total_lines=book.total_lines,
        file_size_bytes=book.file_size_bytes,
        encoding=book.encoding,
        created_at=book.created_at,
        updated_at=book.updated_at,
        current_line=0
    )


@router.get("/{book_id}", response_model=BookResponse)
def get_book(book_id: int, db: Session = Depends(get_db)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    current_line = book.progress.current_line if book.progress else 0
    
    return BookResponse(
        id=book.id,
        title=book.title,
        filename=book.filename,
        original_filename=book.original_filename,
        total_lines=book.total_lines,
        file_size_bytes=book.file_size_bytes,
        encoding=book.encoding,
        created_at=book.created_at,
        updated_at=book.updated_at,
        current_line=current_line
    )


@router.patch("/{book_id}", response_model=BookResponse)
def update_book(book_id: int, book_update: BookUpdate, db: Session = Depends(get_db)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    if book_update.title:
        book.title = book_update.title
    
    db.commit()
    db.refresh(book)
    
    current_line = book.progress.current_line if book.progress else 0
    
    return BookResponse(
        id=book.id,
        title=book.title,
        filename=book.filename,
        original_filename=book.original_filename,
        total_lines=book.total_lines,
        file_size_bytes=book.file_size_bytes,
        encoding=book.encoding,
        created_at=book.created_at,
        updated_at=book.updated_at,
        current_line=current_line
    )


@router.delete("/{book_id}")
def delete_book(book_id: int, db: Session = Depends(get_db)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    delete_book_file(book.filename)
    db.delete(book)
    db.commit()
    
    return {"message": "Book deleted successfully"}
