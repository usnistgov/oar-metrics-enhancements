# DataciteDocumentation

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.2.13.

## What is Datacite?

DataCite is a non-profit organization that provides Digital Object Identifiers (DOIs) for research data and other scholarly outputs.

## How does it work?

DataCite functions by partnering with member organizations, such as data repositories, which assign unique DOIs to their research materials. Along with each DOI, detailed metadata is registered, making the resources persistently locatable and discoverable. DataCite also ensures that these DOIs always resolve to the correct, current location of the data, even if the URL changes, and provides APIs for programmatic interaction.

## Retrieving DOIs

Retrieving DOIs via the DataCite API involves using its REST API to make GET requests. You can fetch metadata for a single DOI by specifying it in the URL, or retrieve lists of DOIs by applying various filters such as repository ID, year, or resource type. The API provides results in JSON format, enabling efficient access to registered DOI metadata.


## Getting Started

Navigate to the github page `https://github.com/usnistgov/oar-metrics-enhancements/tree/main` and click the green code button
and copy the https link.

Open up terminal and make sure you're in the right directory that you want to clone the angular project in. Then type git clone `url` or type:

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
git checkout metrics-summary
```

You can check which branch you are in by typing:

```bash
git checkout
```
or
```bash
git branch
```

## Running Program

Now that you are in the right branch, move to the angular folder:

```bash
cd angular/datacite-documentation
```

Finally to start the server, in the terminal run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

To stop running, type q then enter in the terminal.