
from pydantic import ValidationError

from schemas import RegisterSchema, CategoryCreate, EventCreate


# TEST 1: Valid registration
user = RegisterSchema(
    name="Chaima",
    email="chaima@gmail.com",
    password="password123"
)

print("TEST 1 PASSED:", user.name)


# TEST 2: Invalid email
try:
    RegisterSchema(
        name="Chaima",
        email="not-an-email",
        password="password123"
    )
    print("TEST 2 FAILED")

except ValidationError:
    print("TEST 2 PASSED: Invalid email rejected")


# TEST 3: Short password
try:
    RegisterSchema(
        name="Chaima",
        email="chaima@gmail.com",
        password="123"
    )
    print("TEST 3 FAILED")

except ValidationError:
    print("TEST 3 PASSED: Short password rejected")


# TEST 4: Invalid ticket capacity
try:
    CategoryCreate(
        name="Student",
        capacity=0
    )
    print("TEST 4 FAILED")

except ValidationError:
    print("TEST 4 PASSED: Invalid capacity rejected")


# TEST 5: Valid ticket category
category = CategoryCreate(
    name="Student",
    capacity=50
)

print("TEST 5 PASSED:", category.name)
