---
sidebar_position: 16
---

# Converting between units

Deci understands some basic units. To convert between them you can use the `as` operator like this:

```deci live
3 km as miles
==> 1.8645121193287757 miles
```

```deci live
2 atm as Pa
==> 202650.0547661773 Pa
```

Since Deci understands unit multiplers (`deca` `mili`, `centi`, `h`, `k`), you can use them as unit prefixes:

```deci live
3431 kJoules as calories
==> 820.0286806883365 calories
```

```deci live
30 cm as m
==> 0.3 m
```

Here is a list of all the units Deci knows:

## Length units

*   **meter**, m, metre
*   inch
*   mile
*   angstrom

## Volume units

*   **cubicmeter**
*   liter

## Pressure units

*   **atmosphere**, atm
*   Pascal, Pa
*   Bar, Ba
*   mmHg

## Energy units

*   **joule**
*   calorie

## Mass units

*   **gram**, gr, g
*   pound
*   ouce
*   ton

## Temperature units

*   **kelvin**
*   celsius
*   fahrenheit

## Time units

*   **second**
*   milisecond
*   minute
*   hour
*   day
*   week

## Information units

*   **bit**
*   byte
