# FastAPI Documentation

**Version**: 0.115.12 (Latest stable release)  
**Official Repository**: https://github.com/tiangolo/fastapi  
**Documentation**: https://fastapi.tiangolo.com/

## Overview

FastAPI is a modern, fast (high-performance), web framework for building APIs with Python 3.8+ based on standard Python type hints. It's designed to be easy to use, fast to code, and production-ready.

## Key Features

- **High Performance**: One of the fastest Python frameworks available
- **Fast to Code**: Increase development speed by about 200% to 300%
- **Fewer Bugs**: Reduce about 40% of human (developer) induced errors
- **Intuitive**: Great editor support with auto-completion everywhere
- **Easy**: Designed to be easy to use and learn
- **Short**: Minimize code duplication
- **Robust**: Get production-ready code with automatic interactive documentation
- **Standards-based**: Based on OpenAPI (previously known as Swagger) and JSON Schema

## Installation

### Standard Installation (Recommended)
```bash
pip install "fastapi[standard]"
```

### Core Installation Only
```bash
pip install fastapi
```

### With Additional Dependencies
```bash
# For forms and file uploads
pip install python-multipart

# For templates
pip install jinja2

# For testing
pip install httpx

# For password hashing
pip install "passlib[bcrypt]"

# For settings management
pip install pydantic-settings

# For email validation
pip install email-validator
# or
pip install "pydantic[email]"
```

## Quick Start

### Basic Application

Create a file `main.py`:

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/")
async def read_root():
    return {"message": "Hello World"}

@app.get("/items/{item_id}")
async def read_item(item_id: int, q: str | None = None):
    return {"item_id": item_id, "q": q}
```

### Running the Application

#### Development Server
```bash
fastapi dev main.py
```

#### Production Server
```bash
fastapi run main.py
```

#### With Uvicorn Directly
```bash
uvicorn main:app --reload
```

#### With Multiple Workers
```bash
fastapi run --workers 4 main.py
# or
uvicorn main:app --host 0.0.0.0 --port 8080 --workers 4
```

## Request/Response Models

### Using Pydantic Models

```python
from typing import Union
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    price: float
    is_offer: Union[bool, None] = None

@app.post("/items/")
async def create_item(item: Item):
    return item

@app.put("/items/{item_id}")
async def update_item(item_id: int, item: Item):
    return {"item_name": item.name, "item_id": item_id}
```

### With Field Examples

```python
from pydantic import BaseModel, Field

class Item(BaseModel):
    name: str = Field(examples=["Foo"])
    description: str | None = Field(default=None, examples=["A very nice Item"])
    price: float = Field(examples=[42.0])
    tax: float | None = Field(default=None, examples=[3.2])
```

## Path Operations

### HTTP Methods

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/")
async def read_root():
    return {"message": "Hello World"}

@app.post("/items/")
async def create_item(item: dict):
    return item

@app.put("/items/{item_id}")
async def update_item(item_id: int, item: dict):
    return {"item_id": item_id, "item": item}

@app.delete("/items/{item_id}")
async def delete_item(item_id: int):
    return {"message": "Item deleted"}
```

### Path Parameters

```python
@app.get("/items/{item_id}")
async def read_item(item_id: int):
    return {"item_id": item_id}

@app.get("/users/{username}")
async def read_user(username: str):
    return {"username": username}
```

### Query Parameters

```python
@app.get("/items/")
async def read_items(skip: int = 0, limit: int = 10):
    return {"skip": skip, "limit": limit}
```

## Security

### HTTP Basic Authentication

```python
from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import HTTPBasic, HTTPBasicCredentials

app = FastAPI()
security = HTTPBasic()

@app.get("/users/me")
async def read_current_user(credentials: HTTPBasicCredentials = Depends(security)):
    return {"username": credentials.username}
```

### OAuth2 with JWT

```python
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

app = FastAPI()
security = HTTPBearer()

@app.get("/protected")
async def protected_route(credentials: HTTPAuthorizationCredentials = Depends(security)):
    # Validate JWT token here
    return {"token": credentials.credentials}
```

## Middleware and CORS

### CORS Middleware

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)
```

## Dependency Injection

```python
from fastapi import Depends, FastAPI

app = FastAPI()

async def common_parameters(q: str | None = None, skip: int = 0, limit: int = 100):
    return {"q": q, "skip": skip, "limit": limit}

@app.get("/items/")
async def read_items(commons: dict = Depends(common_parameters)):
    return commons

@app.get("/users/")
async def read_users(commons: dict = Depends(common_parameters)):
    return commons
```

## File Uploads

```python
from fastapi import FastAPI, File, UploadFile

app = FastAPI()

@app.post("/files/")
async def create_file(file: bytes = File()):
    return {"file_size": len(file)}

