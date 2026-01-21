import os
import uuid
import chardet
from typing import List, Tuple

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOOKS_DIR = os.path.join(BASE_DIR, "backend", "storage", "books")

os.makedirs(BOOKS_DIR, exist_ok=True)


def detect_encoding(file_content: bytes) -> str:
    result = chardet.detect(file_content)
    return result.get('encoding', 'utf-8') or 'utf-8'


def save_book_file(content: bytes, original_filename: str) -> Tuple[str, str, int, int]:
    encoding = detect_encoding(content)
    text = content.decode(encoding, errors='replace')
    
    lines = text.splitlines()
    total_lines = len(lines)
    
    filename = f"{uuid.uuid4().hex}.txt"
    filepath = os.path.join(BOOKS_DIR, filename)
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(text)
    
    return filename, encoding, total_lines, len(content)


def read_lines(filename: str, start_line: int, count: int) -> List[str]:
    filepath = os.path.join(BOOKS_DIR, filename)
    
    if not os.path.exists(filepath):
        return []
    
    lines = []
    with open(filepath, 'r', encoding='utf-8') as f:
        for i, line in enumerate(f):
            if i >= start_line and len(lines) < count:
                lines.append(line.rstrip('\n\r'))
            if len(lines) >= count:
                break
    
    return lines


def delete_book_file(filename: str) -> bool:
    filepath = os.path.join(BOOKS_DIR, filename)
    if os.path.exists(filepath):
        os.remove(filepath)
        return True
    return False


def get_book_filepath(filename: str) -> str:
    return os.path.join(BOOKS_DIR, filename)
