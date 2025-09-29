# Claude Code SDK Documentation

**Version**: v0.0.23 (Latest stable release)  
**Official Repository**: https://github.com/anthropics/claude-code-sdk-python  
**Language**: Python 3.10+  
**Additional Requirements**: Node.js (for Claude Code CLI)

## Overview

The Claude Code SDK enables programmatic interaction with Claude Code, Anthropic's agentic coding tool. It provides Python bindings for sending prompts, managing tools, and handling responses from Claude's coding assistant.

## Installation

### Prerequisites
- Python 3.10+
- Node.js
- Claude Code CLI (installed automatically)

### Install SDK
```bash
pip install claude-code-sdk
```

### Development Installation
```bash
pip install -e ".[dev]"
```

### Set API Key
```bash
export ANTHROPIC_API_KEY="your-api-key-here"
```

## Quick Start

### Basic Query
```python
import anyio
from claude_code_sdk import query

async def main():
    async for message in query(prompt="What is 2 + 2?"):
        print(message)

anyio.run(main)
```

### Query with Options
```python
from claude_code_sdk import query, ClaudeCodeOptions, AssistantMessage, TextBlock

# Simple query with processing
async for message in query(prompt="Hello Claude"):
    if isinstance(message, AssistantMessage):
        for block in message.content:
            if isinstance(block, TextBlock):
                print(block.text)

# With custom options
options = ClaudeCodeOptions(
    system_prompt="You are a helpful assistant",
    max_turns=1
)

async for message in query(prompt="Tell me a joke", options=options):
    print(message)
```

### Query with Tools
```python
from claude_code_sdk import query, ClaudeCodeOptions

options = ClaudeCodeOptions(
    allowed_tools=["Read", "Write", "Bash"],
    permission_mode='acceptEdits'  # auto-accept file edits
)

async for message in query(
    prompt="Create a hello.py file", 
    options=options
):
    # Process tool use and results
    pass
```

## Configuration Options

### ClaudeCodeOptions

```python
from claude_code_sdk import ClaudeCodeOptions
from pathlib import Path

options = ClaudeCodeOptions(
    # System configuration
    system_prompt="You are a helpful coding assistant",
    max_turns=10,
    model="claude-3-5-sonnet-20241022",
    
    # Tool configuration
    allowed_tools=["Read", "Write", "Bash", "Edit"],
    permission_mode='acceptEdits',  # 'bypassPermissions', 'acceptEdits', 'interactive'
    
    # Working directory
    cwd="/path/to/project",  # or Path("/path/to/project")
    
    # MCP servers
    mcp_servers={
        "server_name": server_config
    },
    
    # Hooks for custom behavior
    hooks={
        "PreToolUse": [hook_matcher],
        "PostToolUse": [hook_matcher]
    }
)
```

## Interactive Client (ClaudeSDKClient)

### Basic Usage
```python
from claude_code_sdk import ClaudeSDKClient, ClaudeCodeOptions

async with ClaudeSDKClient() as client:
    await client.query("Hello, Claude!")
    
    async for message in client.receive_response():
        print(message)
```

### Advanced Client Usage
```python
from claude_code_sdk import ClaudeSDKClient, ClaudeCodeOptions

options = ClaudeCodeOptions(
    system_prompt="You are a swing trading analyst",
    max_turns=1,
    allowed_tools=[],  # No tools for pure analysis
    permission_mode='bypassPermissions',  # Headless mode
    max_thinking_tokens=8000
)

async with ClaudeSDKClient(options=options) as client:
    await client.query("Analyze this stock data...")
    
    result = None
    cost = 0
    async for message in client.receive_response():
        if type(message).__name__ == "ResultMessage":
            result = message.result
            cost = message.total_cost_usd
            break
    
    print(f"Result: {result}")
    print(f"Cost: ${cost}")
```

## Custom Tools and MCP Servers

### Creating Custom Tools

```python
from claude_code_sdk import tool, create_sdk_mcp_server, ClaudeCodeOptions, ClaudeSDKClient

# Define a tool using the @tool decorator
@tool("greet", "Greet a user", {"name": str})
async def greet_user(args):
    return {
        "content": [
            {"type": "text", "text": f"Hello, {args['name']}!"}
        ]
    }

# Another tool example
@tool("calculate", "Perform basic calculations", {"operation": str, "a": float, "b": float})
async def calculate(args):
    operation = args["operation"]
    a, b = args["a"], args["b"]
    
    if operation == "add":
        result = a + b
    elif operation == "multiply":
        result = a * b
    else:
        return {"error": "Unsupported operation"}
    
    return {
        "content": [
            {"type": "text", "text": f"Result: {result}"}
        ]
    }
```

### Creating SDK MCP Server

