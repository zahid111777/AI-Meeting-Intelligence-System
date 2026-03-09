"""
LangGraph workflow for AI Meeting Intelligence System.
Processes a meeting transcript and generates:
  - Summary
  - Action Items
  - Decisions
  - Follow-up Tasks
"""

import asyncio
from typing import TypedDict, List

from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from langgraph.graph import StateGraph, END, START


  
# State
  

class MeetingState(TypedDict):
    transcript: str
    summary: str
    action_items: List[str]
    decisions: List[str]
    follow_up_tasks: List[str]


  
# LLM helpers
  

def get_llm() -> ChatOpenAI:
    return ChatOpenAI(model="gpt-4o-mini", temperature=0.2)


async def call_llm(system_prompt: str, user_content: str) -> str:
    llm = get_llm()
    messages = [
        SystemMessage(content=system_prompt),
        HumanMessage(content=user_content),
    ]
    response = await llm.ainvoke(messages)
    return response.content.strip()


  
# Graph Nodes
  

async def generate_summary(state: MeetingState) -> dict:
    """Summarize the meeting transcript."""
    system = (
        "You are an expert meeting analyst. "
        "Produce a clear, concise paragraph summary of the meeting. "
        "Highlight the main topics discussed and overall outcome."
    )
    user = f"Meeting Transcript:\n\n{state['transcript']}"
    summary = await call_llm(system, user)
    return {"summary": summary}


async def extract_action_items(state: MeetingState) -> dict:
    """Extract action items from the meeting transcript."""
    system = (
        "You are an expert meeting analyst. "
        "Extract all action items from the meeting transcript. "
        "Return ONLY a numbered list of action items. Each item should include "
        "the responsible person (if mentioned) and a clear description. "
        "Format: '1. [Owner] - Action description'. "
        "If no owner is mentioned write 'Team' as the owner."
    )
    user = f"Meeting Transcript:\n\n{state['transcript']}"
    raw = await call_llm(system, user)
    items = [line.strip() for line in raw.splitlines() if line.strip() and line.strip()[0].isdigit()]
    # Strip leading numbering for cleaner storage
    cleaned = []
    for item in items:
        parts = item.split(".", 1)
        cleaned.append(parts[1].strip() if len(parts) > 1 else item)
    return {"action_items": cleaned}


async def extract_decisions(state: MeetingState) -> dict:
    """Extract key decisions made during the meeting."""
    system = (
        "You are an expert meeting analyst. "
        "Extract all decisions that were made during the meeting. "
        "Return ONLY a numbered list of decisions. "
        "Each decision should be a clear, standalone sentence. "
        "Format: '1. Decision description'."
    )
    user = f"Meeting Transcript:\n\n{state['transcript']}"
    raw = await call_llm(system, user)
    items = [line.strip() for line in raw.splitlines() if line.strip() and line.strip()[0].isdigit()]
    cleaned = []
    for item in items:
        parts = item.split(".", 1)
        cleaned.append(parts[1].strip() if len(parts) > 1 else item)
    return {"decisions": cleaned}


async def generate_follow_up_tasks(state: MeetingState) -> dict:
    """Generate follow-up tasks based on the meeting transcript."""
    system = (
        "You are an expert meeting analyst. "
        "Based on the meeting transcript, generate a list of follow-up tasks "
        "that should be completed before the next meeting. "
        "These are tasks that are implied but may not have been explicitly assigned. "
        "Return ONLY a numbered list of follow-up tasks. "
        "Format: '1. Follow-up task description'."
    )
    user = f"Meeting Transcript:\n\n{state['transcript']}"
    raw = await call_llm(system, user)
    items = [line.strip() for line in raw.splitlines() if line.strip() and line.strip()[0].isdigit()]
    cleaned = []
    for item in items:
        parts = item.split(".", 1)
        cleaned.append(parts[1].strip() if len(parts) > 1 else item)
    return {"follow_up_tasks": cleaned}


async def parallel_analysis(state: MeetingState) -> dict:
    """Run all four analysis tasks in parallel."""
    results = await asyncio.gather(
        generate_summary(state),
        extract_action_items(state),
        extract_decisions(state),
        generate_follow_up_tasks(state),
    )
    merged: dict = {}
    for r in results:
        merged.update(r)
    return merged


  
# Build Graph
  

def build_meeting_graph():
    """Build and compile the LangGraph meeting analysis workflow."""
    graph = StateGraph(MeetingState)

    # Single node that fans out internally using asyncio.gather
    graph.add_node("analyze", parallel_analysis)

    graph.add_edge(START, "analyze")
    graph.add_edge("analyze", END)

    return graph.compile()


# Singleton compiled graph
meeting_graph = build_meeting_graph()
