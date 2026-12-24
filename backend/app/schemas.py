from datetime import date

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class OrmSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class ProfileSchema(OrmSchema):
    full_name: str
    headline: str
    availability: str | None = None
    bio: str
    location: str | None = None
    email: str | None = None
    linkedin_url: str | None = None
    github_url: str | None = None


class ExperienceSchema(OrmSchema):
    company: str
    role: str
    start_date: date
    end_date: date | None = None
    description: str | None = None


class EducationSchema(OrmSchema):
    school: str
    degree: str
    start_date: date | None = None
    end_date: date | None = None


class ProjectSchema(OrmSchema):
    slug: str
    title: str
    summary: str
    context: str | None = None
    role: str | None = None
    details: str | None = None
    results: str | None = None
    learnings: str | None = None
    stack: list[str] = []
    repo_url: str | None = None
    demo_url: str | None = None
    image: str | None = None
    diagram: str | None = None
    featured: bool = False

    @field_validator("stack", mode="before")
    @classmethod
    def split_stack(cls, value: object) -> object:
        """En base, la stack est stockée « Python, FastAPI » ; dans l'API, c'est une liste."""
        if isinstance(value, str):
            return [item.strip() for item in value.split(",") if item.strip()]
        return value


class CertificationSchema(OrmSchema):
    name: str
    issuer: str
    obtained_on: date | None = None


class CvSchema(BaseModel):
    profile: ProfileSchema
    experiences: list[ExperienceSchema] = []
    education: list[EducationSchema] = []
    projects: list[ProjectSchema] = []
    skills: dict[str, list[str]] = {}
    certifications: list[CertificationSchema] = []


class ContactIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    message: str = Field(min_length=10, max_length=2000)
    website: str = ""  # honeypot : champ caché, doit rester vide


class ContactAck(BaseModel):
    status: str
