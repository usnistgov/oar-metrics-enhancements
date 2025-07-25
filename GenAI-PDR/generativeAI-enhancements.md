## Getting Started

Navigate to the github page `https://github.com/usnistgov/oar-metrics-enhancements/tree/main` and click the green code button
and copy the https link.

Open up terminal and make sure you're in the right directory that you want to clone the project in. Then type git clone `url` or type:

```bash
git clone https://github.com/usnistgov/oar-metrics-enhancements.git
```

## Switching Branches

Now that you have it cloned, navigate to the folder by typing:

```bash
cd oar-metrics-enhancements
```

Then switch branches with:

```bash
git checkout GenAI-PDR --
```

You can check which branch you are in by typing:

```bash
git checkout
```
or
```bash
git branch
```

## Setting Up Personal Chat

Go to nist-chat folder:
```bash
cd GenAI-PDR/nist-chat
```

1. Download and install [Linux/Mac-miniforge](https://github.com/conda-forge/miniforge?tab=readme-ov-file#unix-like-platforms-macos-linux--wsl), [Windows-miniforge](https://github.com/conda-forge/miniforge/releases/latest/download/Miniforge3-Windows-x86_64.exe) (This may require you to use the Edge or another browser besides Chrome if you are getting errors in Chrome)
2. Launch terminal with miniforge environment, Windows: Launch "Miniforge prompt" from start menu
3. Run conda create --name nist-rchat python=3.12
4. Run conda activate nist-rchat
5. Run pip install -r requirements.txt
6. Run conda deactivate
7. Run conda create --name webui python=3.11
8. Run conda activate webui
9. Run pip install uv
10. Run uv pip install ffmpeg
11. Run uv pip install open-webui
12. Create .env file (see .env_example) and copy/paste your API key from https://rchat.nist.gov into OPENAI_API_KEY
13. Update api_key or set environment variable "RCHAT_API_KEY"
    * `export RCHAT_API_KEY=your_api_key_here` (Linux/Mac OS)
    * `set RCHAT_API_KEY=your_api_key_here` (Windows 11 Command Prompt or PowerShell)

# Setup Client

1. Run conda create --name mcp-test python=3.11
2. Run conda activate mcp-test
3. Run pip install uv
4. Run uv pip install fastmcp
5. Run uv pip install openai
6. Run conda deactivate

# Setup Python Environment

Go to mcp_server folder:
```bash
cd resources/mcp_server
```

1. Run uv python install 3.10
2. uv venv --python 3.10
3. source .venv/bin/activate
4. uv pip install -r requirements.txt

# Start The Server

Run:
```bash
uvx mcpo --port 8081 --api-key "CHANGE_ME" --config ./config.json
```

The CHANGE_ME section should be changed to anything you want, that will be your api-key.

After running, visit http://localhost:8081/docs.

Here go to the access-info tool, click authorize, and enter your api-key from above.

## Running Program

Now that you have everything setup, move to the rag_execution folder:

```bash
cd ../..
cd rag_execution
```

Then run:

```bash
python launch_frontend.py
```

You should have both the python environment from the mcp_server and the launch_frontend.py running.

Go to http://localhost:8080.

Once you are in the Open WebUI interface, click your profile icon, admin panel, settings, then tools.

To add the access-info tool, enter these in after clicking the + icon:

URL: http://localhost:8081/access-info
API KEY: the api-key set in the mcpo command
Name: Access Info

Now you have added the tool and can go into a new chat and click the + icon next to code interpreter and activate the access-info tool.