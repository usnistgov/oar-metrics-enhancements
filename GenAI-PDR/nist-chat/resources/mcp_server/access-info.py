import requests
import json
import nltk
from collections import Counter
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize, sent_tokenize
from fastmcp import FastMCP, Context

# --- NLTK Data Downloads ---
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')
    
# Add this block to handle the newer punkt_tab resource
try:
    nltk.data.find('tokenizers/punkt_tab')
except LookupError:
    nltk.download('punkt_tab')

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

# --- FastMCP Setup ---
mcp = FastMCP(name="AccessInfo")

# --- Application State Storage ---
app_state = {}
app_state['url'] = "https://data.nist.gov/rmm/records"

# Initialize data by fetching all records from NIST API
try:
    # Make an HTTP GET request to the stored URL
    response = requests.get(app_state['url'])
    # Raise an HTTPError for bad responses (4xx or 5xx status codes)
    response.raise_for_status()
    try:
        # Attempt to parse the response content as JSON
        app_state['data'] = response.json()
        # Check if the expected 'ResultData' key exists in the JSON
        if 'ResultData' not in app_state['data']:
            raise ValueError("No 'ResultData' found in the response.")
    except json.JSONDecodeError as e:
        # Handle cases where the response is not valid JSON
        raise ValueError(f"Failed to parse JSON response: {e}")
except requests.RequestException as e:
    # Handle any other request-related errors (e.g., network issues, timeouts)
    raise ValueError(f"Request failed: {e}")


@mcp.tool
def find_ediid_by_title(title: str) -> str:
    """
    Searches for records containing a specific title string in the fetched NIST data.
    If matching titles are found, stores the EDIID of the first match in 'app_state['last_found_ediid']'
    and returns all matching EDIIDs and titles with direct links to the NIST website.
    
    Args:
        title (str): The title text (or partial string) to search for in record titles.
        
    Returns:
        str: A formatted message listing all matching records with their EDIIDs and NIST links,
             or a message indicating no matches were found.
             
    Raises:
        ValueError: If no data has been fetched into 'app_state' yet.
    """
    if 'data' not in app_state or 'ResultData' not in app_state['data']:
        raise ValueError("No data available. Data should be automatically loaded on startup.")
    
    records = app_state['data']['ResultData']
    matching_records = []
    title_lower = title.lower()
    
    for record in records:
        record_title = record.get('title', '')
        if title_lower in record_title.lower():
            matching_records.append(record)
    
    if matching_records:
        # Store the first match's EDIID for potential future use
        first_match = matching_records[0]
        if 'ediid' in first_match:
            app_state['last_found_ediid'] = first_match['ediid']
        
        output_message = f"Found {len(matching_records)} record(s) matching title '{title}':\n\n"
        for i, record in enumerate(matching_records):
            ediid = record.get('ediid', 'N/A')
            record_title = record.get('title', 'N/A')
            # Create the direct link to the NIST website
            nist_link = f"https://data.nist.gov/od/id/{ediid}" if ediid != 'N/A' else 'N/A'
            
            output_message += f"{i+1}. Title: '{record_title}'\n"
            output_message += f"   EDIID: '{ediid}'\n"
            output_message += f"   Link: {nist_link}\n\n"
        
        return output_message
    else:
        return f"No records found with titles matching '{title}'."


