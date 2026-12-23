from app import models  # noqa: F401
from app.db import Base


def test_all_tables_are_declared():
    expected = {
        "profile",
        "experiences",
        "education",
        "projects",
        "skills",
        "certifications",
        "contact_messages",
    }
    assert expected == set(Base.metadata.tables)
