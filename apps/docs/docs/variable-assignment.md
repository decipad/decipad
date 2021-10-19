---
sidebar_position: 3
---

# Variable assignment

In Deci you can store values in variables, to be used later in the remaining of the code.

You can declare a variable and assign it a value by using the `=` operator:

```deci live
office_space = 120 meters^2
```

> Variable names should start with a letter ("a" through "z" and "A" through "Z") cannot contain spaces or characters other numbers, a letters or underscore ("\_").

You can then use these variables throughout the code

```deci live
office_space = 120 m^2
office_price = 50 USD/m^2/month
office_cost = office_space * office_price
```

You cannot change a variable after it has been declared. This is invalid:

```deci live
a = 1
a = a + 1
```

> To be more strict, we should not be using the term "variables" here, but "identifiers" or "constants". Deci variables cannot be changed in the future.

Instead, you will need to declare a new variable:

```deci live
a = 1
b = a + 1
```
