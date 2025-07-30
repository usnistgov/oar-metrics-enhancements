from fastmcp import FastMCP
from os import listdir
import os
import pandas as pd


# Initialize FastMCP server
mcp = FastMCP("csv-file-server", version="1.0.0")

ROOT_FOLDER = os.getenv("ROOT_FOLDER", None)


@mcp.tool()
def list_directory(directory_path: str = ""):
    """
    Lists the contents of a directory.

    Args:
        directory_path (str): The relative path to the directory from the ROOT_FOLDER. Defaults to an empty string, which means the ROOT_FOLDER itself.

    Returns:
        list: A list of files and subdirectories in the specified directory.

    Raises:
        FileNotFoundError: If the specified directory is not found.
        NotADirectoryError: If the specified path is not a directory.
        PermissionError: If the program lacks permission to access the directory.

    Notes:
        The ROOT_FOLDER variable is assumed to be defined elsewhere in the codebase, representing the root directory for file paths.

    Examples:
        >>> list_directory('subdir')
        ['file1.txt', 'file2.txt', 'subdir2']

        # Handling directory not found
        >>> try:
        ...     list_directory('non_existent_dir')
        ... except FileNotFoundError as e:
        ...     print(e)
        [Errno 2] No such file or directory: '/path/to/root/folder/non_existent_dir'

        # Handling not a directory
        >>> try:
        ...     list_directory('example.txt')
        ... except NotADirectoryError as e:
        ...     print(e)
        [Errno 20] Not a directory: '/path/to/root/folder/example.txt'

        # Handling permission error
        >>> try:
        ...     list_directory('restricted_dir')
        ... except PermissionError as e:
        ...     print(e)
        [Errno 13] Permission denied: '/path/to/root/folder/restricted_dir'
    """
    return listdir(f"{ROOT_FOLDER}/{directory_path}")

@mcp.tool()
def read_file(fpath: str = ""):
    """
    Reads the content of a file.

    Args:
        fpath (str): The relative path to the file from the ROOT_FOLDER. Defaults to an empty string.

    Returns:
        str: The content of the file as a string.

    Raises:
        FileNotFoundError: If the specified file is not found.
        PermissionError: If the program lacks permission to read the file.
        OSError: If an I/O error occurs while reading the file.

    Notes:
        The ROOT_FOLDER variable is assumed to be defined elsewhere in the codebase, representing the root directory for file paths.

    Examples:
        >>> read_file('example.txt')
        'This is the content of example.txt'

        # Handling file not found
        >>> try:
        ...     read_file('non_existent_file.txt')
        ... except FileNotFoundError as e:
        ...     print(e)
        [Errno 2] No such file or directory: '/path/to/root/folder/non_existent_file.txt'

        # Handling permission error
        >>> try:
        ...     read_file('restricted_file.txt')
        ... except PermissionError as e:
        ...     print(e)
        [Errno 13] Permission denied: '/path/to/root/folder/restricted_file.txt'
    """
    with open(f"{ROOT_FOLDER}/{fpath}", 'r') as fp:
        content = fp.read()

    return content

@mcp.tool()
def retrieve_information(fpath: str) -> str:
    """
    Retrieves key information from a CSV file.

    Parameters:
    fpath (str): Path to the CSV file relative to ROOT_FOLDER.

    Returns:
    str: Formatted string containing column names, data shape, and the first 10 rows.
    """
    df = pd.read_csv(f"{ROOT_FOLDER}/{fpath}")

    df_head = df.head(10).to_csv(index=False)
    df_columns = df.columns.tolist()

    return f"Columns: {df_columns}, Shape: {str(df.shape)}, Head:\n{df_head}"


@mcp.tool()
def drop_columns(fpath: str, columns: str) -> str:
    """
    Drops specified columns from a CSV file and saves the modified data to a new CSV file.

    Args:
        fpath (str): The relative path to the CSV file from the ROOT_FOLDER.
        columns (str): A list of column names to be dropped from the CSV file, separated by a comma.

    Returns:
        str: A success message indicating the columns dropped and the original file name.

    Raises:
        ValueError: If any of the specified columns are not found in the CSV file.
        FileNotFoundError: If the specified file is not found.

    Notes:
        The ROOT_FOLDER variable is assumed to be defined elsewhere in the codebase, representing the root directory for file paths.
        The modified CSV file is saved with the prefix 'mod_' added to the original file name.

    Examples:
        >>> drop_column('data.csv', 'column1,column2')
        'Columns ["column1", "column2"] dropped from data.csv.'

        >>> drop_column('users.csv', 'age,email')
        'Columns ["age", "email"] dropped from users.csv.'

        # Handling non-existent column
        >>> try:
        ...     drop_column('data.csv', 'non_existent_column')
        ... except ValueError as e:
        ...     print(e)
        ['non_existent_column'] not found in data.csv

        # Handling file not found
        >>> try:
        ...     drop_column('non_existent_file.csv', 'column1')
        ... except FileNotFoundError as e:
        ...     print(e)
        [Errno 2] No such file or directory: '/path/to/root/folder/non_existent_file.csv'
    """
    df = pd.read_csv(f"{ROOT_FOLDER}/{fpath}")

    df.drop(columns=columns.split(","), inplace=True)
    
    df.to_csv(f"{ROOT_FOLDER}/mod_{fpath}", index=False)

    return f"Columns {columns} dropped from {fpath}."


if __name__ == "__main__":
    if not ROOT_FOLDER:
        raise ValueError("ROOT_FOLDER environment variable is not set. Please set it to the root directory for file paths.")

    # Initialize and run the server
    mcp.run(transport='stdio')
