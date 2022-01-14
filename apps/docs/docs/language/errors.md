---
sidebar_position: 490
---

# Errors

### #2iy7

:::caution `#2iy7` Don't know how to convert between units cup and grams

:::

You will get this error message when you cannot convert in between units.

```deci live
1 cup in gram
==> Don't know how to convert between units cups and grams #2iy7
```

This is because cup is a volume, and kg is mass. So the question is how many

So for a liter of water we have:

```deci live
FlourDensity = 0.8 g/ml
1 cup * FlourDensity
==> 200 ml
```

### #9wqi

:::caution `#9wqi` Column cannot contain both oranges and pears

:::

We don't support having multiple types in the same column.

```deci live
[1 orange, 2 pears]
==> Column cannot contain both oranges and pears #9wqi
```
