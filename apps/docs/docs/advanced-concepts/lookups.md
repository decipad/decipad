---
sidebar_position: 2
---

# Table Lookups & Filters [WIP]

Lookups and filters are powerful techniques for accessing specific data within tables.

### Table Lookups

The `lookup()` formula allows you to access rows and values from a table for inspection or reuse.

**Syntax:** `lookup(Table, Table Column Condition)`

- `Table`: Specifies the target table.
- `Table Column Condition`: Defines the search condition.

To select a specific value from a table using the `lookup()` formula, follow these steps:

- Lookup a table Row that matches a condition:

  - Set the table name as the first parameter (e.g., `Expenses`).
  - Specify the condition to match the table column as the second parameter (e.g., `Expenses.Item == "Rent"`).
  - Here is how it should look like: `lookup(Expenses, Expenses.Item == "Rent")`

- Optional: Selecting the column:
  - Append a dot (`.`) after the `lookup()` formula.
  - Specify the column name to select the desired value (e.g., `.Amount`).
  - Here is how it should look like: `lookup(Expenses, Expenses.Item == "Rent").Amount`

### Table Filtering

The `filter()` formula enables you to extract specific rows from a table based on specified conditions.

**Syntax:** `filter(Table, Table Column Condition)`

- `Table`: Refers to the target table.
- `Table Column Condition`: Defines the filtering condition.

To filter values from a table using the `filter()` formula, use the following steps:

1. Specify the table name as the first parameter (e.g., `Expenses`).
2. Define the filtering condition as the second parameter (e.g., `Expense.Amount <= $500`).

The resulting table will contain only the rows that match the specified condition.
