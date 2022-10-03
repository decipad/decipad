---
sidebar_position: 7
---

# Importing Data into Decipad


## Copy & Paste Tables
You can copy and paste tables from a website into Decipad to create tables quickly.

## Import data with a link

### 1. Google Sheets

To import data into a notebook with a link, use the function `fetch`, followed by the raw data URL between `"`.

In this example a CSV file is used.

```deci live
fetch "https://decipad-packages.s3.eu-west-2.amazonaws.com/static/example-1.csv"
==> fetch is not defined
```

The data will be imported into a table.
Check [the section about tables](/docs/quick-start/tables) to learn how to manipulate tables.

### 2. CSV Files

```deci live
MyExample = fetch "https://decipad-packages.s3.eu-west-2.amazonaws.com/static/example-1.csv"

MyExample.Col2
==> fetch is not defined
```

<br></br>

---
# Continue Exploring:
- Check [the section about lists](/docs/basic-concepts/lists) to learn more.
