from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Settings
from ..schemas import SettingsResponse, SettingsUpdate

router = APIRouter(prefix="/settings", tags=["settings"])


def get_or_create_settings(db: Session) -> Settings:
    settings = db.query(Settings).first()
    if not settings:
        settings = Settings()
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings


@router.get("", response_model=SettingsResponse)
def get_settings(db: Session = Depends(get_db)):
    settings = get_or_create_settings(db)
    return SettingsResponse(
        id=settings.id,
        font_size_px=settings.font_size_px,
        opacity_percent=settings.opacity_percent,
        lines_per_view=settings.lines_per_view,
        window_width=settings.window_width,
        window_height=settings.window_height,
        theme=settings.theme,
        updated_at=settings.updated_at
    )


@router.patch("", response_model=SettingsResponse)
def update_settings(settings_update: SettingsUpdate, db: Session = Depends(get_db)):
    settings = get_or_create_settings(db)
    
    update_data = settings_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(settings, key, value)
    
    db.commit()
    db.refresh(settings)
    
    return SettingsResponse(
        id=settings.id,
        font_size_px=settings.font_size_px,
        opacity_percent=settings.opacity_percent,
        lines_per_view=settings.lines_per_view,
        window_width=settings.window_width,
        window_height=settings.window_height,
        theme=settings.theme,
        updated_at=settings.updated_at
    )
