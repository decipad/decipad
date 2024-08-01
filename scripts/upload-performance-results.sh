#!/bin/bash

# URL of your Google Sheets script endpoint
URL="https://script.google.com/macros/s/AKfycbxo2eA6rsqtJ8fgMFJXOVBc4MlZMr9twqeWisUZMrNR6-ot-qkfuczJJj13v2H7eQccHQ/exec"

# Path to your JSON file
JSON_FILE="./performance-results/performance-results.json"

# Send the POST request with the JSON data
curl -X POST -H "Content-Type: application/json" -d @"${JSON_FILE}" "${URL}"
