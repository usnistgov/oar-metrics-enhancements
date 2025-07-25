# About
This client demonstrates the workflow for a chatbot that implements tool calling. The workflow is as follows:
1. Asks the LLM to select a tool given the user's query.
2. Parses the decision from the LLM and either indicates no tools were called or calls the tool.
3. Gathers the results from tool(s).
4. Builds a final prompt that includes the summary of the tool results and indicates to the LLM to answer the original query.
5. The response is then sent back to the user.

This workflow is implemented in the `process_turn` function in `chatbot.py`.


# Install

```
conda create --name mcp-test python=3.11
conda activate mcp-test
pip install uv
uv pip install fastmcp
uv pip install openai
```

# Usage
1. Download or clone the nist-chat repository.
2. Navigate to the nist-chat directory: `cd nist-chat`
3. Update api_key or set environment variable "RCHAT_API_KEY"
    * Save a `.env` file to the `nist-chat` directory and specify `RCHAT_API_KEY=your_api_key_here`
    * `export RCHAT_API_KEY=your_api_key_here` (Linux/Mac OS)
    * `set RCHAT_API_KEY=your_api_key_here` (Windows 11 Command Prompt or PowerShell)
4. Run `python resources/mcp_client/main.py`.

Note: If this fails, then you may need to update the path to the full path to the MCP server codes in `config.py`, variable `FASTMCP_SERVER_SCRIPT_PATHS`.

After running, you should see the following:
```
Starting chatbot...
✅ FastMCP client connected and server is running.
✅ Chatbot is ready. Type 'q' to quit. Type in your message next to 'You:'
------------------------------
You: 
```

In the terminal, you can now type text after "You:" to interact with the LLM.

Example output: 
```
Starting chatbot...
✅ FastMCP client connected and server is running.
✅ Chatbot is ready. Type 'q' to quit. Type in your message next to 'You:'
------------------------------
You: Hi, I'm Tim. How are you today?

Step 1: Asking LLM to select a tool (or respond directly)...
LLM tool decision:
{
  "tool_calls": [
    {"name": "greet", "parameters": {"name": "Tim"}}
  ]
}

Step 2: Parsing decision...
Executing tool: 'greet' with params: {'name': 'Tim'}
-> Result: {'result': 'Hello Tim from the National Institute of Standards and Technology!!'}

Step 3: Sending tool results back to LLM for final answer...

Bot: Hello Tim from the National Institute of Standards and Technology!! I'm doing well, thanks for asking! How about you, how's your day going?
```

# Customization

You can add new MCP scripts or URLs to `config.py`. 

For scripts add to: 
```
FASTMCP_SERVER_SCRIPT_PATHS = {
                                "hello-nist": "./resources/mcp_server/hello-nist.py",
                                "count": "./resources/mcp_server/count.py"
                               }
```

for URLs:
```
FASTMCP_SERVER_URLS = {}
```

For more information about FastMCP: https://gofastmcp.com/


Feel free to modify your local instance of the chatbot to explore the logic and workflow. The LLM will respond to these changes and can be interesting to explore how different templates can alter the behavior of the LLM when it comes to tool calling.