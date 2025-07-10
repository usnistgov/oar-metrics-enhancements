# DataciteDocumentation

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.2.13.

Use
```bash
ng serve
```
to start the angular server

## What is Datacite?

DataCite is a non-profit organization that provides Digital Object Identifiers (DOIs) for research data and other scholarly outputs.

## How does it work?

DataCite functions by partnering with member organizations, such as data repositories, which assign unique DOIs to their research materials. Along with each DOI, detailed metadata is registered, making the resources persistently locatable and discoverable. DataCite also ensures that these DOIs always resolve to the correct, current location of the data, even if the URL changes, and provides APIs for programmatic interaction.

## Retrieving DOIs

Retrieving DOIs via the DataCite API involves using its REST API to make GET requests. You can fetch metadata for a single DOI by specifying it in the URL, or retrieve lists of DOIs by applying various filters such as repository ID, year, or resource type. The API provides results in JSON format, enabling efficient access to registered DOI metadata.