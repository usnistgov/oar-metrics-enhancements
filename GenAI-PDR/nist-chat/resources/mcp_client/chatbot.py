# chatbot.py

"""
This file contains the main chatbot logic, orchestrating the interaction
between the user, the LLM, and the tool execution client.
"""

import json
from fastmcp import Client
import openai
from llm_utils import get_llm_response
from config import LLM_MODEL

async def process_turn(fastmcp_client: Client, llm_client: openai.OpenAI, messages: list[dict]) -> tuple[str, list[dict]]:
    """
    Processes a single turn in a conversation, managing history and tool calls.

    Args:
        fastmcp_client: An initialized FastMCP client for tool execution.
        llm_client: An initialized OpenAI client for LLM interaction.
        messages: The conversation history up to this point.

    Returns:
        A tuple containing the final text response and the updated message history.
    """
    print("\nStep 1: Asking LLM to select a tool (or respond directly)...")
    llm_tool_decision = get_llm_response(llm_client, messages, LLM_MODEL)
    print(f"LLM tool decision:\n{llm_tool_decision}")

    try:
        # Attempt to parse the response as a tool call
        tool_call_data = json.loads(llm_tool_decision)
        tool_calls = tool_call_data.get("tool_calls", [])

        print("\nStep 2: Parsing decision...")
        
        if not tool_calls:
            # If no tools are called, then continue on
            print("LLM decided no tool was necessary.") 
            results_summary = "No tools were called"
            
           
        else:            
            # 2. Execute tools if they were selected
            messages.append({"role": "assistant", "content": llm_tool_decision})  # Add the tool call to history

            tool_execution_results = []
            for tool_call in tool_calls:
                tool_name = tool_call.get("name")
                tool_params = tool_call.get("parameters", {})
                if not tool_name:
                    continue

                print(f"Executing tool: '{tool_name}' with params: {tool_params}")
                result = await fastmcp_client.call_tool(tool_name, tool_params)
                tool_execution_results.append({
                    "tool_name": tool_name,
                    "result": result.structured_content
                })
                print(f"-> Result: {result.structured_content}")
            
            # 3. Create a summary of tool results to send back to the LLM
            results_summary = "\n".join(
                f"Result for tool '{res['tool_name']}': {json.dumps(res['result'])}"
                for res in tool_execution_results
            )
        final_prompt = f"The tools returned the following data:\n\n{results_summary}\n\nBased on this, please answer my original query in a natural, conversational way."
        messages.append({"role": "user", "content": final_prompt}) # Add results as a new "user" message

        # 4. Second LLM call to synthesize the final answer
        print("\nStep 3: Sending tool results back to LLM for final answer...")
        final_answer = get_llm_response(llm_client, messages, LLM_MODEL)
        messages.append({"role": "assistant", "content": final_answer}) # Add final answer to history
        return final_answer, messages

    except json.JSONDecodeError:
        # If the response was not JSON, it's a direct answer.
        print("Could not decode JSON; treating response as a direct answer.")
        messages.append({"role": "assistant", "content": llm_tool_decision})
        return llm_tool_decision, messages
    except Exception as e:
        error_message = f"Sorry, I encountered an error: {e}"
        messages.append({"role": "assistant", "content": error_message})
        return error_message, messages