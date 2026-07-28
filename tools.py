import math
import os
from typing import Any, Callable

from pydantic import BaseModel


class Tool:
    def __init__(self, name: str, description: str, args_model: type[BaseModel], fn: Callable):
        self.name = name
        self.description = description
        self.args_model = args_model
        self.fn = fn

    @property
    def definition(self) -> dict:
        return {
            "type": "function",
            "name": self.name,
            "description": self.description,
            "parameters": self.args_model.model_json_schema(),
        }

    def execute(self, **kwargs) -> str:
        validated = self.args_model(**kwargs)
        result = self.fn(**validated.model_dump())
        return str(result)


class _Registry:
    def __init__(self):
        self._tools: dict[str, Tool] = {}

    def register(self, tool: Tool):
        self._tools[tool.name] = tool

    def get(self, name: str) -> Tool | None:
        return self._tools.get(name)

    def get_definitions(self) -> list[dict] | None:
        if not self._tools:
            return None
        return [t.definition for t in self._tools.values()]

    def execute(self, name: str, **kwargs) -> str:
        tool = self.get(name)
        if tool is None:
            raise KeyError(f"Unknown tool: {name}")
        return tool.execute(**kwargs)


tool_registry = _Registry()


def tool(name: str, description: str, args_model: type[BaseModel]):
    def decorator(fn: Callable):
        tool_registry.register(Tool(name, description, args_model, fn))
        return fn
    return decorator


# ---------------------------------------------------------------------------
# Built-in tools
# ---------------------------------------------------------------------------

class ReadFileArgs(BaseModel):
    path: str

@tool(
    name="read_file",
    description="Read the contents of a file from the local filesystem. Use absolute paths or relative to the current directory.",
    args_model=ReadFileArgs,
)
def read_file(path: str) -> str:
    with open(path, encoding="utf-8") as f:
        return f.read()


class ListDirArgs(BaseModel):
    path: str = "."

@tool(
    name="list_directory",
    description="List files and directories at the given path.",
    args_model=ListDirArgs,
)
def list_directory(path: str) -> str:
    entries = os.listdir(path)
    lines = []
    for e in sorted(entries):
        full = os.path.join(path, e)
        suffix = "/" if os.path.isdir(full) else ""
        lines.append(f"{e}{suffix}")
    return "\n".join(lines)


class CalculatorArgs(BaseModel):
    expression: str

@tool(
    name="calculator",
    description="Evaluate a mathematical expression. Supports +, -, *, /, **, sqrt, sin, cos, log, log10, pi, e. Example: 'sqrt(144) + 3 * 2'",
    args_model=CalculatorArgs,
)
def calculator(expression: str) -> str:
    allowed_names = {
        "sqrt": math.sqrt, "sin": math.sin, "cos": math.cos,
        "log": math.log, "log10": math.log10,
        "pi": math.pi, "e": math.e,
        "abs": abs, "round": round, "pow": pow,
    }
    result = eval(expression, {"__builtins__": {}}, allowed_names)
    return str(result)
