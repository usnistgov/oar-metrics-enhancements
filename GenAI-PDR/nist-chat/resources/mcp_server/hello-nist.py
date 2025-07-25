from fastmcp import FastMCP

mcp = FastMCP("My MCP Server")

@mcp.tool
def greet(name: str) -> str:
    """
    Returns a greeting message from the National Institute of Standards and Technology to the given name.
    """
    return f"Hello {name} from the National Institute of Standards and Technology!!"

if __name__ == "__main__":
    mcp.run()
    # mcp.run(host="