@app.post("/uploadfile/")
async def create_upload_file(file: UploadFile):
    return {"filename": file.filename}
```

## Forms

```python
from fastapi import FastAPI, Form

app = FastAPI()

@app.post("/login/")
async def login(username: str = Form(), password: str = Form()):
    return {"username": username}
```

## WebSockets

```python
from fastapi import FastAPI, WebSocket
from fastapi.responses import HTMLResponse

app = FastAPI()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    while True:
        data = await websocket.receive_text()
        await websocket.send_text(f"Message text was: {data}")
```

## Background Tasks

```python
from fastapi import BackgroundTasks, FastAPI

app = FastAPI()

def write_log(message: str):
    with open("log.txt", mode="a") as log:
        log.write(message)

@app.post("/send-notification/")
async def send_notification(email: str, background_tasks: BackgroundTasks):
    background_tasks.add_task(write_log, f"Notification sent to {email}")
    return {"message": "Notification sent"}
```

## Testing

### Basic Testing Setup

```python
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()

@app.get("/")
async def read_main():
    return {"msg": "Hello World"}

client = TestClient(app)

def test_read_main():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"msg": "Hello World"}
```

### Testing with Headers

```python
def test_with_headers():
    response = client.get("/items/", headers={"X-Token": "fake-super-secret-token"})
    assert response.status_code == 200
    assert response.json() == {"message": "Hello World"}

def test_create_item():
    response = client.post(
        "/items/",
        headers={"X-Token": "fake-super-secret-token"},
        json={"name": "Foo", "description": "The Foo Fighters"},
    )
    assert response.status_code == 200
```

## Application Structure

### Recommended Project Structure

```
.
├── app
│   ├── __init__.py
│   ├── main.py
│   ├── dependencies.py
│   └── routers
│   │   ├── __init__.py
│   │   ├── items.py
│   │   └── users.py
│   └── internal
│       ├── __init__.py
│       └── admin.py
```

### Using APIRouter

```python
# app/routers/users.py
from fastapi import APIRouter

router = APIRouter()

@router.get("/users/", tags=["users"])
async def read_users():
    return [{"username": "Rick"}, {"username": "Morty"}]

@router.get("/users/me", tags=["users"])
async def read_user_me():
    return {"username": "current user"}

@router.get("/users/{username}", tags=["users"])
async def read_user(username: str):
    return {"username": username}
```

```python
# app/main.py
from fastapi import FastAPI
from .routers import users

app = FastAPI()

app.include_router(users.router)
```

## Configuration and Settings

### Environment Variables

```python
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    app_name: str = "Awesome API"
    admin_email: str
    items_per_user: int = 50

    class Config:
        env_file = ".env"

settings = Settings()
```

### .env File Example

```bash
ADMIN_EMAIL="admin@example.com"
APP_NAME="My FastAPI App"
```

## Deployment

### Docker

```dockerfile
FROM python:3.9

WORKDIR /code

COPY ./requirements.txt /code/requirements.txt

RUN pip install --no-cache-dir --upgrade -r /code/requirements.txt

COPY ./app /code/app

CMD ["fastapi", "run", "app/main.py", "--port", "80"]
```

### With Gunicorn

```bash
pip install "uvicorn[standard]" gunicorn
```

```bash
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
```

## Performance Tips

1. **Use Async Functions**: When possible, use `async def` for better performance
2. **Multiple Workers**: Use multiple worker processes in production
3. **Connection Pooling**: Use connection pooling for databases
4. **Caching**: Implement caching strategies
5. **Dependency Optimization**: Optimize dependencies and imports

## Common Use Cases

### API with Database Integration
### Authentication and Authorization
### File Upload and Processing
### Real-time Communication with WebSockets
### Background Task Processing
### Microservices Architecture

## Documentation Features

- **Automatic OpenAPI Schema Generation**
- **Interactive API Documentation (Swagger UI)**
- **Alternative API Documentation (ReDoc)**
- **JSON Schema for Request/Response Models**

Access documentation at:
- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`
- OpenAPI JSON: `http://127.0.0.1:8000/openapi.json`

## Resources

- **Official Documentation**: https://fastapi.tiangolo.com/
- **GitHub Repository**: https://github.com/tiangolo/fastapi
- **PyPI Package**: https://pypi.org/project/fastapi/
- **Community Discord**: https://discord.gg/VQjSZaeJmf
- **Stack Overflow**: Tagged with `fastapi`

## Recent Updates (Version 0.115.12)

- Enhanced type hint support
- Improved performance optimizations
- Better error handling
- Updated dependencies
- Enhanced testing utilities
- Improved documentation

This documentation covers the essential aspects of FastAPI for the swing trading agent project, including all the patterns and features used in the codebase.