---
sidebar_position: 3
---

# Functions for booleans

Deci has a bunch of built-in functions that operate on booleans. They are:

## !

This operator negates a boolean:

```deci live
!true
```

## &&

This binary operator takes two booleans and results `true` if and only if both arguments are true:

```deci live
can_travel = true
can_afford_traveling = false
will_travel = can_travel && can_afford_traveling
```

## ||

This binary operator takes two booleans and results `false` if and only if both arguments are false:

```deci live
on_vacation = false
sick = true
skip_work = on_vacation || sick
```
