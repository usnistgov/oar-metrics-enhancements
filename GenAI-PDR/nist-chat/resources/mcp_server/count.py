from fastmcp import FastMCP

mcp = FastMCP(name="LetterCount")


@mcp.tool
def count_letter(word: str, letter: str) -> str:
    """
    Counts the number of times a letter appears in a word.

    Args:
        word (str): The word to search in.
        letter (str): The letter to count.

    Returns:
        str: The number of times the letter appears in the word.

    Raises:
        ValueError: If the letter is not a single character.
    """
    if len(letter) != 1:
        raise ValueError("Letter must be a single character")

    return f"The letter '{letter}' appears {word.lower().count(letter.lower())} time(s) in the word '{word}'."


if __name__ == "__main__":
    mcp.run()
