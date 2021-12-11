---
sidebar_position: 50
---

# Functions for tables

Deci has a bunch of built-in functions that operate on tables. They are:

## splitby

This function splits the table into several different tables, splitted by the unique values of a column:

```deci live
flights = {
  company = ["EJ", "TAP", "BA", "TAP", "BA", "EJ", "TAP"]
  flight_number = ["EJ123", "TP456", "BA789", "TAP098", "BA765", "EJ432", "TAP210"]
}

splitby(flights, flights.company)
==> {
  index = [ 'BA', 'EJ', 'TAP' ],
  values = [ {
  company = [ 'BA', 'BA' ],
  flight_number = [ 'BA789', 'BA765' ]
}, {
  company = [ 'EJ', 'EJ' ],
  flight_number = [ 'EJ123', 'EJ432' ]
}, {
  company = [ 'TAP', 'TAP', 'TAP' ],
  flight_number = [ 'TP456', 'TAP098', 'TAP210' ]
} ]
}
```
