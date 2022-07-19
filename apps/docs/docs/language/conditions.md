---
sidebar_position: 70
---

# Conditions

## If Then Else

You can now use a boolean value to perform an operation conditionally by using `if ... then ... else` like this:

```deci live
TheSunIsDown = false
if TheSunIsDown then "Dinner" else "Lunch"
==> 'Lunch'
```

> Here we're using another type of value: the string. "dinner" and "lunch" are strings of text. They're enclosed in quotation marks and can have any character inside except new lines (a new line happens when you press the _Enter_ key).

You can have more complex values inside `if ... then ... else` expressions, but both expressions must have the same type.

For instance, the following is invalid:

```deci live
TheSunIsDown = true
if TheSunIsDown then "dinner" else 337
==> This operation requires a string and a number was entered
```

You can assign the result of an `if ... then ... else` to a variable:

```deci live
Points = 8
Stars = if Points > 6
  then 5
  else Points / 2
==> 5
```

> If you're wondering, no, you can't have an `if` without the `else`. If you did, you wouldn't be able to determine the type of an expression, and that can lead to a whole mess of programming errors that you may want to avoid.

## Decision Tables (Match)

Sometimes you might want to test a group of conditions and return a certain value when you found a true statement. This can be achieved using `match{}`.

Take a look at the following example:

```deci live
Performance = "Exceeds"

Bonus = match {
Performance == "Meets": 0%
Performance == "Exceeds": 2%
Performance == "Greatly exceeds": 3%
}
==> 0.02
```

Here the `Bonus` is `0.02` because the `Performance` matches `Exceeds`. If `Performace` matched "Meets" the `Bonus` would be `0`.


You can also combine decision tables with [a custom formula](/docs/language/formulas#custom-formulas) to make them easy to reuse. Take a look at this example:

```deci live
grade(g) = match {
  g >= 90%: "A"
  g >= 80%: "B"
  g >= 70%: "C"
  g >= 60%: "D"
  g >= 0: "F"
}
```

<img width="503" alt="Captura de ecrã 2022-07-19, às 20 15 42" src="https://user-images.githubusercontent.com/12210180/179830955-73f656c1-86b6-4e6f-9b7c-795aaf78c752.png">


Here we are defining [a custom formula](/docs/language/formulas#custom-formulas) `grade(g)` that we can use on another code block or even on a table. How cool is that?
