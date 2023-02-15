---
sidebar_position: 11
---

# Formulas for Tables

Built-in functions that operate on tables.


## Table lookups - lookup()

The `lookup()` formula lets you access rows and values from a table to inspect or to reuse.

**Syntax:** `lookup( Table, Table Column Condition )`

* **Table** specifies your target table.
* **Table Column Condition** defines a searching condition to match.


Lets explore an example where we select the **Rent Amount** from the `Expenses` table.

![lookup](./img/lookup0.png)



### 1. Select a table row

**To select a table row**, use the formula `lookup()` on a calculation block where you specify the table name on the first parameter and the condition to search on the second one.


![lookup](./img/lookup0.png)
![lookup](./img/lookup2.png)

* On the first parameter specify the table name. In this example the table `Expenses`.
* On the second parameter specify a condition to match the table column. In this example, the row where `Expenses.Item` is equal to `"Rent"`.


### 2. Select a value from a row

**To select a value from a row** add a dot `.` at the end of the formula `lookup()` with the name of the column you want to select.

![lookup](./img/lookup3.png)

On this example we specify `.Amount` to select `$1,500`.

## Filter a table - filter()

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

## Reorder table rows 

### Sort Table rows by column - sortby()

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

### Reverse table rows order - reverse()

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
