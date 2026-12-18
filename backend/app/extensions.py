from typing import TYPE_CHECKING, Any

from flask_jwt_extended import JWTManager
from flask_migrate import Migrate
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    if TYPE_CHECKING:
        def __init__(self, **kwargs: Any) -> None: ...


db = SQLAlchemy(model_class=Base)
migrate = Migrate()
jwt = JWTManager()
