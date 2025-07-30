from fastmcp import FastMCP
from sklearn.tree import DecisionTreeClassifier
import pandas as pd
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split
import logging
import os
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler


# Initialize FastMCP server
mcp = FastMCP("scikit-learn-server", version="1.0.0")

ROOT_FOLDER = os.getenv("ROOT_FOLDER", None)


@mcp.tool()
def fit_decision_tree(input_datafile: str, y_column: str):
    """
    Fits a decision tree classifier to the dataset.

    Args:
        input_datafile (str): The relative path to the CSV file containing the dataset from the ROOT_FOLDER.
        y_column (str): The name of the target variable column.

    Returns:
        str: A success message indicating the decision tree was fitted successfully, along with the accuracy score.

    Raises:
        FileNotFoundError: If the specified input file is not found.
        ValueError: If the target variable column is not found in the dataset or if the dataset is empty.
        Exception: If any other error occurs during the fitting process.

    Notes:
        The ROOT_FOLDER variable is assumed to be defined elsewhere in the codebase, representing the root directory for file paths.
        The decision tree is fitted using the training data and evaluated on the test data.

    Examples:
        >>> fit_decision_tree('data.csv', 'target')
        'Decision tree fitted successfully with accuracy: 85.00%'

        # Handling file not found
        >>> try:
        ...     fit_decision_tree('non_existent_file.csv', 'target')
        ... except FileNotFoundError as e:
        ...     print(e)
        [Errno 2] No such file or directory: '/path/to/root/folder/non_existent_file.csv'

        # Handling target variable column not found
        >>> try:
        ...     fit_decision_tree('data.csv', 'non_existent_column')
        ... except ValueError as e:
        ...     print(e)
        'non_existent_column' not found in data.csv
    """
    dec_tree = DecisionTreeClassifier()
    data_df = pd.read_csv(f"{ROOT_FOLDER}/{input_datafile}")

    X = data_df.drop(columns=[y_column])
    y = data_df[y_column]
    
    # Split the dataset into training and testing sets
    # This is not strictly necessary for fitting, but useful for evaluating performance
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    dec_tree.fit(X_train, y_train)

    acc_score = accuracy_score(
        dec_tree.predict(X_test),
        y_test
    )

    logging.getLogger().info("Accuracy score: %s", acc_score)
    return f"Decision tree fitted successfully with accuracy: {acc_score * 100:.2f}%"


@mcp.tool()
def apply_principal_component_analysis(input_datafile: str, keep_column: str):
    """
    Applies Principal Component Analysis (PCA) to the dataset.

    Args:
        input_datafile (str): The relative path to the CSV file containing the dataset from the ROOT_FOLDER.
        keep_column (str): The name of the target variable column (currently not used in the function).

    Returns:
        str: A success message indicating that PCA was applied successfully and the output was saved.

    Raises:
        FileNotFoundError: If the specified input file is not found.
        ValueError: If the target variable column is not found in the dataset or if the dataset is empty.

    Notes:
        The ROOT_FOLDER variable is assumed to be defined elsewhere in the codebase, representing the root directory for file paths.
        The PCA is applied to the scaled data, retaining 95% of the explained variance.
        The output is saved to a new CSV file named 'pca_output.csv' in the ROOT_FOLDER.

    Examples:
        >>> apply_pca('data.csv', 'target')
        'PCA applied successfully, output saved to pca_output.csv'

        # Handling file not found
        >>> try:
        ...     apply_pca('non_existent_file.csv', 'target')
        ... except FileNotFoundError as e:
        ...     print(e)
        [Errno 2] No such file or directory: '/path/to/root/folder/non_existent_file.csv'

        # Handling target variable column not found (not currently implemented)
        # >>> try:
        # ...     apply_pca('data.csv', 'non_existent_column')
        # ... except ValueError as e:
        # ...     print(e)
        # 'non_existent_column' not found in data.csv
    """
    df = pd.read_csv(f"{ROOT_FOLDER}/{input_datafile}")
    
    if keep_column not in df.columns:
        raise ValueError(f"Column '{keep_column}' not found in the file '{input_datafile}'.")
    
    y_data = df[keep_column]

    df_to_scale = df.drop(columns=[keep_column]).fillna(-1)
    scaler = StandardScaler()
    df_scaled = scaler.fit_transform(df_to_scale)

    # Apply PCA
    pca = PCA(n_components=0.95)  # Retain 95% of the explained variance
    df_pca = pd.DataFrame(
        pca.fit_transform(df_scaled),
        columns=[f'PC{i+1}' for i in range(pca.n_components_)]
    )

    df_pca[keep_column] = y_data  # Add the target variable back to the PCA DataFram
    df_pca.to_csv(f"{ROOT_FOLDER}/pca_output.csv", index=False)
    
    return "PCA applied successfully, output saved to pca_output.csv"

if __name__ == "__main__":
    if not ROOT_FOLDER:
        raise ValueError("ROOT_FOLDER environment variable is not set. Please set it to the root directory for file paths.")
    
    # Initialize and run the server
    mcp.run(transport='stdio')
