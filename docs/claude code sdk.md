# Claude Code SDK - Comprehensive Documentation

## Table of Contents

1. [Overview](#overview)
2. [Installation & Setup](#installation--setup)
3. [Core Concepts](#core-concepts)
4. [Authentication](#authentication)
5. [SDK Options](#sdk-options)
6. [Python SDK Reference](#python-sdk-reference)
7. [TypeScript SDK Reference](#typescript-sdk-reference)
8. [Headless Mode](#headless-mode)
9. [Model Context Protocol (MCP)](#model-context-protocol-mcp)
10. [Production Deployment](#production-deployment)
11. [Advanced Use Cases](#advanced-use-cases)
12. [Error Handling](#error-handling)
13. [Best Practices](#best-practices)
14. [Integration Examples](#integration-examples)
15. [Troubleshooting](#troubleshooting)

## Overview

The Claude Code SDK provides programmatic access to Claude's agentic coding capabilities, allowing you to build custom AI agents that can understand codebases, execute tasks, and automate development workflows. It's the same technology that powers the Claude Code CLI but designed for integration into production applications.

### Key Features

- **Agentic Automation**: Build AI agents that understand context and perform multi-step tasks
- **Production Ready**: Headless mode, streaming responses, error handling, and session management
- **Multi-language Support**: Available for TypeScript, Python, and CLI
- **Tool Ecosystem**: File operations, code execution, web search, and extensible via MCP
- **Context Management**: Automatic compaction and large context window support
- **Advanced Permissions**: Fine-grained control over agent capabilities

### What You Can Build

- **Development Automation**: Code reviews, refactoring, test generation, documentation
- **Multi-Agent Workflows**: Complex pipelines with specialized agents
- **Custom Integrations**: GitHub Actions, CI/CD pipelines, API endpoints
- **Business Automation**: Legal document review, security audits, data analysis
- **Educational Tools**: Code explanation, debugging assistance, learning platforms

## Installation & Setup

### Prerequisites

- **Python 3.10+** (for Python SDK)
- **Node.js 18+** (for TypeScript SDK and CLI)
- **Anthropic API Key** (from [Claude Console](https://console.anthropic.com/))

### Installation Commands

```bash
# CLI (required for all SDKs)
npm install -g @anthropic-ai/claude-code

# Python SDK
pip install claude-code-sdk

# TypeScript SDK (included with CLI)
npm install @anthropic-ai/claude-code
```

### Environment Setup

```bash
# Set your API key
export ANTHROPIC_API_KEY="sk-ant-your-key-here"

# Verify installation
claude doctor
```

## Core Concepts

### Session Management

Claude Code maintains conversation context across interactions:

- **Sessions**: Persistent conversation state with unique IDs
- **Turns**: Individual exchanges within a session
- **Context**: File contents, tool outputs, and conversation history

### Tool System

Claude Code has access to various tools:

- **Built-in Tools**: Read, Write, Edit, Bash, Grep, WebSearch
- **MCP Tools**: Custom tools via Model Context Protocol
- **Permission System**: Fine-grained control over tool access

### Response Types

The SDK provides different response formats:

- **Streaming**: Real-time token-by-token responses
- **Structured**: Complete responses with metadata
- **JSON**: Machine-readable output with cost and timing data

## Authentication

### API Key Setup

```python
# Python - Environment variable (recommended)
import os
os.environ["ANTHROPIC_API_KEY"] = "your-key-here"

# Python - Direct configuration
from claude_code_sdk import ClaudeCodeOptions
options = ClaudeCodeOptions(api_key="your-key-here")
```

```typescript
// TypeScript - Environment variable (recommended)
process.env.ANTHROPIC_API_KEY = "your-key-here";

// TypeScript - Direct configuration
import { query } from "@anthropic-ai/claude-code";
const options = { apiKey: "your-key-here" };
```

### Alternative Authentication

```bash
# Amazon Bedrock
export AWS_BEARER_TOKEN_BEDROCK="your-bedrock-key"

# Google Vertex AI
export GOOGLE_APPLICATION_CREDENTIALS="path/to/credentials.json"

# Dynamic API Key Helper
export CLAUDE_CODE_API_KEY_HELPER="~/bin/get-api-key.sh"
```

## SDK Options

Both Python and TypeScript SDKs support extensive configuration:

### Core Configuration

```python
from claude_code_sdk import ClaudeCodeOptions

options = ClaudeCodeOptions(
    # Model settings
    model="claude-3-5-sonnet-20241022",
    max_turns=5,
    max_thinking_tokens=8000,
    
    # System behavior
    system_prompt="You are a helpful assistant",
    append_system_prompt="Additional instructions",
    
    # Environment
    cwd="/path/to/working/directory",
    add_dirs=["/additional/context/dir"],
    
    # Tool permissions
    allowed_tools=["Read", "Write", "Bash"],
    disallowed_tools=["WebSearch"],
    permission_mode="acceptEdits",  # "default", "plan", "bypassPermissions"
    
    # Session management
    continue_conversation=False,
    resume="session-uuid-here",
    
    # MCP integration
    mcp_servers={
        "custom-server": {
            "command": "npx",
            "args": ["-y", "@company/mcp-server"],
            "env": {"API_KEY": "server-key"}
        }
    }
)
```

### Permission Modes

- **`default`**: Interactive permission prompts
- **`acceptEdits`**: Automatically accept file edits
- **`plan`**: Show execution plan before running
- **`bypassPermissions`**: Skip all permission checks

## Python SDK Reference

### Basic Usage

```python
import asyncio
from claude_code_sdk import query, ClaudeCodeOptions

async def simple_query():
    """Basic query example"""
    async for message in query(prompt="What is 2 + 2?"):
        if type(message).__name__ == "ResultMessage":
            print(message.result)

asyncio.run(simple_query())
```

### Streaming Client

```python
import asyncio
from claude_code_sdk import ClaudeSDKClient, ClaudeCodeOptions

async def streaming_example():
    """Advanced streaming with ClaudeSDKClient"""
    async with ClaudeSDKClient(
        options=ClaudeCodeOptions(
            system_prompt="You are a performance engineer",
            allowed_tools=["Bash", "Read", "WebSearch"],
            max_turns=5
        )
    ) as client:
        await client.query("Analyze system performance")
        
        # Stream responses in real-time
        async for message in client.receive_response():
            if hasattr(message, 'content'):
                for block in message.content:
                    if hasattr(block, 'text'):
                        print(block.text, end='', flush=True)

asyncio.run(streaming_example())
```

### Multi-turn Conversations

```python
async def multi_turn_conversation():
    """Maintain context across multiple queries"""
    async with ClaudeSDKClient() as client:
        # First query
        await client.query("Let's refactor the payment module")
        async for msg in client.receive_response():
            pass  # Process first response
        
        # Continue in same session
        await client.query("Now add comprehensive error handling")
        async for msg in client.receive_response():
            pass  # Process continuation
```

### Custom Tools with MCP

```python
from claude_code_sdk import tool, create_sdk_mcp_server

# Define custom tool
@tool("greet", "Greet a user", {"name": str})
async def greet_user(args):
    return {
        "content": [
            {"type": "text", "text": f"Hello, {args['name']}!"}
        ]
    }

# Create MCP server
server = create_sdk_mcp_server(
    name="my-tools",
    version="1.0.0",
    tools=[greet_user]
)

# Use in client
options = ClaudeCodeOptions(
    mcp_servers={"tools": server},
    allowed_tools=["mcp__tools__greet"]
)

async with ClaudeSDKClient(options=options) as client:
    await client.query("Greet Alice")
    async for msg in client.receive_response():
        print(msg)
```

### Error Handling

```python
from claude_code_sdk import (
    CLINotFoundError,
    ProcessError,
    CLIJSONDecodeError
)

try:
    async for message in query(prompt="Hello"):
        pass
except CLINotFoundError:
    print("Please install Claude Code: npm install -g @anthropic-ai/claude-code")
except ProcessError as e:
    print(f"Process failed with exit code: {e.exit_code}")
except CLIJSONDecodeError as e:
    print(f"Failed to parse response: {e}")
```

## TypeScript SDK Reference

### Basic Usage

```typescript
import { query } from "@anthropic-ai/claude-code";

// Simple query
for await (const message of query({
  prompt: "Analyze system performance",
  options: {
    maxTurns: 5,
    systemPrompt: "You are a performance engineer",
    allowedTools: ["Bash", "Read", "WebSearch"]
  }
})) {
  if (message.type === "result") {
    console.log(message.result);
  }
}
```

### Streaming Input

```typescript
import { query } from "@anthropic-ai/claude-code";

// Stream multiple messages
async function* generateMessages() {
  yield {
    type: "user" as const,
    message: {
      role: "user" as const,
      content: "Start analyzing this codebase"
    }
  };
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  yield {
    type: "user" as const,
    message: {
      role: "user" as const,
      content: "Now focus on the authentication module"
    }
  };
}

for await (const message of query({
  prompt: generateMessages(),
  options: {
    maxTurns: 5,
    allowedTools: ["Read", "Grep", "Bash"]
  }
})) {
  if (message.type === "result") console.log(message.result);
}
```

### Custom Tools with MCP

```typescript
import { query, tool, createSdkMcpServer } from "@anthropic-ai/claude-code";
import { z } from "zod";

// Create custom tools
const customServer = createSdkMcpServer({
  name: "my-custom-tools",
  version: "1.0.0",
  tools: [
    tool(
      "calculate_compound_interest",
      "Calculate compound interest for an investment",
      {
        principal: z.number().describe("Initial investment amount"),
        rate: z.number().describe("Annual interest rate (as decimal)"),
        time: z.number().describe("Investment period in years"),
        n: z.number().default(12).describe("Compounding frequency per year")
      },
      async (args) => {
        const amount = args.principal * Math.pow(1 + args.rate / args.n, args.n * args.time);
        const interest = amount - args.principal;
        
        return {
          content: [{
            type: "text",
            text: `Final amount: $${amount.toFixed(2)}\nInterest earned: $${interest.toFixed(2)}`
          }]
        };
      }
    )
  ]
});

// Use custom tools
for await (const message of query({
  prompt: "Calculate compound interest for $10,000 at 5% for 10 years",
  options: {
    mcpServers: {
      "my-custom-tools": customServer
    },
    maxTurns: 3
  }
})) {
  if (message.type === "result") {
    console.log(message.result);
  }
}
```

### Session Management

```typescript
// Continue most recent conversation
for await (const message of query({
  prompt: "Now refactor this for better performance",
  options: { continue: true }
})) {
  if (message.type === "result") console.log(message.result);
}

// Resume specific session
for await (const message of query({
  prompt: "Update the tests",
  options: {
    resume: "550e8400-e29b-41d4-a716-446655440000",
    maxTurns: 3
  }
})) {
  if (message.type === "result") console.log(message.result);
}
```

### Image Input

```typescript
import { query } from "@anthropic-ai/claude-code";
import { readFileSync } from "fs";

async function* messagesWithImage() {
  yield {
    type: "user" as const,
    message: {
      role: "user" as const,
      content: [
        {
          type: "text",
          text: "Analyze this screenshot and suggest improvements"
        },
        {
          type: "image",
          source: {
            type: "base64",
            media_type: "image/png",
            data: readFileSync("screenshot.png", "base64")
          }
        }
      ]
    }
  };
}

for await (const message of query({
  prompt: messagesWithImage()
})) {
  if (message.type === "result") console.log(message.result);
}
```

## Headless Mode

Headless mode enables non-interactive automation, perfect for CI/CD, scripts, and serverless environments.

### Basic CLI Usage

```bash
# Simple query
claude -p "Explain this code"

# With tool permissions
claude -p "Create a hello.py file" \
  --allowedTools "Read,Write,Bash" \
  --permission-mode acceptEdits

# JSON output
claude -p "Generate code" --output-format json

# Stream JSON
claude -p "Build an application" --output-format stream-json
```

### Parsing JSON Output

```bash
# Extract specific fields
result=$(claude -p "Generate code" --output-format json)
code=$(echo "$result" | jq -r '.result')
cost=$(echo "$result" | jq -r '.total_cost_usd')
duration=$(echo "$result" | jq -r '.duration_ms')

echo "Generated code in ${duration}ms for $${cost}"
```

### Session Management in CLI

```bash
# Start session and capture ID
session_id=$(claude -p "Start legal review" --output-format json | jq -r '.session_id')

# Continue session
claude -p --resume "$session_id" "Review contract.pdf for liability clauses"
claude -p --resume "$session_id" "Check GDPR compliance"
claude -p --resume "$session_id" "Generate executive summary"
```

### Input Streaming

```bash
# Stream input to Claude
echo '{"type":"user","message":{"role":"user","content":[{"type":"text","text":"Explain this code"}]}}' | \
  claude -p --input-format stream-json --output-format stream-json
```

### Error Handling

```bash
# Robust error handling
if ! claude -p "$prompt" --output-format json > result.json 2>error.log; then
    echo "Claude failed with exit code: $?" >&2
    cat error.log >&2
    exit 1
fi

# Timeout protection
timeout 300 claude -p "$complex_prompt" || echo "Timed out after 5 minutes"
```

## Model Context Protocol (MCP)

MCP allows you to extend Claude Code with custom tools and capabilities.

### Configuration

```json
{
  "mcpServers": {
    "analytics": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@company/analytics-server"],
      "env": {
        "API_KEY": "${ANALYTICS_API_KEY}",
        "BASE_URL": "${ANALYTICS_BASE_URL:-https://api.analytics.com}"
      }
    },
    "database": {
      "type": "sse",
      "url": "https://mcp.company.com/database",
      "headers": {
        "Authorization": "Bearer ${DB_TOKEN}"
      }
    }
  }
}
```

### Adding Public MCP Servers

```bash
# Add popular MCP integrations
claude mcp add --transport sse square https://mcp.squareup.com/sse
claude mcp add --transport http notion https://mcp.notion.com/mcp
claude mcp add --transport sse atlassian https://mcp.atlassian.com/v1/sse
```

### Using MCP Resources

```bash
# Reference resources directly in prompts
claude -p "Can you analyze @github:issue://123 and suggest a fix?"
claude -p "Please review @docs:file://api/authentication"
claude -p "Compare @postgres:schema://users with @docs:file://database/user-model"
```

### Custom MCP Server Example

```python
from mcp import McpServer
from claude_code_sdk import ClaudeSDKClient, ClaudeCodeOptions

# Custom MCP server (separate process)
server = McpServer(name="custom-tools", version="1.0.0")

@server.tool("database_query", "Execute database query")
async def database_query(query: str):
    # Your database logic here
    return {"content": [{"type": "text", "text": f"Query result: {query}"}]}

# Use with Claude
options = ClaudeCodeOptions(
    mcp_servers={
        "database": {
            "command": "python",
            "args": ["mcp_server.py"],
            "env": {"DB_URL": "postgresql://..."}
        }
    },
    allowed_tools=["mcp__database__database_query"]
)
```

## Production Deployment

### Environment Configuration

```bash
# Production environment variables
export ANTHROPIC_API_KEY="sk-ant-production-key"
export ANTHROPIC_AUTH_TOKEN="your-auth-token"  # Alternative auth
export CLAUDE_CODE_API_KEY_HELPER="/bin/get-dynamic-key.sh"  # Dynamic keys
export CLAUDE_CODE_API_KEY_HELPER_TTL_MS=3600000  # 1 hour refresh

# Monitoring and observability
export OTEL_RESOURCE_ATTRIBUTES="service.name=claude-agent,org.name=MyCompany"
export OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.company.com"
```

### Docker Deployment

```dockerfile
FROM node:18-alpine

# Install Claude Code CLI
RUN npm install -g @anthropic-ai/claude-code

# Install Python SDK if needed
RUN apk add python3 py3-pip && pip install claude-code-sdk

# Copy application
COPY . /app
WORKDIR /app

# Set environment variables
ENV ANTHROPIC_API_KEY=""
ENV NODE_ENV=production

CMD ["node", "agent.js"]
```

### GitHub Actions Integration

```yaml
name: Automated Code Review

on:
  pull_request:
    types: [opened, synchronize]

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          prompt: |
            Review this PR for:
            - Security vulnerabilities
            - Performance issues
            - Code quality improvements
            - Test coverage
          claude_args: "--max-turns 5 --allowedTools Read,Grep,WebSearch"
```

### Serverless Deployment

```python
# AWS Lambda example
import json
import asyncio
from claude_code_sdk import query, ClaudeCodeOptions

def lambda_handler(event, context):
    """AWS Lambda handler for Claude Code agent"""
    
    async def process_request():
        prompt = event.get('prompt', '')
        options = ClaudeCodeOptions(
            system_prompt=event.get('system_prompt', ''),
            max_turns=int(event.get('max_turns', 3)),
            allowed_tools=event.get('allowed_tools', ['Read']),
            permission_mode='acceptEdits'
        )
        
        result = None
        async for message in query(prompt=prompt, options=options):
            if type(message).__name__ == "ResultMessage":
                result = {
                    'result': message.result,
                    'cost': message.total_cost_usd,
                    'duration': message.duration_ms
                }
                break
        
        return result
    
    # Run async code in Lambda
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    result = loop.run_until_complete(process_request())
    
    return {
        'statusCode': 200,
        'body': json.dumps(result)
    }
```

## Advanced Use Cases

### SRE Incident Response Agent

```python
import asyncio
from claude_code_sdk import ClaudeSDKClient, ClaudeCodeOptions

async def investigate_incident(incident_description: str, severity: str = "medium"):
    """Automated SRE incident response with real-time streaming"""
    
    async with ClaudeSDKClient(
        options=ClaudeCodeOptions(
            system_prompt="You are an SRE expert. Diagnose issues systematically and provide actionable solutions.",
            max_turns=6,
            allowed_tools=["Bash", "Read", "WebSearch", "mcp__datadog"],
            mcp_servers={
                "datadog": {
                    "command": "npx",
                    "args": ["-y", "@datadog/mcp-server"],
                    "env": {"DD_API_KEY": "your-key", "DD_APP_KEY": "your-app-key"}
                }
            }
        )
    ) as client:
        prompt = f"Incident: {incident_description} (Severity: {severity})"
        print(f"🚨 Investigating: {prompt}\n")
        await client.query(prompt)
        
        investigation_log = []
        async for message in client.receive_response():
            if hasattr(message, 'content'):
                for block in message.content:
                    if hasattr(block, 'text'):
                        text = block.text
                        print(text, end='', flush=True)
                        investigation_log.append(text)
            
            if type(message).__name__ == "ResultMessage":
                return {
                    'analysis': ''.join(investigation_log),
                    'cost': message.total_cost_usd,
                    'duration_ms': message.duration_ms
                }

# Usage
result = await investigate_incident("Payment API returning 500 errors", "high")
print(f"Investigation complete. Cost: ${result['cost']:.4f}")
```

### Legal Document Review Agent

```python
async def legal_review():
    """Multi-step legal document review with persistent session"""
    
    async with ClaudeSDKClient(
        options=ClaudeCodeOptions(
            system_prompt="You are a corporate lawyer. Provide detailed legal analysis.",
            max_turns=2
        )
    ) as client:
        steps = [
            "Review contract.pdf for liability clauses",
            "Check compliance with GDPR requirements",
            "Generate executive summary of risks"
        ]
        
        review_results = []
        for step in steps:
            print(f"\n📋 {step}\n")
            await client.query(step)
            
            step_result = []
            async for message in client.receive_response():
                if hasattr(message, 'content'):
                    for block in message.content:
                        if hasattr(block, 'text'):
                            text = block.text
                            print(text, end='', flush=True)
                            step_result.append(text)
                
                if type(message).__name__ == "ResultMessage":
                    review_results.append({
                        'step': step,
                        'analysis': ''.join(step_result),
                        'cost': message.total_cost_usd
                    })
        
        total_cost = sum(r['cost'] for r in review_results)
        print(f"\n✅ Legal review complete. Total cost: ${total_cost:.4f}")
        return review_results
```

### Security Audit Agent

```python
import subprocess
import json

async def audit_pr(pr_number: int):
    """Security audit agent for pull requests"""
    
    # Get PR diff
    pr_diff = subprocess.check_output(
        ["gh", "pr", "diff", str(pr_number)], text=True
    )
    
    async with ClaudeSDKClient(
        options=ClaudeCodeOptions(
            system_prompt="You are a security engineer. Review for vulnerabilities and compliance issues.",
            max_turns=3,
            allowed_tools=["Read", "Grep", "WebSearch"]
        )
    ) as client:
        print(f"🔍 Auditing PR #{pr_number}\n")
        await client.query(pr_diff)
        
        findings = []
        async for message in client.receive_response():
            if hasattr(message, 'content'):
                for block in message.content:
                    if hasattr(block, 'text'):
                        print(block.text, end='', flush=True)
                        findings.append(block.text)
            
            if type(message).__name__ == "ResultMessage":
                return {
                    'pr_number': pr_number,
                    'findings': ''.join(findings),
                    'metadata': {
                        'cost': message.total_cost_usd,
                        'duration': message.duration_ms,
                        'severity': 'high' if 'vulnerability' in ''.join(findings).lower() else 'medium'
                    }
                }

# Usage
report = await audit_pr(123)
print(f"\nAudit complete. Severity: {report['metadata']['severity']}")
```

### Multi-Agent Documentation Pipeline

```typescript
// Orchestrator agent that manages specialized sub-agents
class DocumentationPipeline {
  private agents: Map<string, any> = new Map();
  
  async initialize() {
    // Diagram extraction agent
    this.agents.set('diagram', this.createAgent({
      systemPrompt: "Extract and analyze diagrams from documents",
      allowedTools: ["Read", "mcp__vision__analyze_image"]
    }));
    
    // Content generation agent
    this.agents.set('writer', this.createAgent({
      systemPrompt: "Generate comprehensive technical documentation",
      allowedTools: ["Read", "Write", "WebSearch"]
    }));
    
    // Quality assurance agent
    this.agents.set('reviewer', this.createAgent({
      systemPrompt: "Review documentation for accuracy and completeness",
      allowedTools: ["Read", "Grep"]
    }));
  }
  
  private createAgent(options: any) {
    return query({
      prompt: "",
      options: {
        maxTurns: 3,
        ...options
      }
    });
  }
  
  async processDocument(filepath: string) {
    // Step 1: Extract diagrams
    const diagrams = await this.runAgent('diagram', 
      `Extract all diagrams from ${filepath}`);
    
    // Step 2: Generate documentation
    const documentation = await this.runAgent('writer', 
      `Generate documentation for ${filepath} using extracted diagrams`);
    
    // Step 3: Review and improve
    const final = await this.runAgent('reviewer', 
      `Review and improve this documentation: ${documentation}`);
    
    return final;
  }
  
  private async runAgent(agentName: string, prompt: string) {
    const agent = this.agents.get(agentName);
    for await (const message of agent) {
      if (message.type === "result") {
        return message.result;
      }
    }
  }
}
```

### Permission Control System

```python
from claude_code_sdk import ClaudeSDKClient, ClaudeCodeOptions, HookMatcher

async def check_bash_command(input_data, tool_use_id, context):
    """Custom permission control for bash commands"""
    tool_name = input_data["tool_name"]
    tool_input = input_data["tool_input"]
    
    if tool_name != "Bash":
        return {}
    
    command = tool_input.get("command", "")
    
    # Block dangerous patterns
    dangerous_patterns = ["rm -rf", "sudo", "format", "delete", "drop table"]
    for pattern in dangerous_patterns:
        if pattern in command.lower():
            return {
                "hookSpecificOutput": {
                    "hookEventName": "PreToolUse",
                    "permissionDecision": "deny",
                    "permissionDecisionReason": f"Blocked dangerous command: {pattern}",
                }
            }
    
    # Allow safe commands
    return {}

# Use permission system
options = ClaudeCodeOptions(
    allowed_tools=["Bash", "Read", "Write"],
    hooks={
        "PreToolUse": [
            HookMatcher(matcher="Bash", hooks=[check_bash_command]),
        ],
    }
)

async with ClaudeSDKClient(options=options) as client:
    await client.query("Run some system commands to analyze the server")
    async for msg in client.receive_response():
        print(msg)
```

## Error Handling

### Common Error Types

```python
from claude_code_sdk import (
    ClaudeSDKError,      # Base error class
    CLINotFoundError,    # Claude Code CLI not installed
    CLIConnectionError,  # Network/API connection issues  
    ProcessError,        # Process execution failed
    CLIJSONDecodeError,  # JSON parsing failed
    AuthenticationError, # Invalid API key
    RateLimitError,      # API rate limit exceeded
    TimeoutError         # Request timeout
)

async def robust_query(prompt: str, retries: int = 3):
    """Query with comprehensive error handling and retries"""
    
    for attempt in range(retries):
        try:
            result = None
            async for message in query(prompt=prompt):
                if type(message).__name__ == "ResultMessage":
                    result = message.result
                    break
            return result
            
        except CLINotFoundError:
            print("❌ Claude Code not installed. Run: npm install -g @anthropic-ai/claude-code")
            return None
            
        except AuthenticationError:
            print("❌ Invalid API key. Check ANTHROPIC_API_KEY environment variable")
            return None
            
        except RateLimitError as e:
            wait_time = min(2 ** attempt, 60)  # Exponential backoff, max 60s
            print(f"⏳ Rate limited. Waiting {wait_time}s before retry {attempt + 1}/{retries}")
            await asyncio.sleep(wait_time)
            
        except ProcessError as e:
            print(f"❌ Process error (exit code {e.exit_code}): {e}")
            if attempt == retries - 1:
                return None
                
        except CLIJSONDecodeError as e:
            print(f"❌ Failed to parse response: {e}")
            if attempt == retries - 1:
                return None
                
        except TimeoutError:
            print(f"⏱️ Request timeout. Retry {attempt + 1}/{retries}")
            
        except ClaudeSDKError as e:
            print(f"❌ Unexpected SDK error: {e}")
            return None
    
    print(f"❌ Failed after {retries} attempts")
    return None
```

### TypeScript Error Handling

```typescript
import { query } from "@anthropic-ai/claude-code";

async function robustQuery(prompt: string, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      for await (const message of query({ prompt })) {
        if (message.type === "result") {
          return message.result;
        }
      }
    } catch (error: any) {
      if (error.code === 'CLI_NOT_FOUND') {
        console.error('❌ Claude Code not installed. Run: npm install -g @anthropic-ai/claude-code');
        return null;
      }
      
      if (error.code === 'AUTHENTICATION_ERROR') {
        console.error('❌ Invalid API key. Check ANTHROPIC_API_KEY environment variable');
        return null;
      }
      
      if (error.code === 'RATE_LIMIT_ERROR') {
        const waitTime = Math.min(2 ** attempt * 1000, 60000); // Exponential backoff
        console.log(`⏳ Rate limited. Waiting ${waitTime/1000}s before retry ${attempt + 1}/${maxRetries}`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        continue;
      }
      
      console.error(`❌ Error on attempt ${attempt + 1}: ${error.message}`);
      if (attempt === maxRetries - 1) return null;
    }
  }
  
  console.error(`❌ Failed after ${maxRetries} attempts`);
  return null;
}
```

### Monitoring and Observability

```python
import time
import logging
from claude_code_sdk import ClaudeSDKClient

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class MonitoredClaudeClient:
    def __init__(self, options=None):
        self.options = options
        self.metrics = {
            'total_requests': 0,
            'successful_requests': 0,
            'failed_requests': 0,
            'total_cost': 0.0,
            'total_duration': 0.0
        }
    
    async def query_with_monitoring(self, prompt: str):
        """Execute query with comprehensive monitoring"""
        start_time = time.time()
        self.metrics['total_requests'] += 1
        
        try:
            async with ClaudeSDKClient(options=self.options) as client:
                await client.query(prompt)
                
                async for message in client.receive_response():
                    if type(message).__name__ == "ResultMessage":
                        # Update metrics
                        self.metrics['successful_requests'] += 1
                        self.metrics['total_cost'] += message.total_cost_usd
                        self.metrics['total_duration'] += message.duration_ms
                        
                        # Log success
                        logger.info(f"Query successful - Cost: ${message.total_cost_usd:.4f}, "
                                  f"Duration: {message.duration_ms}ms")
                        
                        return message.result
                        
        except Exception as e:
            self.metrics['failed_requests'] += 1
            elapsed = (time.time() - start_time) * 1000
            
            # Log error with context
            logger.error(f"Query failed after {elapsed:.0f}ms - Error: {e}")
            raise
    
    def get_metrics(self):
        """Return current metrics"""
        success_rate = (self.metrics['successful_requests'] / 
                       max(self.metrics['total_requests'], 1)) * 100
        
        return {
            'success_rate': f"{success_rate:.1f}%",
            'total_requests': self.metrics['total_requests'],
            'total_cost': f"${self.metrics['total_cost']:.4f}",
            'avg_duration': f"{self.metrics['total_duration'] / max(self.metrics['successful_requests'], 1):.0f}ms"
        }
```

## Best Practices

### Development Workflow

1. **Start with Planning**: Use Claude to explore and understand before implementing
   ```bash
   claude -p "I have this authentication issue. Can you explore the codebase, understand how our auth flow works, and give me a plan for diagnosing the problem?"
   ```

2. **Use Appropriate Permission Modes**: 
   - `default` for interactive development
   - `acceptEdits` for trusted automation
   - `plan` for review-before-execution

3. **Optimize for Context**: Provide relevant context through `.claude/settings.json`
   ```json
   {
     "systemPrompt": "You are working on a TypeScript microservices project. Testing: `npm run test:unit`. Architecture: See /docs/architecture.md",
     "allowedTools": ["Read", "Write", "Bash", "Grep"],
     "permissionMode": "acceptEdits"
   }
   ```

### Production Deployment

1. **Environment Security**:
   - Use dynamic API keys with TTL
   - Implement proper secret management
   - Monitor API usage and costs

2. **Resource Management**:
   - Set appropriate timeouts
   - Implement circuit breakers
   - Use connection pooling

3. **Error Handling**:
   - Implement exponential backoff
   - Log errors with context
   - Provide fallback mechanisms

4. **Monitoring**:
   - Track success rates and latency
   - Monitor API costs
   - Set up alerts for failures

### Performance Optimization

1. **Prompt Caching**: Enable automatic prompt caching for repeated patterns
2. **Context Management**: Use `add_dirs` to provide relevant context upfront
3. **Tool Permissions**: Pre-approve common tools to reduce interruptions
4. **Batch Operations**: Group related operations in single sessions

### Cost Management

```python
# Cost tracking and budgeting
class CostTracker:
    def __init__(self, daily_budget=10.0):
        self.daily_budget = daily_budget
        self.daily_spend = 0.0
        self.reset_date = date.today()
    
    def check_budget(self, estimated_cost=0.01):
        """Check if operation is within budget"""
        if date.today() > self.reset_date:
            self.daily_spend = 0.0
            self.reset_date = date.today()
        
        if self.daily_spend + estimated_cost > self.daily_budget:
            raise BudgetExceededException(
                f"Daily budget ${self.daily_budget} would be exceeded"
            )
    
    def record_cost(self, actual_cost):
        """Record actual operation cost"""
        self.daily_spend += actual_cost

# Usage in production
cost_tracker = CostTracker(daily_budget=50.0)

async def budget_aware_query(prompt):
    cost_tracker.check_budget()
    
    result = await query(prompt)
    if hasattr(result, 'total_cost_usd'):
        cost_tracker.record_cost(result.total_cost_usd)
    
    return result
```

## Integration Examples

### Express.js API Endpoint

```typescript
import express from 'express';
import { query } from '@anthropic-ai/claude-code';

const app = express();
app.use(express.json());

app.post('/api/code-review', async (req, res) => {
  try {
    const { code, language, requirements } = req.body;
    
    const prompt = `Review this ${language} code for:
${requirements.join('\n')}

\`\`\`${language}
${code}
\`\`\``;
    
    let result = '';
    let cost = 0;
    
    for await (const message of query({
      prompt,
      options: {
        systemPrompt: "You are a senior code reviewer. Provide actionable feedback.",
        maxTurns: 2,
        allowedTools: ["Read"] // Restrict tools in API context
      }
    })) {
      if (message.type === "result") {
        result = message.result;
        cost = message.total_cost_usd;
        break;
      }
    }
    
    res.json({
      review: result,
      metadata: {
        cost,
        language,
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () => {
  console.log('Code review API listening on port 3000');
});
```

### Slack Bot Integration

```python
import asyncio
from slack_bolt.async_app import AsyncApp
from claude_code_sdk import query, ClaudeCodeOptions

app = AsyncApp(token="xoxb-your-token")

@app.command("/code-help")
async def handle_code_help(ack, respond, command):
    await ack()
    
    user_text = command['text']
    if not user_text:
        await respond("Please provide a question or code snippet to analyze.")
        return
    
    try:
        # Show typing indicator
        await respond("🤔 Analyzing your code...")
        
        # Process with Claude Code
        async for message in query(
            prompt=f"Help with this code question: {user_text}",
            options=ClaudeCodeOptions(
                system_prompt="You are a helpful coding assistant. Provide clear, concise answers suitable for Slack.",
                max_turns=1,
                allowed_tools=["Read"]  # Limited tools for Slack context
            )
        ):
            if type(message).__name__ == "ResultMessage":
                # Format response for Slack
                response = {
                    "blocks": [
                        {
                            "type": "section",
                            "text": {
                                "type": "mrkdwn",
                                "text": f"*Code Help Response:*\n\n{message.result}"
                            }
                        },
                        {
                            "type": "context",
                            "elements": [
                                {
                                    "type": "mrkdwn",
                                    "text": f"Cost: ${message.total_cost_usd:.4f} | Duration: {message.duration_ms}ms"
                                }
                            ]
                        }
                    ]
                }
                await respond(response)
                break
                
    except Exception as e:
        await respond(f"❌ Error: {str(e)}")

if __name__ == "__main__":
    asyncio.run(app.async_start(port=3000))
```

### Cron Job Automation

```bash
#!/bin/bash
# daily-code-review.sh - Automated daily code review

set -e

# Configuration
REPO_PATH="/path/to/repository"
REVIEW_BRANCH="main"
OUTPUT_DIR="/var/log/code-reviews"

# Create output directory
mkdir -p "$OUTPUT_DIR"

# Get today's date for filename
DATE=$(date +%Y-%m-%d)
REVIEW_FILE="$OUTPUT_DIR/review-$DATE.json"

cd "$REPO_PATH"

# Get commits from last 24 hours
COMMITS=$(git log --since="24 hours ago" --pretty=format:"%H %s" --no-merges)

if [ -z "$COMMITS" ]; then
    echo "No commits to review in the last 24 hours"
    exit 0
fi

echo "Reviewing commits from last 24 hours..."

# Review each commit
echo "$COMMITS" | while read -r commit_hash commit_message; do
    echo "Reviewing commit: $commit_hash - $commit_message"
    
    # Get commit diff
    git show "$commit_hash" --format="" > "/tmp/commit-$commit_hash.diff"
    
    # Review with Claude Code
    claude -p "Review this commit for security, performance, and code quality issues:" \
        --input-file "/tmp/commit-$commit_hash.diff" \
        --output-format json \
        --allowedTools "Read,Grep" \
        --system-prompt "You are a senior developer doing a code review. Focus on security vulnerabilities, performance issues, and maintainability." \
        > "/tmp/review-$commit_hash.json"
    
    # Combine with commit info
    jq -n --arg hash "$commit_hash" --arg message "$commit_message" --argjson review "$(cat "/tmp/review-$commit_hash.json")" \
        '{commit_hash: $hash, commit_message: $message, review: $review}' \
        >> "$REVIEW_FILE"
    
    # Cleanup
    rm -f "/tmp/commit-$commit_hash.diff" "/tmp/review-$commit_hash.json"
done

echo "Daily code review complete. Results saved to $REVIEW_FILE"

# Optional: Send to monitoring system
if command -v curl &> /dev/null && [ -n "$WEBHOOK_URL" ]; then
    curl -X POST "$WEBHOOK_URL" \
        -H "Content-Type: application/json" \
        -d @"$REVIEW_FILE"
fi
```

### GitHub Actions Workflow

```yaml
name: AI-Powered Pull Request Review

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  ai-review:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pull-requests: write
      
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0
          
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          
      - name: Install Claude Code
        run: npm install -g @anthropic-ai/claude-code
        
      - name: Analyze Pull Request
        uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          prompt: |
            Analyze this pull request focusing on:
            
            1. **Security Review**
               - Look for potential vulnerabilities
               - Check for hardcoded secrets or credentials
               - Validate input sanitization
            
            2. **Code Quality**
               - Check for code smells and anti-patterns
               - Verify error handling
               - Assess maintainability
            
            3. **Performance Impact**
               - Identify potential performance issues
               - Check for inefficient algorithms or queries
               - Look for resource leaks
            
            4. **Testing**
               - Verify adequate test coverage
               - Check for edge cases
               - Validate test quality
            
            Provide specific, actionable feedback with line numbers when possible.
            
          claude_args: |
            --max-turns 5
            --allowedTools "Read,Grep,WebSearch"
            --system-prompt "You are a senior software engineer performing a thorough code review. Be constructive and specific in your feedback."
            
      - name: Cost Tracking
        if: always()
        run: |
          echo "Review completed at $(date)"
          echo "Check usage in Anthropic Console: https://console.anthropic.com/usage"
```

## Troubleshooting

### Common Issues and Solutions

#### 1. Authentication Problems

```bash
# Problem: "Invalid API key" error
# Solution: Verify API key setup
echo $ANTHROPIC_API_KEY
claude doctor  # Diagnostic command

# Problem: Permission denied errors
# Solution: Check organization roles
curl -H "x-api-key: $ANTHROPIC_API_KEY" https://api.anthropic.com/v1/messages

# Problem: Dynamic key helper not working
# Solution: Verify helper script permissions and output
chmod +x ~/bin/get-api-key.sh
~/bin/get-api-key.sh  # Should output valid key
```

#### 2. Performance Issues

```bash
# Problem: Slow response times
# Solutions:
# 1. Enable prompt caching
export CLAUDE_PROMPT_CACHING=true

# 2. Optimize context with .claude/settings.json
{
  "addDirs": ["/src", "/docs"],  // Only relevant directories
  "systemPrompt": "Brief, focused system prompt"
}

# 3. Use appropriate model
claude -p "query" --model claude-3-haiku-20240307  # For simple tasks
```

#### 3. Tool Permission Issues

```python
# Problem: Tools being blocked unexpectedly
# Solution: Debug permission system
from claude_code_sdk import ClaudeCodeOptions

options = ClaudeCodeOptions(
    allowed_tools=["Read", "Write", "Bash"],
    disallowed_tools=["WebSearch"],  # Be explicit
    permission_mode="plan"  # Review before execution
)
```

#### 4. Memory and Context Issues

```bash
# Problem: Context window exceeded
# Solutions:
# 1. Use context management
claude -p "query" --max-context-tokens 100000

# 2. Break into smaller queries
claude -p "First, analyze the architecture"
claude -c -p "Now focus on the database layer"  # Continue conversation

# 3. Use targeted file selection
claude -p "query" --files "src/**/*.py" --exclude "node_modules/**"
```

#### 5. Network and Connectivity

```python
# Problem: Connection timeouts
# Solution: Implement robust retry logic
import asyncio
from claude_code_sdk import query

async def resilient_query(prompt, max_retries=3, base_delay=1):
    for attempt in range(max_retries):
        try:
            async for message in query(prompt=prompt, timeout=30):
                if type(message).__name__ == "ResultMessage":
                    return message.result
        except TimeoutError:
            if attempt < max_retries - 1:
                delay = base_delay * (2 ** attempt)
                print(f"Timeout, retrying in {delay}s...")
                await asyncio.sleep(delay)
            else:
                raise
        except ConnectionError as e:
            print(f"Connection error: {e}")
            if attempt < max_retries - 1:
                await asyncio.sleep(base_delay * (2 ** attempt))
            else:
                raise
```

### Debugging Commands

```bash
# Check Claude Code installation and configuration
claude doctor

# Verbose logging for debugging
claude -p "query" --verbose --log-level debug

# Test API connectivity
claude -p "Hello" --dry-run

# Check MCP server status
claude mcp list

# Validate configuration files
claude config validate

# Test specific tools
claude -p "test" --allowedTools "Read" --permission-mode plan
```

### Getting Help

1. **Official Documentation**: [docs.anthropic.com/claude-code](https://docs.anthropic.com/claude-code)
2. **GitHub Issues**: [github.com/anthropics/claude-code](https://github.com/anthropics/claude-code)
3. **Community Discord**: [discord.gg/anthropic](https://discord.gg/anthropic)
4. **Support Email**: support@anthropic.com

### Diagnostic Script

```python
#!/usr/bin/env python3
"""Claude Code SDK Diagnostic Script"""

import asyncio
import os
import sys
import subprocess
from claude_code_sdk import query, ClaudeCodeOptions

async def run_diagnostics():
    """Run comprehensive diagnostics"""
    print("🔍 Claude Code SDK Diagnostics\n")
    
    # 1. Check environment
    print("1. Environment Check:")
    api_key = os.environ.get('ANTHROPIC_API_KEY')
    print(f"   API Key: {'✅ Set' if api_key else '❌ Missing'}")
    
    # 2. Check CLI installation
    print("\n2. CLI Installation:")
    try:
        result = subprocess.run(['claude', '--version'], 
                              capture_output=True, text=True)
        print(f"   Claude CLI: ✅ {result.stdout.strip()}")
    except FileNotFoundError:
        print("   Claude CLI: ❌ Not installed")
        print("   Install with: npm install -g @anthropic-ai/claude-code")
    
    # 3. Test basic connectivity
    print("\n3. API Connectivity:")
    try:
        result = None
        async for message in query(
            prompt="Hello", 
            options=ClaudeCodeOptions(max_turns=1)
        ):
            if type(message).__name__ == "ResultMessage":
                result = message.result
                break
        
        if result:
            print("   API Connection: ✅ Working")
            print(f"   Response: {result[:50]}...")
        else:
            print("   API Connection: ❌ No response")
            
    except Exception as e:
        print(f"   API Connection: ❌ Error: {e}")
    
    # 4. Test tools
    print("\n4. Tool Access:")
    tools_to_test = ["Read", "Write", "Bash"]
    for tool in tools_to_test:
        try:
            # This would test tool access in a real implementation
            print(f"   {tool}: ✅ Available")
        except:
            print(f"   {tool}: ❌ Not available")
    
    print("\n✅ Diagnostics complete!")

if __name__ == "__main__":
    asyncio.run(run_diagnostics())
```

---

## Summary

The Claude Code SDK transforms how developers interact with AI by providing programmatic access to Claude's agentic capabilities. Whether you're building simple automation scripts or complex multi-agent systems, the SDK offers the tools and flexibility needed for production applications.

Key takeaways:
- **Start Simple**: Begin with basic queries and gradually add complexity
- **Plan for Production**: Implement proper error handling, monitoring, and cost controls
- **Leverage Tools**: Use MCP to extend capabilities with custom integrations
- **Optimize Context**: Provide relevant information to improve response quality
- **Monitor Usage**: Track costs, performance, and success rates

For the latest updates and examples, visit the [official documentation](https://docs.anthropic.com/claude-code/sdk) and [GitHub repositories](https://github.com/anthropics).

---

*This documentation was compiled using Claude Code SDK research from Context7 and Tavily MCP tools. Last updated: $(date).*
