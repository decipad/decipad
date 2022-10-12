---
sidebar_position: 3
---

# Perform a Calculation

Create calculations on your notebook with calculation blocks.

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
Specify the units of any number to provide context to your calculations.

* To **add units to a number**, write your unit after any number and Decipad will understand it.

```deci live
2 days + 5 days
==> 7 days
```

## Create Variables

Variables are labels for your numbers. They provide context to your calculations and let you reference the results of previous calculations.

- To **create a new variable**, start by [creating a calculation block](/docs/quick-start/calculations#add-a-calculation-block) and write the variable name for your number. Then add an `=` sign next to your name and write your number.

Take a look at this example:

```deci live
Shopping = $120
Discount = 10%
Total = Shopping - Discount
==> $108
```

**Shopping**, **Discount** and **Total** are variables and **Shopping** and **Discount** were used to calculate your **Total**.


### Rules when choosing variable names:

- Emojis can be used as variable names 😎
- Variable names are case-sensitive. For Instance, `Discount` is a different variable from `discount`
- Variable names can’t include spaces
- Variable names can’t start with a number
- Variables names are unique, you can’t assign the same one to different values


<br></br>

---
# Continue Exploring:
- For more complex calculations, check out Decipad’s [Built-in Formulas](/docs/formulas)
- [Create calculations on Tables](/docs/quick-start/table-calculations)
