import logging
import numpy as np
from fastmcp import FastMCP
from typing import Optional


logger = logging.getLogger(__name__)

# Create MCP Server
mcp = FastMCP("Random Integer Generator", version="1.0.0")

    
@mcp.tool()
def random_integer(lower_bound: int, upper_bound: int) -> Optional[dict]:
    """
    Generate a random integer between a lower and upper bound (inclusive).

    Args:
        lower_bound (int): The minimum number for the random integer (inclusive).
        upper_bound (int): The maximum number for the random integer (inclusive).

    Returns:
        dict: A dictionary with containing the random integer.

    Examples:
        >>> random_integer(1, 10)
        {"result": 5}  # Output may vary due to randomness
        >>> random_integer(-5, 5)
        {"result": 0}  # Output may vary due to randomness
        >>> random_integer(10, 10)
        {"result": 10}

    Notes:
        This function uses numpy's random.randint function to generate the random integer.
    """
    randint = np.random.randint(lower_bound, upper_bound + 1)

    logger.info("Generating random integer between %d and %d: %d", lower_bound, upper_bound, randint)
    return {"result": randint}


if __name__ == "__main__":
    # Initialize and run the server
    mcp.run(transport='stdio')