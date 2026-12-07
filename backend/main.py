from datetime import datetime, timedelta, timezone
from typing import Annotated, Any
from uuid import uuid4

import jwt
from fastapi import Depends, FastAPI, Header, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, StringConstraints

SECRET_KEY = "kt6-fullstack-secret-key-change-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 15
REFRESH_TOKEN_EXPIRE_DAYS = 7

app = FastAPI(title="KT6 TechStore Fullstack API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5176",
        "http://127.0.0.1:5176",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

USERS_DB: dict[str, dict[str, Any]] = {
    "student@example.com": {
        "id": 1,
        "email": "student@example.com",
        "name": "Artem",
        "role": "customer",
        "password": "password123",
    }
}


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3)
    password: str = Field(..., min_length=6)


class RefreshRequest(BaseModel):
    refresh_token: str


class UserOut(BaseModel):
    id: int
    email: str
    name: str
    role: str


class TokenPairResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserOut


class ProductBase(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=120)]
    category: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=60)]
    price: float = Field(..., gt=0)
    rating: float = Field(default=4.8, ge=1.0, le=5.0)
    in_stock: bool = True
    description: Annotated[str, StringConstraints(strip_whitespace=True, min_length=5, max_length=600)]


class ProductCreate(ProductBase):
    pass


class ProductOut(ProductBase):
    id: int


PRODUCTS_DB: list[ProductOut] = [
    ProductOut(
        id=1,
        title="Механическая клавиатура Keychron K2 Pro",
        category="Периферия",
        price=10990.0,
        rating=4.9,
        in_stock=True,
        description="Беспроводная механика с горячей заменой свитчей, поддержкой QMK/VIA и алюминиевым корпусом.",
    ),
    ProductOut(
        id=2,
        title='Монитор Dell UltraSharp 27" 4K',
        category="Мониторы",
        price=48900.0,
        rating=4.8,
        in_stock=True,
        description="IPS Black матрица, 98% DCI-P3, встроенный USB-C хаб с зарядкой ноутбука до 90 Вт.",
    ),
    ProductOut(
        id=3,
        title="Мышь Logitech MX Master 3S",
        category="Периферия",
        price=9490.0,
        rating=4.9,
        in_stock=True,
        description="Тихие клики, сенсор 8000 DPI, колесо MagSpeed и подключение до 3 устройств.",
    ),
    ProductOut(
        id=4,
        title="Наушники Sony WH-1000XM5",
        category="Аудио",
        price=31990.0,
        rating=4.7,
        in_stock=True,
        description="Флагманское шумоподавление, чистый звук и до 30 часов работы от одного заряда.",
    ),
    ProductOut(
        id=5,
        title="Ноутбук MacBook Air 13 M3 16GB",
        category="Ноутбуки",
        price=124900.0,
        rating=5.0,
        in_stock=True,
        description="Тонкий и бесшумный ноутбук для разработки на чипе Apple M3 с 16 ГБ объединённой памяти.",
    ),
    ProductOut(
        id=6,
        title="SSD Samsung 990 PRO 2TB NVMe",
        category="Комплектующие",
        price=17990.0,
        rating=4.9,
        in_stock=False,
        description="Высокоскоростной накопитель PCIe 4.0 со скоростью чтения до 7450 МБ/с.",
    ),
]

USER_FAVORITES: dict[int, set[int]] = {1: {1, 3}}


def create_token(subject: str, token_type: str, expires_delta: timedelta) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": subject,
        "type": token_type,
        "jti": uuid4().hex,
        "iat": int(now.timestamp()),
        "exp": int((now + expires_delta).timestamp()),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decode_token(token: str, expected_type: str) -> str:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.ExpiredSignatureError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Токен истёк") from exc
    except jwt.InvalidTokenError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Недействительный токен") from exc

    if payload.get("type") != expected_type or not payload.get("sub"):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Неверный тип токена")
    return str(payload["sub"])


def get_current_user(authorization: str | None = Header(default=None)) -> UserOut:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Требуется авторизация")
    token = authorization.removeprefix("Bearer ").strip()
    email = decode_token(token, expected_type="access")
    user = USERS_DB.get(email)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Пользователь не найден")
    return UserOut(id=user["id"], email=user["email"], name=user["name"], role=user["role"])


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/auth/login", response_model=TokenPairResponse)
def login(payload: LoginRequest) -> TokenPairResponse:
    user = USERS_DB.get(payload.email.lower().strip())
    if not user or user["password"] != payload.password:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Неверный email или пароль")

    return TokenPairResponse(
        access_token=create_token(user["email"], "access", timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)),
        refresh_token=create_token(user["email"], "refresh", timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)),
        user=UserOut(id=user["id"], email=user["email"], name=user["name"], role=user["role"]),
    )


@app.post("/auth/refresh", response_model=TokenPairResponse)
def refresh(payload: RefreshRequest) -> TokenPairResponse:
    email = decode_token(payload.refresh_token, expected_type="refresh")
    user = USERS_DB.get(email)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Пользователь не найден")

    return TokenPairResponse(
        access_token=create_token(user["email"], "access", timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)),
        refresh_token=create_token(user["email"], "refresh", timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)),
        user=UserOut(id=user["id"], email=user["email"], name=user["name"], role=user["role"]),
    )


@app.get("/auth/me", response_model=UserOut)
def me(current_user: UserOut = Depends(get_current_user)) -> UserOut:
    return current_user


@app.get("/api/products", response_model=list[ProductOut])
def list_products(category: str | None = None, search: str | None = None) -> list[ProductOut]:
    result = PRODUCTS_DB
    if category and category != "Все":
        result = [p for p in result if p.category.lower() == category.lower()]
    if search:
        q = search.lower().strip()
        result = [p for p in result if q in p.title.lower() or q in p.description.lower()]
    return result


@app.get("/api/products/{product_id}", response_model=ProductOut)
def get_product(product_id: int) -> ProductOut:
    for product in PRODUCTS_DB:
        if product.id == product_id:
            return product
    raise HTTPException(status_code=404, detail="Товар не найден")


@app.post("/api/products", response_model=ProductOut, status_code=201)
def create_product(
    payload: ProductCreate,
    _: UserOut = Depends(get_current_user),
) -> ProductOut:
    next_id = max((p.id for p in PRODUCTS_DB), default=0) + 1
    created = ProductOut(id=next_id, **payload.model_dump())
    PRODUCTS_DB.append(created)
    return created


@app.get("/api/favorites", response_model=list[ProductOut])
def list_favorites(current_user: UserOut = Depends(get_current_user)) -> list[ProductOut]:
    fav_ids = USER_FAVORITES.get(current_user.id, set())
    return [p for p in PRODUCTS_DB if p.id in fav_ids]


@app.post("/api/favorites/{product_id}", response_model=list[ProductOut])
def add_favorite(product_id: int, current_user: UserOut = Depends(get_current_user)) -> list[ProductOut]:
    if not any(p.id == product_id for p in PRODUCTS_DB):
        raise HTTPException(status_code=404, detail="Товар не найден")
    USER_FAVORITES.setdefault(current_user.id, set()).add(product_id)
    return [p for p in PRODUCTS_DB if p.id in USER_FAVORITES[current_user.id]]


@app.delete("/api/favorites/{product_id}", response_model=list[ProductOut])
def remove_favorite(product_id: int, current_user: UserOut = Depends(get_current_user)) -> list[ProductOut]:
    USER_FAVORITES.setdefault(current_user.id, set()).discard(product_id)
    return [p for p in PRODUCTS_DB if p.id in USER_FAVORITES[current_user.id]]