```python
# Create an SDK MCP server
server = create_sdk_mcp_server(
    name="my-tools",
    version="1.0.0",
    tools=[greet_user, calculate]
)

# Use it with Claude
options = ClaudeCodeOptions(
    mcp_servers={"tools": server},
    allowed_tools=["mcp__tools__greet", "mcp__tools__calculate"]
)

async with ClaudeSDKClient(options=options) as client:
    await client.query("Greet Alice and calculate 2 + 3")
    
    async for msg in client.receive_response():
        print(msg)
```

### Mixed Server Support

```python
from claude_code_sdk import create_sdk_mcp_server, ClaudeCodeOptions

# Combine in-process and external servers
sdk_server = create_sdk_mcp_server(name="internal", tools=[greet_user])

options = ClaudeCodeOptions(
    mcp_servers={
        "internal": sdk_server,      # In-process SDK server
        "external": {               # External subprocess server
            "type": "stdio",
            "command": "external-server"
        }
    }
)
```

### Migrating from External MCP Servers

```python
# BEFORE: External MCP server (separate process)
options_external = ClaudeCodeOptions(
    mcp_servers={
        "calculator": {
            "type": "stdio",
            "command": "python",
            "args": ["-m", "calculator_server"]
        }
    }
)

# AFTER: SDK MCP server (in-process)
from my_tools import add, subtract  # Your tool functions
from claude_code_sdk import create_sdk_mcp_server, ClaudeCodeOptions

calculator_sdk = create_sdk_mcp_server(
    name="calculator",
    tools=[add, subtract]
)

options_sdk = ClaudeCodeOptions(
    mcp_servers={"calculator": calculator_sdk}
)
```

## Hooks and Permission Control

### Hook System

```python
from claude_code_sdk import ClaudeCodeOptions, ClaudeSDKClient, HookMatcher

async def check_bash_command(input_data, tool_use_id, context):
    tool_name = input_data["tool_name"]
    tool_input = input_data["tool_input"]
    
    if tool_name != "Bash":
        return {}
    
    command = tool_input.get("command", "")
    block_patterns = ["rm -rf", "sudo", "foo.sh"]
    
    for pattern in block_patterns:
        if pattern in command:
            return {
                "hookSpecificOutput": {
                    "hookEventName": "PreToolUse",
                    "permissionDecision": "deny",
                    "permissionDecisionReason": f"Command contains forbidden pattern: {pattern}",
                }
            }
    
    return {}  # Allow command

options = ClaudeCodeOptions(
    allowed_tools=["Bash"],
    hooks={
        "PreToolUse": [
            HookMatcher(matcher="Bash", hooks=[check_bash_command]),
        ],
    }
)

async with ClaudeSDKClient(options=options) as client:
    # This will be blocked
    await client.query("Run the bash command: ./foo.sh --help")
    
    # This will be allowed  
    await client.query("Run the bash command: echo 'Hello World!'")
    
    async for msg in client.receive_response():
        print(msg)
```

### Permission Modes

```python
# Different permission modes
options_interactive = ClaudeCodeOptions(
    permission_mode='interactive'  # Ask user for permission
)

options_bypass = ClaudeCodeOptions(
    permission_mode='bypassPermissions'  # Headless, no prompts
)

options_accept_edits = ClaudeCodeOptions(
    permission_mode='acceptEdits'  # Auto-accept file modifications
)
```

## Error Handling

```python
from claude_code_sdk import (
    ClaudeSDKError,      # Base error
    CLINotFoundError,    # Claude Code not installed
    CLIConnectionError,  # Connection issues
    ProcessError,        # Process failed
    CLIJSONDecodeError,  # JSON parsing issues
)

try:
    async for message in query(prompt="Hello"):
        pass
except CLINotFoundError:
    print("Please install Claude Code CLI: npm install -g @anthropic-ai/claude-code")
except ProcessError as e:
    print(f"Process failed with exit code: {e.exit_code}")
except CLIJSONDecodeError as e:
    print(f"Failed to parse response: {e}")
except ClaudeSDKError as e:
    print(f"SDK error: {e}")
```

## Message Types and Response Processing

### Processing Different Message Types

```python
from claude_code_sdk import (
    AssistantMessage,
    TextBlock,
    ToolUseBlock,
    ToolResultBlock
)

async for message in query(prompt="Create a Python script"):
    if isinstance(message, AssistantMessage):
        for block in message.content:
            if isinstance(block, TextBlock):
                print(f"Text: {block.text}")
            elif isinstance(block, ToolUseBlock):
                print(f"Tool used: {block.name}")
                print(f"Tool input: {block.input}")
            elif isinstance(block, ToolResultBlock):
                print(f"Tool result: {block.content}")
```

### Extracting Specific Information

