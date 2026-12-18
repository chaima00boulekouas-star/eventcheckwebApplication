
from security import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token
)

# TEST 1: Hash password
password = "password123"
hashed = hash_password(password)

assert hashed != password
print("TEST 1 PASSED: Password hashed")


# TEST 2: Correct password
assert verify_password(password, hashed)
print("TEST 2 PASSED: Correct password accepted")


# TEST 3: Wrong password
assert not verify_password("wrongpassword", hashed)
print("TEST 3 PASSED: Wrong password rejected")


# TEST 4: Create JWT
token = create_access_token(1, "participant")
assert token
print("TEST 4 PASSED: JWT created")


# TEST 5: Decode JWT
payload = decode_access_token(token)

assert payload["sub"] == "1"
assert payload["role"] == "participant"

print("TEST 5 PASSED: JWT verified")
print("ALL TESTS PASSED!")
