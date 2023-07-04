---
sidebar_position: 550
hide_table_of_contents: true
sidebar_class_name: hide-from-sidebar
pagination_next: null
pagination_prev: null
---

# Forecast Growth

**Syntax**:

`grow(Initial, Rate, Table.Column)`

Calculates the compound growth of an initial value across your rows.

### Examples

```deci live
Investment = {
  Years = [date(2020)..date(2023)]
  Growth = grow($10k, 5%, Investment.Years)
}
```
