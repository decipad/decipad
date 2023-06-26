---
sidebar_position: 550
hide_table_of_contents: true
sidebar_class_name: hide-from-sidebar
pagination_next: null
pagination_prev: null
---

# Average

## average() / mean() / avg()

This formula gives you the mean of a list of numbers:

```deci live
average([1, 2, 3, 4])
==> 2.5
```

## averageif() / meanif() / avgif()

This formula gives you the mean of a list of numbers that respect a certain condition:

```deci live
Table = {
  A = [1, 2, 3]
  B = [4, 5, 6]
}

averageif(Table.A, Table.B < 6)
==> 1.5
```

### Column Average

:::tip Syntax
`average(Table.Column)`

:::

Calculate the average of a column. You can also use alternative syntaxes for improved readability: `avg()` and `mean()`.

:::note Examples

`average(Sales.Prices)`

:::

<br />

### Column Average that Meet a Condition

:::tip Syntax

`averageif(Table.Column, Table Column Condition)`

:::

Calculate average of a column of numbers that meet your specified condition. You can also use alternative syntaxes for improved readability: `avgif()` and `meanif()`.

:::note Examples

`average(Sales.Prices, Sales.Discount > 10) `

:::
