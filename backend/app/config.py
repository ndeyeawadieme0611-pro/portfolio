from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Configuration lue depuis les variables d'environnement."""

    environment: str = "local"
    frontend_urls: str = "http://localhost:5173"
    git_sha: str = "dev"
    database_url: str = "postgresql+psycopg://app:app@localhost:5433/app"

    @property
    def cors_origins(self) -> list[str]:
        return [url.strip() for url in self.frontend_urls.split(",") if url.strip()]


settings = Settings()
