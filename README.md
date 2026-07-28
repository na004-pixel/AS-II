# Carinae Agent

A lightweight AI agent backend powered by Google Gemini (Interactions API). Supports multi-turn conversations and custom function calling.

## Quick Start

```bash
cp .env.example .env   # edit your API key
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python main.py
```

```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "list files in the current directory"}'
```

## Built-in Tools

- `read_file` — read file contents
- `list_directory` — list directory entries
- `calculator` — evaluate math expressions

## Adding Tools

```python
from pydantic import BaseModel
from tools import tool

class GreetArgs(BaseModel):
    name: str

@tool(name="greet", description="Say hello to someone", args_model=GreetArgs)
def greet(name: str) -> str:
    return f"Hello, {name}!"
```

## License

MIT
