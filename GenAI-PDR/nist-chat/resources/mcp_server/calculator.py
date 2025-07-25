import numpy as np
from fastmcp import FastMCP
from typing import Optional, List
import statistics
from sympy import symbols, sympify, diff, integrate

# Create MCP Server
app = FastMCP("Calculator")

# Define available mathematical operations
AVAILABLE_MATH_OPERATIONS = {
    "add": lambda x, y: x + y,
    "subtract": lambda x, y: x - y,
    "multiply": lambda x, y: x * y,
    "divide": lambda x, y: x / y if y != 0 else float("inf"),
    "power": lambda x, y: x**y,
}

# Define available statistical operations
AVAILABLE_STATISTICAL_OPERATIONS = {
    "mean": statistics.mean,
    "median": statistics.median,
    "std_dev": lambda numbers: statistics.stdev(numbers) if len(numbers) > 1 else None,
}


@app.tool()
def calculate(operation: str, num1: float, num2: float) -> Optional[float]:
    """
    Performs a basic mathematical operation on two numbers.

    Available operations:
    - add: Adds two numbers.
    - subtract: Subtracts the second number from the first.
    - multiply: Multiplies two numbers.
    - divide: Divides the first number by the second.
    - power: Raises the first number to the power of the second.

    Args:
        operation: The mathematical operation to perform.
        num1: The first number.
        num2: The second number.

    Returns:
        The result of the operation if successful, None otherwise.

    Examples:
    >>> calculate("add", 2, 3)
    5.0
    >>> calculate("subtract", 5, 2)
    3.0
    >>> calculate("multiply", 4, 5)
    20.0
    >>> calculate("divide", 10, 2)
    5.0
    >>> calculate("power", 2, 3)
    8.0
    >>> calculate("invalid", 2, 3)
    None
    """
    try:
        if operation in AVAILABLE_MATH_OPERATIONS:
            return AVAILABLE_MATH_OPERATIONS[operation](num1, num2)
        else:
            return None
    except Exception:
        return None


@app.tool()
def statistical_operations(operation: str, numbers: List[float]) -> Optional[float]:
    """
    Performs statistical operations on a list of numbers.

    Available operations:
    - mean: Calculates the mean of the numbers.
    - median: Calculates the median of the numbers.
    - std_dev: Calculates the standard deviation of the numbers.

    Args:
        operation: The statistical operation to perform.
        numbers: A list of numbers.

    Returns:
        The result of the operation if successful, None otherwise.

    Examples:
    >>> statistical_operations("mean", [1, 2, 3, 4, 5])
    3.0
    >>> statistical_operations("median", [1, 3, 5, 7, 9])
    5.0
    >>> statistical_operations("std_dev", [1, 2, 3, 4, 5])
    1.5811388300841898
    """
    try:
        if operation in AVAILABLE_STATISTICAL_OPERATIONS:
            return AVAILABLE_STATISTICAL_OPERATIONS[operation](numbers)
        else:
            return None
    except Exception:
        return None
    
@app.tool()
def differentiate(expression: str, variable: str = "x") -> dict:
    """
    Computes the derivative of a mathematical expression with respect to a variable.

    Supports polynomials, trigonometric functions, exponential functions,
    logarithms, and other functions supported by SymPy.

    Args:
        expression: The mathematical expression to differentiate as a string.
                   Examples: "x**2", "sin(x)", "exp(x)", "log(x)"
        variable: The variable with respect to which to differentiate. Default is "x".
                 Optionally, other variables can be specified.

    Returns:
        On success: {"result": <derivative as string>}
        On error: {"error": <error message>}

    Examples:
        >>> differentiate("x**2")
        {'result': '2*x'}
        >>> differentiate("sin(x)")
        {'result': 'cos(x)'}
        >>> differentiate("x*y", "y")
        {'result': 'x'}
        >>> differentiate("exp(x)")
        {'result': 'exp(x)'}

    Notes:
        - Use mathematical notation with explicit operators (* for multiplication)
        - Powers are represented with ** (e.g., x**2, not x^2)
        - For trigonometric functions, use sin(x), cos(x), etc.
        - Only support for one variable at a time (implicit differentiation not supported)
    """
    try:
        var = symbols(variable)
        expr = sympify(expression)
        result = diff(expr, var)
        return {"result": str(result)}
    except Exception as e:
        return {"error": str(e)}


@app.tool()
def integrate(expression: str, variable: str = "x") -> dict:
    """
    Computes the indefinite integral of a mathematical expression with respect to a variable.

    Supports polynomials, trigonometric functions, exponential functions,
    logarithms, and other functions supported by SymPy.

    Args:
        expression: The mathematical expression to integrate as a string.
                   Examples: "x**2", "sin(x)", "exp(x)", "1/x"
        variable: The variable with respect to which to integrate. Default is "x".
                 Optionally, other variables can be specified.

    Returns:
        On success: {"result": <integral as string>}
        On error: {"error": <error message>}

    Examples:
        >>> integrate("x**2")
        {'result': 'x**3/3'}
        >>> integrate("sin(x)")
        {'result': '-cos(x)'}
        >>> integrate("exp(x)")
        {'result': 'exp(x)'}
        >>> integrate("1/x")
        {'result': 'log(x)'}
        >>> integrate("x*y", "y")
        {'result': 'x*y**2/2'}

    Notes:
        - The result is the indefinite integral without the constant of integration
        - Complex expressions may be returned in simplified form
    """
    try:
        var = symbols(variable)
        expr = sympify(expression)
        result = integrate(expr, var)  # Use sympy_integrate instead of integrate
        return {"result": str(result)}
    except Exception as e:
        return {"error": str(e)}


if __name__ == "__main__":
    app.run()
