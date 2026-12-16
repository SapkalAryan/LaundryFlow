from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str
    JWT_SECRET: str
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 1440
    MANAGER_USERNAME: str = "manager"
    MANAGER_PASSWORD: str = "manager123"

    class Config:
        env_file = ".env"


settings = Settings()