@mcp.tool
def search_records_by_phrase(search_term: str, exact_phrase: bool = False) -> str:
    """
    Searches for records using the NIST API's built-in search functionality.
    This is more efficient than downloading all records and filtering locally.
    
    Args:
        search_term (str): The word(s) or phrase to search for across record content.
        exact_phrase (bool): If True, searches for exact phrase (using quotes).
                           If False, searches for individual keywords. Defaults to False.

    Returns:
        str: A formatted message showing the search results with titles, EDIIDs, and links,
             or "No results found" if no matches.
    """
    try:
        # Build the search URL with proper encoding
        base_url = "https://data.nist.gov/rmm/records"
        
        # Format search term based on exact_phrase parameter
        if exact_phrase:
            # Use quotes for exact phrase matching
            search_phrase = f'"{search_term}"'
        else:
            # Use without quotes for individual keyword matching
            search_phrase = search_term
        
        # Build URL with search parameters
        params = {
            'searchphrase': search_phrase,
            'include': 'ediid,title,description,keyword,theme',
            'exclude': '_id'
        }
        
        # Make request to NIST API
        response = requests.get(base_url, params=params)
        response.raise_for_status()
        
        search_data = response.json()
        
        if 'ResultData' not in search_data:
            return f"No results found for '{search_term}'"
        
        found_records = search_data['ResultData']
        
        if not found_records:
            phrase_type = "exact phrase" if exact_phrase else "keywords"
            return f"No records found containing '{search_term}' as {phrase_type}."
        
        # Format results with links
        phrase_type = "exact phrase" if exact_phrase else "keywords"
        output = f"Found {len(found_records)} record(s) for '{search_term}' ({phrase_type}):\n\n"
        
        for i, record in enumerate(found_records):
            title = record.get('title', 'N/A')
            ediid = record.get('ediid', 'N/A')
            nist_link = f"https://data.nist.gov/od/id/{ediid}" if ediid != 'N/A' else 'N/A'
            
            output += f"{i+1}. Title: '{title}'\n"
            output += f"   EDIID: '{ediid}'\n"
            output += f"   Link: {nist_link}\n\n"
        
        # Store the first match's EDIID for potential future use
        if found_records and 'ediid' in found_records[0]:
            app_state['last_found_ediid'] = found_records[0]['ediid']
        
        return output
        
    except requests.RequestException as e:
        return f"Request failed: {e}"
    except json.JSONDecodeError as e:
        return f"Failed to parse JSON response: {e}"


@mcp.tool
def get_detailed_ediid_data(ediid: str) -> str:
    """
    Fetches detailed JSON information for a specific EDIID from the NIST API.
    The fetched detailed data is stored in app_state['detailed_data'] for later use.
    
    Args:
        ediid (str): The EDIID of the specific dataset to fetch detailed information for.
        
    Returns:
        str: A success message indicating the data was fetched and stored,
             or an error message if the request failed.
             
    Raises:
        ValueError: If the EDIID parameter is empty or None.
    """
    if not ediid:
        raise ValueError("No EDIID provided to get_detailed_ediid_data.")
    
    detail_url = f"https://data.nist.gov/rmm/records/{ediid}"
    try:
        response = requests.get(detail_url)
        response.raise_for_status()
        app_state['detailed_data'] = response.json()
        return f"Detailed data for EDIID '{ediid}' fetched and stored successfully in 'detailed_data'."
    except requests.RequestException as e:
        return f"Request failed to fetch detailed EDIID data for '{ediid}': {e}"
    except json.JSONDecodeError as e:
        return f"Failed to parse JSON response for EDIID '{ediid}': {e}"


@mcp.tool
def summarize_description(ediid: str = None, num_sentences: int = 3) -> str:
    """
    Provides a summary of the 'description' field for a given EDIID using basic extractive summarization.
    If no EDIID is provided, uses the last found EDIID from previous searches.
    
    Args:
        ediid (str, optional): The EDIID to summarize. If None, uses last_found_ediid.
        num_sentences (int): Number of sentences to include in the summary. Defaults to 3.
    
    Returns:
        str: A formatted summary containing the title, EDIID, NIST link, and description summary.
    """
    # Determine which EDIID to use
    target_ediid = ediid if ediid else app_state.get('last_found_ediid')
    
    if not target_ediid:
        return "No EDIID provided and no last found EDIID available. Please search for a title first or provide an EDIID."
    
    # First try to get data from detailed_data if available
    if 'detailed_data' in app_state and app_state['detailed_data'].get('ediid') == target_ediid:
        json_object = app_state['detailed_data']
    else:
        # Try to find the record in the main data
        if 'data' not in app_state or 'ResultData' not in app_state['data']:
            return "No data available. Please fetch data first."
        
        records = app_state['data']['ResultData']
        json_object = None
        for record in records:
            if record.get('ediid') == target_ediid:
                json_object = record
                break
        
        if not json_object:
            return f"No record found for EDIID '{target_ediid}' in the current data."
    
    # Extract information
    title = json_object.get('title', 'N/A')
    description = json_object.get('description', [])
    nist_link = f"https://data.nist.gov/od/id/{target_ediid}"
    
    # Build summary
    summary_parts = []
    summary_parts.append(f"Title: {title}")
    summary_parts.append(f"EDIID: {target_ediid}")
    summary_parts.append(f"Link: {nist_link}")
    
    # Process description
    if isinstance(description, list):
        description_text = " ".join(description)
    else:
        description_text = str(description)
    
    if description_text and description_text.strip() != '' and description_text.lower() != 'n/a':
        summary_parts.append("\nDescription Summary:")
        # Summarize the description using extractive summarization
        summary_parts.append(_simple_text_summarize(description_text, num_sentences))
    else:
        summary_parts.append("\nNo detailed description available.")
    
    return "\n".join(summary_parts)


