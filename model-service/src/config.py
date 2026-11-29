import os
from dataclasses import dataclass

from dotenv import load_dotenv


def _required(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"Variable d'environnement manquante : {name}")
    return value


@dataclass(frozen=True)
class DatabaseConfig:
    host: str
    port: int
    name: str
    user: str
    password: str

    def connect_kwargs(self) -> dict:
        return {
            "host": self.host,
            "port": self.port,
            "dbname": self.name,
            "user": self.user,
            "password": self.password,
        }


DEFAULT_TITLE_PROMPT = (
    "Écris un titre court et descriptif pour une conversation dont voici le premier message. "
    "Réponds uniquement par le titre, dans la langue du message, sans guillemets ni ponctuation finale."
)


@dataclass(frozen=True)
class ModelConfig:
    database: DatabaseConfig
    nim_api_key: str
    nim_model: str
    nim_base_url: str
    system_prompt: str
    title_prompt: str
    corba_host: str
    corba_port: int
    llm_timeout_seconds: float


def load_config() -> ModelConfig:
    load_dotenv()
    return ModelConfig(
        database=DatabaseConfig(
            host=os.getenv("DB_HOST", "localhost"),
            port=int(os.getenv("DB_PORT", "5432")),
            name=_required("DB_NAME"),
            user=_required("DB_USER"),
            password=_required("DB_PASSWORD"),
        ),
        nim_api_key=_required("NIM_API_KEY"),
        nim_model=os.getenv("NIM_MODEL", "meta/llama-3.1-8b-instruct"),
        nim_base_url=os.getenv("NIM_BASE_URL", "https://integrate.api.nvidia.com/v1"),
        system_prompt=os.getenv("SYSTEM_PROMPT", "Tu es un assistant concis et utile."),
        title_prompt=os.getenv("TITLE_PROMPT", DEFAULT_TITLE_PROMPT),
        corba_host=os.getenv("CORBA_HOST", "127.0.0.1"),
        corba_port=int(os.getenv("CORBA_PORT", "2809")),
        llm_timeout_seconds=float(os.getenv("LLM_TIMEOUT_SECONDS", "30")),
    )
