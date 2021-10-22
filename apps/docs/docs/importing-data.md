---
sidebar_position: 12
---

# Importing data

You can import data from an external file directly in the language. To do that you'll need to use a function called `import_data`, followed by an URL.

In this example I've uploaded a CSV file to Github and I have the URL for it.

```deci live
import_data "https://decipad-packages.s3.eu-west-2.amazonaws.com/static/example-1.csv"
```

Deci supports the following file types:

- CSV (comma-separated text format, which is exportable from most spreadsheet apps)

Yup. Only CSV for now. 😅

## Assign imported data

As usual, you can assign imported data into a name like this, so that you can use later:

```deci live
my_table_name = import_data "https://decipad-packages.s3.eu-west-2.amazonaws.com/static/example-1.csv"

my_table_name.Col1
```
