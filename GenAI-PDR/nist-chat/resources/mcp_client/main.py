# main.py

"""
Main entry point for the non-native tool-calling chatbot.
Initializes clients and runs the main processing loop.
"""

import asyncio
from dotenv import load_dotenv
import openai
import os
from fastmcp import Client
from fastmcp.client.logging import LogMessage
from chatbot import process_turn
from llm_utils import create_system_prompt
from config import RCHAT_API_URL, FASTMCP_SERVER_SCRIPT_PATHS, FASTMCP_SERVER_URLS

async def log_handler(message: LogMessage):
    """A simple handler to print log messages from the server."""
    # print(f"Server log: {message.data}") # Uncomment for verbose server logs

async def main():
    """Initializes clients and starts the chatbot conversation loop."""
    print("Starting chatbot...")
    load_dotenv()


    mcp_servers = {}
    # Build the MCP server configuration from the script paths
    for script_name, script_path in FASTMCP_SERVER_SCRIPT_PATHS.items():
        if not os.path.exists(script_path):
            raise FileNotFoundError(f"Server script not found: {script_path}")
        mcp_servers[script_name] = { 
                                                      'command': 'python', 
                                                      'args': [script_path] 
                                                      }
    
    # Build the MCP server configuration from the URLs
    for server_name, server_url in FASTMCP_SERVER_URLS.items():
        if not server_url:
            raise ValueError(f"Server URL for {server_name} is empty.")
        mcp_servers[server_name] = {
            'url': server_url
        }

    # Create the FastMCP client configuration
    config = { 'mcpServers': mcp_servers }

    fastmcp_client = Client(config,        
        log_handler=log_handler,
        timeout=30.0
    )

    llm_client = openai.OpenAI(
        base_url=RCHAT_API_URL,
        api_key=os.environ.get("RCHAT_API_KEY")
    )

    # The main application loop
    async with fastmcp_client:
        await fastmcp_client.ping()
        print("✅ FastMCP client connected and server is running.")

        # 1. Get tools and create the system prompt ONCE.
        available_tools = await fastmcp_client.list_tools()
        system_prompt = create_system_prompt(available_tools)
        
        # 2. Initialize conversation history
        messages = [{"role": "system", "content": system_prompt}]
        print("✅ Chatbot is ready. Type 'q' to quit. Type in your message next to 'You:'")
        print("-" * 30)

        # 3. Start the conversation loop
        while True:
            user_input = input("You: ")
            if user_input.lower() == 'q':
                print("Exiting chatbot. Goodbye!")
                break
            
            # Add user's message to history
            messages.append({"role": "user", "content": user_input})

            # Process the turn to get the bot's response and updated history
            final_response, updated_messages = await process_turn(fastmcp_client, llm_client, messages)

            print(f"\nBot: {final_response}\n")
            
            # Update the history for the next turn
            messages = updated_messages

if __name__ == "__main__":
    asyncio.run(main())