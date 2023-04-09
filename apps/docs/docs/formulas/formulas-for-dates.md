---
sidebar_position: 20
---
# Formulas for Dates

These are built-in formulas that can help you operate on dates.

## Find the Youngest Date from a Column - max()

**Syntax:** `max(Column)`

**Example:** 

`max([date(2050-Jan-01), date(2025-Jun-01)])`

`max(Sales.Dates)`

## Find the Oldest Date from a Column - min()

**Syntax:** `min(Column)`

**Example:** 

`min([date(2050-Jan-01), date(2025-Jun-01)])`

`min(Sales.Dates)`

## Check if a Range Contains a Date - contains()

This operator allows you to check whether a certain range contains a specific date:

**Syntax:** `[Range] contains [Date]`

**Example:** 

`Range = range(date(2050-Jan-01) through date(2050-Dec-31))`

`Range contains date(2050-Feb-02 15:30)`

## Extract the Year, Month, or Day from a Date - pick()

Use the `pick()` formula to find the year, month, or day from a given date.

**Syntax:** `pick(Date, [year/month/day])`

**Example:** `pick(date(2050-Jan-01), year)`


## Round the precion on a date - round()

Use the `round()` formula to round the precision from a given date.

**Syntax:** `round(Date, [year/month/day])`

**Example:** `round(date(2050-Jan-01), month)`
