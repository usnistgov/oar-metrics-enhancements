# llm_utils.py

"""
This file provides utility functions for interacting with the LLM and formatting
data for it, such as tool descriptions.
"""

import json
import openai
from fastmcp.tools import Tool
from config import DEFAULT_TOOLS_FUNCTION_CALLING_PROMPT_TEMPLATE

def format_tool_for_llm(tool: Tool) -> dict:
    """
    Formats a single Tool object into a JSON-serializable dictionary for the LLM.

    Args:
        tool: A Tool object from the fastmcp library.

    Returns:
        A dictionary describing the tool's name, description, and parameters.
    """
    try:
        # The tool's arguments are defined in a Pydantic model.
        # We can get the JSON schema for that model.
        schema = tool.model_json_schema()
        return {
            "name": tool.name,
            "description": tool.description,
            "parameters": schema
        }
    except Exception as e:
        print(f"Warning: Could not get schema for tool {tool.name}. Error: {e}")
        return {
            "name": tool.name,
            "description": tool.description,
            "parameters": {"properties": {}}
        }


def create_system_prompt(tools: list[Tool]) -> str:
    """
    Creates the system prompt by formatting the list of available tools
    and inserting it into the template.

    Args:
        tools: A list of available Tool objects.

    Returns:
        The complete system prompt as a string.
    """
    formatted_tools = [format_tool_for_llm(t) for t in tools]
    tools_str = json.dumps(formatted_tools, indent=2)
    return DEFAULT_TOOLS_FUNCTION_CALLING_PROMPT_TEMPLATE.replace("{{TOOLS}}", tools_str)


def get_llm_response(client: openai.OpenAI, messages: list[dict], model: str) -> str:
    """
    Calls the LLM with a given list of messages.

    Args:
        client: An initialized OpenAI client.
        messages: The list of messages forming the conversation history.
        model: The name of the model to use.

    Returns:
        The text content of the LLM's response.
    """
    try:
        response = client.chat.completions.create(
            model=model,
            messages=messages,
            stream=False,
        )
        return response.choices[0].message.content
    except Exception as e:
        print(f"An error occurred while calling the LLM: {e}")
        raise e