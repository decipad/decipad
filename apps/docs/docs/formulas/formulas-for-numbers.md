---
sidebar_position: 10
---

# Formulas for Numbers

Decipad provides formulas that help you work with numbers.

## abs

The `abs()` formula gives you the absolute value of a number. If your number is positive or zero, it stays the same. If it's negative, it removes the negative sign.

**Syntax:** `abs( Number )`

![abs formula](./img/ABS.png)


## ln

The `ln ()` formula gives you [the natural logarithmic of a number](https://en.wikipedia.org/wiki/Natural_logarithm).

**Syntax:** `ln( Number )`

![abs formula](./img/ABS.png)

```deci live
ln(12)
==> 2.4849
```

## sqrt

The `sqrt()` formula gives you the square root of your number.

**Syntax:** `sqrt( Number )`

![abs formula](./img/ABS.png)

```deci live
sqrt(9 meters^2)
==> 3 meters
```

## round

The `round()` formula gives you a rounded version of a number, with the specified number of decimals.

**Syntax:** `round( Number, Optional Decimals )`

![abs formula](./img/ABS.png)

```deci live
round(5.76543, 2)
==> 5.77
```

You can also leave out the number of decimals, and it will round to the units.

```deci live
round(5.76543)
==> 6
```

## roundup / ceil

Rounds the number to the nearest largest integer or number with the given decimal places.

**Syntax:** `roundup( Number, Optional Decimals )`

**Alternative Syntax:** `ceil( Number, Optional Decimals )`

```deci live
roundup(2.3)
==> 3
```

```deci live
roundup(5.2345, 2)
==> 5.24
```

## rounddown / floor

Rounds the number to the nearest smallest integer or number with the given decimal places.

**Syntax:** `roundown( Number, Optional Decimals )`

**Alternative Syntax:** `floor( Number, Optional Decimals )`

```deci live
rounddown(2.9)
==> 2
```

```deci live
rounddown(5.789, 2)
==> 5.78
```


## Trignometric

You must remember our friend Pythagoras; close. Trigonometric formulas relate an angle of a righ-angled triangle with the ratios of two side lengths. By default, they use radians, but you can also play with degrees.

### sin / asin

```deci live
sin(90degrees)
==> 1
```

```deci live
asin(1) in degrees
==> 90.0000 °
```

### cos / acos

```deci live
cos(2*pi)
==> 1
```

```deci live
acos(1)
==> 0 rad
```

### tan / atan

```deci live
tan(45degrees)
==> 1
```

```deci live
round(atan(1) in degrees)
==> 45 °
```

## Factorial

You can compute factorials with the `factorial()` formula. For example `5!`.

```deci live
factorial(5)
==> 120
```

<br />

# Formulas for lists of numbers

## max

This formula gives you the maximum value of a list or table column:

```deci live
max([1, 3, 2])
==> 3
```

## min

This formula gives you the minimum value of a list or table column:

```deci live
min([3, 1, 2])
==> 1
```

## sum / total

This formula gives you the sum of all numbers in a list or a table column:

```deci live
my_table = {
  column_A = [1, 2, 3]
  column_B = [4, 5, 6]
}

total(my_table.column_B)
==> 15
```

## average / mean / avg

This formula gives you the mean of a list of numbers:

```deci live
average([1, 2, 3, 4])
==> 2.5
```

## averageif / meanif / avgif

This formula gives you the mean of a list of numbers that respect a certain condition:

```deci live
Table = {
  A = [1, 2, 3]
  B = [4, 5, 6]
}

averageif(Table.A, Table.B < 6)
==> 1.5
```

## grow

This formula compounds an initial value by a specific rate over any sequence or list of values.

```deci live
Years = [date(2022), date(2023), date(2024), date(2025)]

grow(500, 10%, Years)
==> [ 500, 550, 605, 665.5 ]
```

## stepgrowth

This formula gives you the increments (or decrements) between values in a sequence or list.

```deci live
BooksRead = {
  Year = [date(2018), date(2019), date(2020), date(2021)]
  Total = [15, 12, 25, 20]
}

stepgrowth(BooksRead.Total)
==> [ 15, -3, 13, -5 ]
```

## Notebook Examples

Explore Notebooks that take advantage of Data Views to present quick insights.
