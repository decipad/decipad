---
sidebar_position: 1
---

# Conditionals

Conditionals allow you to perform different calculations based on whether a condition is true or false.

## Compare Values

#### 1. Booleans

Booleans represent pairs of data with values of `true` or `false`. They are used to define conditions and make decisions in your code.

#### 2. Comparison operators

You can compare values using comparison operators, which return a boolean value (`true` or `false`) based on the result of the comparison. Common comparison operators include `>`, `<`, `>=`, `<=`, `==`, and `!=`.

#### 3. Logical operators

Logical operators allow you to combine and manipulate boolean values. The `not` operator negates a boolean value, `and` returns `true` if both operands are true, and `or` returns `true` if at least one operand is true.

## Create If-Then-Else Conditions

The `if ... then ... else` statement is used to perform operations conditionally. It evaluates a condition and executes different code depending on whether the condition is true or false.

```deci live
TheSunIsDown = false
if TheSunIsDown then "Dinner" else "Lunch"
==> 'Lunch'
```

In this example, the condition `TheSunIsDown` is evaluated. If it is `true`, the value "Dinner" is returned; otherwise, the value "Lunch" is returned.

It's important to ensure that the "then" and "else" expressions have the same type. Mixing different types can lead to errors.

You can assign the result of an `if ... then ... else` statement to a variable for further use in your code.

```deci live
Points = 8
Stars = if Points > 6
  then 5
  else Points / 2
==> 5
```

In this example, the variable `Stars` is assigned a value based on the condition `Points > 6`. If the condition is true, `Stars` is set to 5; otherwise, it is set to half of the value of `Points`.

## Check Multiple Conditions

The `match()` formula allows you to test a group of conditions and return a value when a true statement is found. It simplifies decision-making based on specific conditions.

## Calculate Tiers

Tiers allow you to slice a number into different levels and perform calculations using formulas on each tier. The results are then added up. They simplify complex scenarios such as tiered sales commission structures or progressive tax systems.

## Add Verification Conditions to Check your Model

To ensure that certain conditions are met during execution, you can use the `assert()` function. It checks a condition and creates an error in the notebook if the condition is not true. This helps in validating assumptions and catching errors.

Example:

```deci live
ledger = 5000 $
moneyInBank = 4999 $
assert(ledger == moneyInBank)
```

If the condition `ledger == moneyInBank` is not met, an error will be generated, highlighting the discrepancy.
