---
sidebar_position: 3
---

# Perform a Calculation

Perform calculations on your notebook with calculation blocks.

## Add a Calculation Block

To **add a new calculation block** to your notebook:

1. Click the `+` button next to an empty line,
2. Select **Calculation** from the menu. 

Alternatively, to add a new calculation block with the keyboard, type `=` on an empty paragraph.

## Supported Operations

Calculations Blocks support all the operations you except:

#### Addition 
```deci live
$100 + $10
==> $110
```
#### Subtraction
```deci live
$200 - $50
==> $150
```
#### Multiplication 
```deci live
$100 * 2
==> $200
```
#### Division 
```deci live
$500 / 2
==> $250
```
#### Exponentes 
```deci live
2 ** 3
==> 8
```

## Use Percentages 
Percentages are supported on calculations.

```deci live
$200 + 10%
==> $220
```

## Add Units
You can also specify the units of any number. They help you provide context to your calculations.

* To **add units to a number**, write your unit after any number and Decipad will understand it.

```deci live
2 days + 5 days
==> 7 days
```

## Variables

In a calculation block, you are able to assign names to your data using the `=` sign - we call it creating [variables](/docs/basic-concepts/variables). Naming your data is very useful since it allows you to reference that data point on other blocks just by using its name.

For now, variables can't have spaces on their names, but you can use symbols or emojis. Don't forget that [variables](/docs/basic-concepts/variables) are case-sensitive, meaning that _myvariable_ is different that _MYVARIABLE_.

Here are some examples on declaring a variable, where we use names or emojis as names.

```deci live
NameSomethingInDecipad = 300
==> 300
```

```deci live
🐙 = 300
==> 300
```

<br></br>

---
# Continue Exploring:
- For more complex calculations, check out Decipad’s [Built-in Formulas](/docs/formulas)
- [Create calculations on Tables](/docs/quick-start/table-calculations)
