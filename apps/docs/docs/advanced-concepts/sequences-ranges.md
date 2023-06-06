---
sidebar_position: 4
---

# Intervals [WIP]

In Decipad, you can work with two types of intervals: sequences and ranges.

- **Sequences** allow you to create a series of values with a constant interval between each element. They are handy when you need to generate a sequence of numbers or dates without listing each element explicitly.

- **Ranges** represent a continuous interval of values between two endpoints. They are useful when you want to consider all the elements within a specified range of numbers or dates but you don't care about each individual element.

## Creating a Sequence

You can create a sequence by typing `[start .. end by step]` like this:

```deci live
[1 .. 5 by 1]
==> [ 1, 2, 3, 4, 5 ]
```

Sequences with units

```deci live
[0 through 6 miles by 2]
==> [ 0 miles, 2 miles, 4 miles, 6 miles ]
```

Date sequences

You can have sequences of dates by specifying the step:

```deci live
[date(2021-01) .. date(2021-06) by month]
==> [ 2021-01, 2021-02, 2021-03, 2021-04, 2021-05, 2021-06 ]
```

## Creating a Range

A range is all the numbers between two numbers. Let's see how you can work with ranges.

You can declare a range by typing `range(start .. end)` like this:

```deci live
range(1 .. 10)
==> range(1 to 10)
```

If you prefer, you can also type a range as `range(start through end)`, or `range(start to end)`:

```deci live
range(5 through 20)
range(1 to 37)
==> range(1 to 37)
```
