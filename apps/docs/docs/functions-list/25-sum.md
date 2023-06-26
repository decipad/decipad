---
sidebar_position: 550
hide_table_of_contents: true
sidebar_class_name: hide-from-sidebar
pagination_next: null
pagination_prev: null
---

# Sum Rows

## sum() / total()

This formula gives you the sum of all numbers in a list or a table column:

```deci live
my_table = {
  column_A = [1, 2, 3]
  column_B = [4, 5, 6]
}

total(my_table.column_B)
==> 15
```

### Sum Rows

:::tip Syntax

`sum(Table.Column)` <br/>
`total(Table.Column)`

:::

Calculates the sum of your column.

:::note Examples

`sum(Prices)` <br/>
`sum(Sales.Prices)`

:::

<br />

### Sum Rows that Meet a Condition

:::tip Syntax

`sumif(Table.Column, Table Column Condition)`

:::

Calculates the sum of an entire column based on your specified condition.

:::note Examples

`sumif(Sales.Prices, Sales.Discount > 10) `

:::
