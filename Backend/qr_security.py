
import os
import hmac
import hashlib

from dotenv import load_dotenv

load_dotenv()

QR_HMAC_SECRET = os.getenv("QR_HMAC_SECRET")

if not QR_HMAC_SECRET:
    raise ValueError("QR_HMAC_SECRET is missing from .env")


# =====================================
# 1. GENERATE SIGNED QR TOKEN
# =====================================

def generate_qr_token(token_id: str) -> str:

    signature = hmac.new(
        QR_HMAC_SECRET.encode("utf-8"),
        token_id.encode("utf-8"),
        hashlib.sha256
    ).hexdigest()

    return f"{token_id}.{signature}"


# =====================================
# 2. VERIFY SIGNED QR TOKEN
# =====================================

def verify_qr_token(qr_token: str) -> str | None:

    try:
        token_id, received_signature = qr_token.rsplit(".", 1)

        expected_signature = hmac.new(
            QR_HMAC_SECRET.encode("utf-8"),
            token_id.encode("utf-8"),
            hashlib.sha256
        ).hexdigest()

        if not hmac.compare_digest(
            received_signature,
            expected_signature
        ):
            return None

        return token_id

    except (ValueError, AttributeError):
        return None
