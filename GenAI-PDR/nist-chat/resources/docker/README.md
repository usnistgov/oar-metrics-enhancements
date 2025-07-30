# Local deployment with Docker

## Start the server

1. Copy `.env.example` to a `.env` file.
2. Open your `.env` file and replace `<YOUR_API_KEY>` by your [RChat](https://rchat.nist.gov) `API_KEY`.
```shell
RCHAT_API_KEY=<YOUR_API_KEY>
```

3. Start the server:

Open a terminal and run:
```shell
./start.sh
```

Go to http://localhost:50000

**Note:** the first run may take a few seconds to load.

## Stop the server

In the same terminal:
```shell
Ctrl+C
```

## Data Persistence

Data is saved in a `data` folder. Stopping the server will not delete any data.
To restart from a clean instance (no data), delete the `data` folder before restarting the server.
