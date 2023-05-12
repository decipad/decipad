---
sidebar_position: 2
---

# Lookups & Filters

Lookups and filters are powerful techniques for accessing specific data within tables.

## Table Lookups

The `lookup()` formula allows you to access rows and values from a table for inspection or reuse.

**Syntax:** `lookup(Table, Table Column Condition)`

- `Table` specifies the target table.
- `Table Column Condition` defines the search condition.

Here's an example that demonstrates selecting the "Rent Amount" from the `Expenses` table:

1. Selecting a Table Row:

   - Use the `lookup()` formula in a calculation block.
   - Specify the table name as the first parameter (e.g., `Expenses`).
   - Specify the condition to match the table column as the second parameter (e.g., `Expenses.Item == "Rent"`).

2. Selecting a Value from a Row:
   - Add a dot (`.`) after the `lookup()` formula.
   - Specify the column name to select the desired value (e.g., `.Amount`).

## Table Filtering

The `filter()` formula enables you to extract specific values from a table based on specified conditions.

**Syntax:** `filter(Table, Table Column Condition)`

- `Table` refers to the target table.
- `Table Column Condition` defines the filtering condition.

In the example below, the `filter()` formula is used to filter values from a table:

- The resulting table contains only the rows that match the condition `Expense.Amount <= $500`.

Using `lookup()` and `filter()` functions allows you to efficiently retrieve and manipulate data within tables, enabling you to perform advanced operations and analysis.