def _simple_text_summarize(text, num_sentences=3):
    """
    Basic extractive summarization based on sentence scoring using word frequency.
    Ranks sentences by the sum of their word frequencies and returns the top N sentences.
    
    Args:
        text (str): The text to summarize.
        num_sentences (int): Number of top-ranked sentences to return.
        
    Returns:
        str: The summarized text containing the highest-scoring sentences.
    """
    if not text:
        return "No text to summarize."
    
    # Tokenize into sentences - splits into individual sentences
    sentences = sent_tokenize(text)
    if len(sentences) <= num_sentences:
        return " ".join(sentences)

    # Calculate word frequencies (excluding stopwords)
    words = word_tokenize(text.lower()) # splits text into individual words
    stop_words = set(stopwords.words('english'))
    # Filter out non-alphanumeric words and stopwords from the tokenized words
    filtered_words = [word for word in words if word.isalnum() and word not in stop_words]
    word_frequencies = Counter(filtered_words)
    
    # Score sentences based on word frequencies
    sentence_scores = {}
    for i, sentence in enumerate(sentences):
        # Iterate through each word in the current sentence (converted to lowercase)
        for word in word_tokenize(sentence.lower()):
            # Check if the word is present in the pre-calculated word_frequencies
            if word in word_frequencies:
                # If the sentence index 'i' is not yet in sentence_scores, initialize its score to 0
                if i not in sentence_scores:
                    sentence_scores[i] = 0
                # Add the frequency of the current word to the score of the current sentence
                sentence_scores[i] += word_frequencies[word]
    
    # Select top sentences and maintain original order
    ranked_sentences = sorted(sentence_scores.items(), key=lambda x: x[1], reverse=True)
    # Extract the original indices of the top 'num_sentences' from the ranked list
    top_sentences_indices = [idx for idx, _ in ranked_sentences[:num_sentences]]
    top_sentences_indices.sort()
    
    summary = [sentences[i] for i in top_sentences_indices]
    return " ".join(summary)


@mcp.tool
def show_detailed_json(ediid: str = None) -> str:
    """
    Shows the full JSON details for a specific EDIID or the last found one.
    Useful for debugging or when you need to see all available fields in a record.
    
    Args:
        ediid (str, optional): The EDIID to show details for. If None, uses last_found_ediid.
    
    Returns:
        str: Full JSON representation of the record, formatted with indentation.
    """
    # Determine which EDIID to use
    target_ediid = ediid if ediid else app_state.get('last_found_ediid')
    
    if not target_ediid:
        return "No EDIID provided and no last found EDIID available. Please search first or provide an EDIID."
    
    # First try detailed data (more complete information)
    if 'detailed_data' in app_state and app_state['detailed_data'].get('ediid') == target_ediid:
        json_object = app_state['detailed_data']
        data_source = "detailed data"
    else:
        # Try to find in main data (basic information only)
        if 'data' not in app_state or 'ResultData' not in app_state['data']:
            return "No data available. Please fetch data first."
        
        records = app_state['data']['ResultData']
        json_object = None
        for record in records:
            if record.get('ediid') == target_ediid:
                json_object = record
                break
        
        if not json_object:
            return f"No record found for EDIID '{target_ediid}' in the current data."
        
        data_source = "search results"
    
    return f"Full JSON for EDIID '{target_ediid}' (from {data_source}):\n\n" + json.dumps(json_object, indent=4)


if __name__ == "__main__":
    mcp.run()