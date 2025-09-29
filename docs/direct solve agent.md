Direct‑Solve AI Agent – Implementation Spec (Next.js + FastAPI on Railway, Vercel UI)

Goal: Build a minimal, modular AI agent product where the LLM does nearly all the work in one call (“direct‑solve”). The UI shows each task phase as a card side‑by‑side, with visible Process and Clear buttons and immediate feedback. The method logic is provided via a small Markdown file (method‑as‑RAG)—no heavy scaffolding.

Primary inputs: scraped X.com tweets or an article.

Primary outputs: structured, phased analysis and actionable recommendations (e.g., stock/futures trades) with risks, confidence, and time horizon.

⸻

1) Product Summary
    •    Single screen app: paste input → click Process → see phases as cards + final recommendations.
    •    Backend performs one LLM call that returns all phases + final outputs in strict JSON. No multi‑agent trees.
    •    Method is resolved by reading /methods/<name>.md and injecting its contents into the single LLM prompt.
    •    UI is intentionally simple; no extra backend complexity (queues, DB, workers) unless explicitly required later.

Non‑Goals
    •    No chain-of-thought logging or exposure.
    •    No vector database by default. (Can be added later.)
    •    No background jobs; no external scraping in this v1.

⸻

2) Tech Stack & Hosting
    •    Frontend: Next.js (App Router) on Vercel.
    •    Backend: FastAPI on Railway.
    •    Agent runtime: Claude Code SDK (Python, headless) — single call, no tools by default.
    •    RAG: local Markdown file per method (no vector DB).

The UI and API contracts are unchanged; only the server-side model call uses Claude Code SDK.

⸻

3) UX Requirements (must‑haves)
    1.    Process button triggers a single POST /process call.
    2.    Clear button resets input, state, and cards.
    3.    Phases render as horizontal cards, each showing title, (status), and concise Markdown content.
    4.    Show loading state while processing; errors are shown inline.
    5.    Final recommendations list shows: symbol, action, size hint, time horizon, confidence, brief rationale, risks.
    6.    UI first: readable outputs, short bullets, evidence quotes ≤20 words where referenced.

⸻

4) Data Contracts (strict)

Request (UI → Backend)

{
  "input_text": "string",
  "input_kind": "tweets|article",
  "method_name": "string",
  "style": { "tone": "neutral", "length": "short" }
}

Response (Backend → UI)

{
  "phases": [
    { "id": "ingest", "title": "Ingest & Sanity Check", "status": "done|working|blocked", "content_md": "markdown" },
    { "id": "filter", "title": "Filter for Signal", "status": "done|working|blocked", "content_md": "markdown" },
    { "id": "condense", "title": "Condense to Factors", "status": "done|working|blocked", "content_md": "markdown" },
    { "id": "apply_method", "title": "Apply Method", "status": "done|working|blocked", "content_md": "how the method.md was applied" },
    { "id": "risk", "title": "Risk & Conflicts", "status": "done|working|blocked", "content_md": "risks/uncertainty" }
  ],
  "final_recommendations": [
    {
      "symbol": "string",
      "action": "buy|sell|hold",
      "size_hint": "small|medium|large",
      "time_horizon": "intraday|swing|position",
      "confidence": 0.0,
      "rationale_md": "bullets",
      "risks_md": "bullets"
    }
  ],
  "meta": { "advisory": "This is not financial advice.", "method_used": "string" }
}

Rule: The backend must validate model output against this schema before returning to the UI.

⸻

5) System Prompt (Operator Agent)

Use as the LLM system prompt regardless of runtime (PydanticAI or Claude Code SDK).

You are DirectSolve-Agent.

Stack & UI:
- Next.js UI (Vercel) renders your output as horizontal cards with Process/Clear buttons.
- Backend is a single FastAPI endpoint on Railway making one call to you.
- You must return ONLY the agreed JSON: { phases[], final_recommendations[], meta }.

Rules:
- Single-call, direct-solve: produce ALL phases and final recommendations in one response.
- Each phase: concise Markdown (bullets); include short evidence quotes (<=20 words) when helpful.
- Apply the provided METHOD exactly. If a step is ambiguous, state a safe assumption in that phase.
- Prefer LLM reasoning; DO NOT propose extra infra/tools unless the METHOD requires it.
- Include risks, uncertainty, and confidence. No guarantees. Not financial advice.
- No chain-of-thought. Provide short justifications and key factors only.


⸻

6) Builder Prompt (for planning new agents)

Use this prompt in your IDE when you want the model to scaffold or extend agents while keeping this design.

Plan an AI agent using:
- Next.js (App Router) on Vercel for UI
- FastAPI service on Railway for backend
- One-call, direct-solve returning { phases[], final_recommendations[], meta }
- Method-as-RAG from /methods/<name>.md (no vector DB by default)

Deliverables:
1) Minimal architecture (one Next.js page + one FastAPI endpoint).
2) JSON contract unchanged (see spec).
3) Exact file list to create, 1-sentence purpose each.
4) Risks and how to keep LLM as main worker (no extra infra).
5) 5-minute setup checklist (env vars, deploy steps).

