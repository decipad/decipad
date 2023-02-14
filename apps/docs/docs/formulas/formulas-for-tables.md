---
sidebar_position: 11
---

# Formulas for Tables

Built-in functions that operate on tables.


## Table lookups - lookup()

The `lookup()` formula lets you access rows and values of your table to inspect or to reuse on calculations.

**Syntax:** `lookup( Table, Table Column Condition )`

* **Table** specifies which table you want to look up.
* **Table Column Condition** selects a row based on your column condition.


Take a look at this `Expenses` Table, where we want to select the **Rent Amount**.

![lookup](./img/lookup0.png)


**Firstly, to select a row**, we specify the name of the `Expenses` table and seach on the column `Expenses.Item` which row has a value equal to `"Rent"`.

![lookup](./img/lookup2.png)

Check how

**To select a value**

You can extract a value by using the `lookup` function and specifying the column name in which said value is located.

![lookup](./img/lookup3.png)

## Filtering a table - filter()

You can select the elements from a table based on a condition:

```deci live
Flights = {
  FlightNumber = ["EZJ123", "TP456", "BA789", "TP098", "BA765", "EZJ432", "TP210"]
  PassengerCount = [100, 200, 150, 125, 210, 240, 80]
}

filter(Flights, Flights.PassengerCount <= 140)
==> {
  FlightNumber = [ 'EZJ123', 'TP098', 'TP210' ],
  PassengerCount = [ 100, 125, 80 ]
}
```

## sortby()

This formula sorts a table by the values of a column:

```deci live
Flights = {
  FlightNumber = ["EZJ123", "TP456", "BA789", "TP098", "BA765"]
  DepartureTime = [date(2022-03-11 15:20), date(2022-03-11 16:20), date(2022-03-10 10:05), date(2022-03-13 12:20), date(2022-03-11 15:20)]
}

sortby(Flights, Flights.DepartureTime)
==> {
  FlightNumber = [ 'BA789', 'EZJ123', 'BA765', 'TP456', 'TP098' ],
  DepartureTime = [ minute 2022-03-10 10:05, minute 2022-03-11 15:20, minute 2022-03-11 15:20, minute 2022-03-11 16:20, minute 2022-03-13 12:20 ]
}
```

## reverse()

This formula reverses a table:

```deci live
Flights = {
  Company = ["EZJ", "TAP", "BA", "TAP", "BA", "EZJ", "TAP"]
  FlightNumber = ["EZJ123", "TP456", "BA789", "TP098", "BA765", "EZJ432", "TP210"]
}

reverse(Flights)
==> {
  Company = [ 'TAP', 'EZJ', 'BA', 'TAP', 'BA', 'TAP', 'EZJ' ],
  FlightNumber = [ 'TP210', 'EZJ432', 'BA765', 'TP098', 'BA789', 'TP456', 'EZJ123' ]
}
```
