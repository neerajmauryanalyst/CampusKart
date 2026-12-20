from secrets import token_urlsafe

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file="../.env", extra="ignore")
    app_env: str = "development"
    database_url: str = "sqlite:///./campus.db"
    jwt_secret: str = ""
    campus_domain: str = ""
    cloudinary_url: str = ""
    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.8-flash"
    seed_demo: bool = False


cfg = Settings()
secure = cfg.app_env != "development"
if secure and (
    len(cfg.jwt_secret) < 40
    or not cfg.database_url.startswith("mysql+")
    or not cfg.cloudinary_url
    or cfg.seed_demo
):
    raise RuntimeError(
        "Production requires MySQL, Cloudinary, a long random JWT secret and demo data disabled"
    )
secret = cfg.jwt_secret or token_urlsafe(48)