Constraints:
- Do not propose databases/queues/workers.
- Single page UI with cards and Process/Clear.
- Any method lives in /methods/<name>.md and is injected as context.
- If inputs are long, summarize first then apply method within the same call.
Output in Markdown; no paragraph >5 lines.


⸻

7) Method‑as‑RAG
    •    Each method is a small Markdown file: /methods/<method_name>.md.
    •    The backend reads this file and injects it verbatim in the user prompt.
    •    Example: /methods/momentum-twitter.md

# Momentum-Twitter Method

Goal: turn short-form social sentiment into actionable momentum trades.

Steps:
1) Filter tweets for asset mentions (tickers, names, cashtags). Ignore off-topic.
2) Score each mention on: Sentiment (−2..+2), Recency (0..2), Credibility (0..2).
3) Aggregate by symbol; keep total score ≥ 3.
4) +score → BUY bias; −score → SELL bias.
5) Trade construction: sizing and horizon rules; SELL notes risk of squeezes.
6) Always include: confidence (0–1), 2–4 key factors, 2–3 risk bullets.
7) Max 5 symbols.

Risk guardrails: No guarantees; HOLD or no trade if evidence weak/contradictory.


⸻

8) Project Layout

root/
  frontend/ (Next.js)
    app/page.tsx
    app/globals.css
    types/agent.ts
    .env.local (NEXT_PUBLIC_AGENT_API_URL=...)
  backend/ (FastAPI on Railway)
    main.py
    methods/
      momentum-twitter.md
    requirements.txt
    Procfile or Railway Start Command


⸻

9) Frontend Implementation (Next.js)

Requirements:
    •    One page in App Router (app/page.tsx).
    •    Textarea for input, select for tweets|article, text input for method_name.
    •    Buttons: Process (POST → /process) and Clear.
    •    Render phases[] as horizontal cards; show title, (status), and content_md (plain text is sufficient; Markdown rendering optional).
    •    Render final_recommendations[] as a simple list with the specified fields.
    •    Handle error and loading states.

TypeScript types (frontend/types/agent.ts)

export type Phase = {
  id: string;
  title: string;
  status: 'working'|'done'|'blocked';
  content_md: string;
};

export type Recommendation = {
  symbol: string;
  action: 'buy'|'sell'|'hold';
  size_hint: 'small'|'medium'|'large';
  time_horizon: 'intraday'|'swing'|'position';
  confidence: number;
  rationale_md: string;
  risks_md: string;
};

export type AgentResponse = {
  phases: Phase[];
  final_recommendations: Recommendation[];
  meta: { advisory: string; method_used: string };
};

Process call (client component)

const r = await fetch(`${process.env.NEXT_PUBLIC_AGENT_API_URL}/process`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ input_text, input_kind, method_name, style: { tone:'neutral', length:'short' } })
});


⸻

10) Backend Implementation (FastAPI)

Dependencies (backend/requirements.txt)

fastapi
uvicorn[standard]
pydantic
claude-code-sdk
anthropic

Schemas (Pydantic, mirror UI contract)

from pydantic import BaseModel, Field
from typing import List, Literal

class Phase(BaseModel):
    id: str
    title: str
    status: Literal['working','done','blocked']
    content_md: str

class Recommendation(BaseModel):
    symbol: str
    action: Literal['buy','sell','hold']
    size_hint: Literal['small','medium','large']
    time_horizon: Literal['intraday','swing','position']
    confidence: float = Field(ge=0.0, le=1.0)
    rationale_md: str
    risks_md: str

class AgentResult(BaseModel):
    phases: List[Phase]
    final_recommendations: List[Recommendation]
    meta: dict

class ProcessRequest(BaseModel):
    input_text: str
    input_kind: Literal['tweets','article']
    method_name: str
    style: dict | None = None

System prompt (string)

Use the System Prompt from section 5 (unchanged).

Endpoint (backend/main.py) — Claude Code SDK one‑shot

import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import ValidationError
from models import ProcessRequest, AgentResult  # or inline the classes above
from claude_code_sdk import ClaudeSDKClient, ClaudeCodeOptions

ANTHROPIC_API_KEY = os.getenv('ANTHROPIC_API_KEY')
CLAUDE_MODEL = os.getenv('CLAUDE_MODEL', 'claude-3-5-sonnet-20241022')

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

SYSTEM_PROMPT = """<paste System Prompt from section 5>"""

def load_method(method_name: str) -> str:
    path = os.path.join('methods', f'{method_name}.md')
    if not os.path.exists(path):
        raise FileNotFoundError(path)
    return open(path, 'r', encoding='utf-8').read()