```python
async def extract_json_response(prompt: str, options: ClaudeCodeOptions = None):
    """Extract JSON response from Claude"""
    async with ClaudeSDKClient(options=options) as client:
        await client.query(prompt)
        
        async for message in client.receive_response():
            if type(message).__name__ == "ResultMessage":
                try:
                    import json
                    return json.loads(message.result)
                except json.JSONDecodeError:
                    return {"error": "Invalid JSON response"}
    return None
```

## Testing

### Running Tests

```bash
# Install dev dependencies
pip install -e ".[dev]"

# Run all tests
python -m pytest tests/

# Run specific test file
python -m pytest tests/test_client.py

# Run end-to-end tests
python -m pytest e2e-tests/ -v

# Run specific e2e test
python -m pytest e2e-tests/test_mcp_calculator.py::test_basic_addition -v

# Run with markers
python -m pytest e2e-tests/ -v -m e2e
```

### Code Quality

```bash
# Lint and format
python -m ruff check src/ tests/ --fix
python -m ruff format src/ tests/

# Type checking
python -m mypy src/
```

## Swing Trading Agent Integration

### Configuration for Trading Analysis

```python
from claude_code_sdk import ClaudeSDKClient, ClaudeCodeOptions
import json

async def analyze_stock(ticker: str, data: dict, method_content: str, timeframe: str):
    options = ClaudeCodeOptions(
        model="claude-3-5-sonnet-20241022",
        system_prompt=f"You are a swing trading analyst for {timeframe} timeframe analysis",
        max_turns=1,
        allowed_tools=[],  # No tools for pure analysis
        permission_mode='bypassPermissions',  # Headless mode
        max_thinking_tokens=8000
    )
    
    prompt = f"""
    Analyze {ticker} stock data:
    {json.dumps(data, indent=2)}
    
    METHOD: {method_content}
    
    Return ONLY valid JSON with this exact schema:
    {{
      "phases": [...],
      "recommendations": {{...}},
      "meta": {{...}}
    }}
    """
    
    async with ClaudeSDKClient(options=options) as client:
        await client.query(prompt)
        
        result = None
        cost = 0
        async for message in client.receive_response():
            if type(message).__name__ == "ResultMessage":
                result = message.result
                cost = message.total_cost_usd
                break
        
        # Parse and validate JSON response
        analysis = json.loads(result)
        analysis['meta']['cost_usd'] = cost
        return analysis
```

### WebSocket Streaming Integration

```python
from fastapi import WebSocket

async def analyze_with_streaming(
    ticker: str,
    data: dict,
    method_content: str,
    timeframe: str,
    websocket: WebSocket = None
):
    options = ClaudeCodeOptions(
        model="claude-3-5-sonnet-20241022",
        system_prompt=f"You are a swing trading analyst for {timeframe} timeframe",
        max_turns=1,
        permission_mode='bypassPermissions'
    )
    
    async with ClaudeSDKClient(options=options) as client:
        await client.query(f"Analyze {ticker} data...")
        
        result_text = []
        async for message in client.receive_response():
            # Stream partial content via WebSocket
            if websocket and hasattr(message, 'content'):
                for block in message.content:
                    if hasattr(block, 'text'):
                        chunk = block.text
                        result_text.append(chunk)
                        await websocket.send_json({
                            "type": "stream",
                            "content": chunk
                        })
            
            # Get final result
            if type(message).__name__ == "ResultMessage":
                full_result = message.result or ''.join(result_text)
                return json.loads(full_result)
```

## Best Practices

### 1. Resource Management
- Always use `async with` for ClaudeSDKClient
- Handle exceptions appropriately
- Close connections properly

### 2. Tool Design
- Keep tools focused and single-purpose
- Use clear argument schemas
- Return structured responses
- Handle errors gracefully

### 3. Permission Management
- Use appropriate permission modes for your use case
- Implement security hooks for sensitive operations
- Validate tool inputs and outputs

### 4. Performance
- Reuse ClaudeCodeOptions when possible
- Cache tool results when appropriate
- Use streaming for long responses
- Monitor API costs

### 5. Error Handling
- Always catch SDK-specific exceptions
- Provide meaningful error messages
- Implement retry logic for transient failures
- Log errors for debugging

## Common Use Cases

1. **Code Analysis and Generation**
2. **Automated Testing and Debugging** 
3. **Documentation Generation**
4. **Data Processing and Analysis**
5. **Interactive Development Tools**
6. **CI/CD Integration**
7. **Code Review Automation**

## Resources

- **GitHub Repository**: https://github.com/anthropics/claude-code-sdk-python
- **PyPI Package**: https://pypi.org/project/claude-code-sdk/
- **Claude Code CLI**: https://docs.anthropic.com/claude-code
- **Anthropic API Documentation**: https://docs.anthropic.com/
- **MCP Specification**: https://modelcontextprotocol.io/

This documentation provides comprehensive coverage of the Claude Code SDK features used in the swing trading agent project, including all the patterns for headless operation, streaming responses, and custom tool integration.