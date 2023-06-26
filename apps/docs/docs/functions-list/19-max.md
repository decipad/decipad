---
sidebar_position: 550
hide_table_of_contents: true
sidebar_class_name: hide-from-sidebar
pagination_next: null
pagination_prev: null
---

# Max Value

## max()

This formula gives you the maximum value of a list or table column:

```deci live
max([1, 3, 2])
==> 3
```

### Column Max Value

:::tip Syntax

`max(Table.Column)`

:::

Calculate the largest number from a column of numbers or the most recent date from a column of dates.

:::note Examples

`max(Prices.Discount) ` <br/>
`max([date(2050-Jan-01), date(2025-Jun-01)])` <br/>
`max(Sales.Dates)`

:::
