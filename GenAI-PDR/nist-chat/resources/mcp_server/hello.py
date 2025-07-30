import asyncio
from fastmcp import FastMCP, Client

mcp = FastMCP("Hello 👋")


@mcp.tool
def greet(name: str) -> str:
    """
    Returns a personalized greeting message.

    Args:
        name (str): The name of the person to greet.

    Returns:
        str: A greeting message.
    """
    return f"Hello, {name}!"


client = Client(mcp)


async def call_tool(name: str):
    async with client:
        result = await client.call_tool("greet", {"name": name})
        print(result)


asyncio.run(call_tool("Rchat"))