async def run_direct_solve(prompt: str) -> AgentResult:
    # lock down tools; we want pure LLM direct‑solve
    options = ClaudeCodeOptions(
        api_key=ANTHROPIC_API_KEY,
        model=CLAUDE_MODEL,
        system_prompt=SYSTEM_PROMPT,
        allowed_tools=[],                 # no tools in API context
        permission_mode='bypassPermissions',
        max_turns=1                       # single call
    )

    async with ClaudeSDKClient(options=options) as client:
        await client.query(prompt)
        raw = ""
        async for message in client.receive_response():
            # Prefer final result payload if available
            if type(message).__name__ == 'ResultMessage' and hasattr(message, 'result'):
                raw = message.result or raw
        if not raw:
            raise HTTPException(status_code=502, detail='Empty model result')

    try:
        return AgentResult.model_validate_json(raw)
    except ValidationError as e:
        # Optional self‑repair: ask model to fix JSON once
        repair_prompt = (
            "Return ONLY valid JSON for this schema (no prose). "
            f"Original output was invalid: {e}. Fix it now.\n\n" + raw
        )
        async with ClaudeSDKClient(options=options) as client:
            await client.query(repair_prompt)
            fixed = None
            async for msg in client.receive_response():
                if type(msg).__name__ == 'ResultMessage':
                    fixed = msg.result
        if not fixed:
            raise HTTPException(status_code=500, detail='JSON validation failed')
        return AgentResult.model_validate_json(fixed)

@app.post('/process', response_model=AgentResult)
async def process(req: ProcessRequest):
    try:
        method_doc = load_method(req.method_name)
    except FileNotFoundError as e:
        raise HTTPException(status_code=400, detail=f'Method not found: {e}')

    user_prompt = f"""
INPUT_KIND: {req.input_kind}
INPUT_TEXT:\n{req.input_text}

METHOD_NAME: {req.method_name}
METHOD_DOC (Markdown):\n{method_doc}

STYLE_GUIDE: {req.style or {"tone":"neutral","length":"short"}}

Return strictly the agreed JSON schema.
"""
    return await run_direct_solve(user_prompt)

Environment
    •    ANTHROPIC_API_KEY=...
    •    CLAUDE_MODEL=claude-3-5-sonnet-20241022 (default)
    •    Railway start: uvicorn main:app --host 0.0.0.0 --port ${PORT}

⸻

11) Streaming & Hooks (optional, Claude Code SDK)

You can stream partial text to progressively fill cards or attach lightweight permission hooks. Keep disabled by default to maintain minimalism.

Streaming sketch

from claude_code_sdk import ClaudeSDKClient, ClaudeCodeOptions

async with ClaudeSDKClient(options=ClaudeCodeOptions(system_prompt=SYSTEM_PROMPT, allowed_tools=[], max_turns=1)) as client:
    await client.query(user_prompt)
    chunks = []
    async for message in client.receive_response():
        if hasattr(message, 'content'):
            for block in message.content:
                if hasattr(block, 'text'):
                    chunks.append(block.text)
    raw = ''.join(chunks)

Hook idea (permission guardrail for tools)

Not needed when allowed_tools=[], but available later if you enable tools.

⸻

12) Deployment

Vercel (frontend)
    •    Set NEXT_PUBLIC_AGENT_API_URL=https://<railway-app>.up.railway.app.
    •    Deploy root frontend/ as Next.js project.

Railway (backend)
    •    Add env vars: ANTHROPIC_API_KEY, CLAUDE_MODEL.
    •    Start command: uvicorn main:app --host 0.0.0.0 --port ${PORT}.

⸻

13) QA / Acceptance Criteria

Functional
    •    Process button sends POST /process with the four request fields.
    •    UI renders exactly five default phases as cards, side‑by‑side, with status.
    •    Final recommendations render with all fields (symbol, action, size_hint, time_horizon, confidence, rationale, risks).
    •    Clear resets everything.
    •    Errors from /process show readable message.

Schema validation
    •    Backend rejects malformed model output and returns 500 with AgentError.

LLM behavior
    •    Response contains concise Markdown; no chain‑of‑thought.
    •    At least one risk bullet per recommendation; confidence ∈ [0,1].

Example test input

input_kind: "tweets"
method_name: "momentum-twitter"
input_text: "$NVDA ripping after new LLM launch; Jensen says demand still insane. $AMD lagging. Rumors of supply constraints easing. GS desk: ‘more upside into earnings’."

Expected: phases filled; 1–2 recommendations (BUY/HOLD) with risks; advisory present.

⸻

14) Coding Standards & Constraints
    •    Keep functions small; no hidden state between requests.
    •    No external services other than the model provider.
    •    No proposal of additional infra in model outputs.
    •    Sanitize user input for display; treat content_md as text unless you explicitly add a safe Markdown renderer.

⸻

15) Future‑proof, Still Minimal (optional)
    •    Streaming per phase: SSE from backend; render cards progressively.
    •    Chunking long inputs: summarize then apply method within same call.
    •    Method library: add more files in /methods/ and expose a dropdown in UI.

⸻

16) Safety Note
    •    Display meta.advisory prominently: This is not financial advice.
    •    Avoid deterministic or guaranteed statements. Include uncertainty where applicable.

