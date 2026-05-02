from langchain_google_vertexai import ChatVertexAI
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.messages import AIMessage, HumanMessage
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.checkpoint.memory import MemorySaver
from pathlib import Path
from typing import Annotated, List
from typing_extensions import TypedDict
from dotenv import load_dotenv
import os

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

credentials_file = BASE_DIR / "ai-agent-new-491715-1c1d22237d45.json"
if "GOOGLE_APPLICATION_CREDENTIALS" not in os.environ and credentials_file.exists():
    os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = str(credentials_file)

project_id = os.getenv("GOOGLE_CLOUD_PROJECT", "ai-agent-new-491715")
location = os.getenv("VERTEX_LOCATION", "global")
model_name = os.getenv("VERTEX_MODEL", "gemini-3.1-pro-preview")

generation_llm = ChatVertexAI(model=model_name, temperature=0.7, project=project_id, location=location)
reflection_llm = ChatVertexAI(model=model_name, temperature=0.0, project=project_id, location=location)

generation_prompt = ChatPromptTemplate.from_messages([
    ("system", 
     "You are a professional report writer specializing in comprehensive and informative reports."
     "Generate a detailed report based on the user's topic."
     ),
MessagesPlaceholder(variable_name="messages"),
])

generate_report = generation_prompt | generation_llm

reflection_prompt = ChatPromptTemplate.from_messages([
    ("system", "You are an expoert reviewer tasked with critiquing and providing detailed feedback on reports."
     "Analyze the report for content accuracy, structure, depth, and style."
     "Provide constructive feedback and suggestions for improvement."),
MessagesPlaceholder(variable_name="messages"),
])

reflect_on_report = reflection_prompt | reflection_llm


class State(TypedDict):
    messages: Annotated[List, add_messages]

builder = StateGraph(State)

def generation_node(state: State) -> State:
    return {
        "messages": [generate_report.invoke(state["messages"])]
    }

builder.add_node("generate", generation_node)

def reflection_node(state: State) -> State:
    cls_map = {"ai": HumanMessage, "human": AIMessage}
    translated = [state["messages"][0]] + [
        cls_map[msg.type](content=msg.content)
        for msg in state["messages"][1:]
    ]

    res = reflect_on_report.invoke(translated)

    return {
        "messages": [HumanMessage(content=res.content)]
    }

builder.add_node("reflect", reflection_node)


builder.add_edge(START, "generate")
def should_continue(state: State):
    last_message = state["messages"][-1]
    if len(state["messages"]) > 6:
        return END
    return "reflect"


builder.add_conditional_edges("generate", should_continue, {"reflect": "reflect", END: END})
builder.add_edge("reflect", "generate")

memory = MemorySaver()

graph = builder.compile(checkpointer=memory)

# png_data = graph.get_graph(xray=True).draw_mermaid_png()
# with open("agent_graph_copy.png", "wb") as f:
#     f.write(png_data)


config = {"configurable": {"thread_id": "1"}}
topic = "The Impact of Artificial Intelligence on Modern Healthcare"


async def run_agent():
    async for event in graph.astream(
        {
            "messages": [HumanMessage(content=topic)]
        },
        config,):
        if "generate" in event:
            print("=== Generatioed Report ===")
            print(event["generate"]["messages"][-1].content)
            print("\n")
        elif "reflect" in event:
            print("=== Reflection ===")
            print(event["reflect"]["messages"][-1].content)
            print("\n")

if __name__ == "__main__":
    import asyncio
    asyncio.run(run_agent())

