# config.py

"""
This file contains the configuration for the chatbot, including API endpoints,
model names, and prompt templates.
"""

# --- API and Model Configuration ---
RCHAT_API_URL = "https://rchat.nist.gov/api"
LLM_MODEL = "Llama-4-Maverick-17B-128E-Instruct-FP8"

# Modify this with additional local tools, given name as key and path as value
FASTMCP_SERVER_SCRIPT_PATHS = {
                                "hello-nist": "./resources/mcp_server/hello-nist.py",
                                "count": "./resources/mcp_server/count.py",
                                "access-info": "./resources/mcp_server/access-info.py"
                               }

# If you have MCP servers running based on URLS, update to specify the URLs here, given name of tool as key, and URL as value
FASTMCP_SERVER_URLS = {}

# See: https://gofastmcp.com/clients/client#multi-server-example for details on client configurations

# --- Prompt Template ---
# This template instructs the LLM on how to select and format tools.
DEFAULT_TOOLS_FUNCTION_CALLING_PROMPT_TEMPLATE = """Available Tools: {{TOOLS}}

Your task is to choose and return the correct tool(s) from the list of available tools based on the query. Follow these guidelines:

- Return only the JSON object, without any additional text or explanation.

- If no tools match the query, return an empty array:
  {
    "tool_calls": []
  }

- If one or more tools match the query, construct a JSON response containing a "tool_calls" array with objects that include:
  - "name": The tool's name.
  - "parameters": A dictionary of required parameters and their corresponding values.

The format for the JSON response is strictly:
{
  "tool_calls": [
    {"name": "toolName1", "parameters": {"key1": "value1"}},
    {"name": "toolName2", "parameters": {"key2": "value2"}}
  ]
}"""