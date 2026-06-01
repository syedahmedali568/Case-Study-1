import unittest
from uuid import uuid4

from fastapi import HTTPException

from backend.app.core.auth_deps import _bearer_token, current_org_id
from backend.app.schemas.auth import AppUser
from backend.app.services.auth_service import _create_token, _verify_token


class AuthDependencyTests(unittest.TestCase):
    def test_bearer_token_accepts_valid_header(self) -> None:
        self.assertEqual(_bearer_token("Bearer abc123"), "abc123")

    def test_bearer_token_rejects_missing_header(self) -> None:
        with self.assertRaises(HTTPException) as raised:
            _bearer_token(None)
        self.assertEqual(raised.exception.status_code, 401)

    def test_bearer_token_rejects_wrong_scheme(self) -> None:
        with self.assertRaises(HTTPException) as raised:
            _bearer_token("Basic abc123")
        self.assertEqual(raised.exception.status_code, 401)

    def test_current_org_id_returns_user_org(self) -> None:
        org_id = uuid4()
        user = AppUser(
            id=uuid4(),
            org_id=org_id,
            email="ops@example.com",
            name="Ops User",
            role="ops_manager",
        )
        self.assertEqual(current_org_id(user), org_id)

    def test_signed_token_round_trip(self) -> None:
        user_id = str(uuid4())
        token = _create_token(user_id)
        self.assertEqual(_verify_token(token), user_id)

    def test_signed_token_rejects_tampering(self) -> None:
        token = _create_token(str(uuid4()))
        with self.assertRaises(HTTPException) as raised:
            _verify_token(token + "x")
        self.assertEqual(raised.exception.status_code, 401)


if __name__ == "__main__":
    unittest.main()
