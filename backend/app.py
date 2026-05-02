from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from langchain_core.messages import HumanMessage

from agent_tst import graph

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Request(BaseModel):
    message: str
    mode: str = "deep"


@app.get("/health")
async def health():
    return {"status": "ok"}

@app.post("/run")
async def run_agent(req: Request):
    config = {"configurable": {"thread_id": "demo"}}

    result = graph.invoke(
        {"messages": [HumanMessage(content=req.message)]},
        config=config
    )

    messages = result["messages"]

    return {
        "steps": [
            {
                "role": m.type,   # "ai" or "human"
                "content": m.content
            }
            for m in messages
        ]
    }
