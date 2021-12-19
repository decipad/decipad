---
sidebar_position: 500
---

# Glossary

Here you can learn more about terms and references commonly used in the documentation.

### Argument
An argument is a variable that affects a functions result.

### Binary operator
A binary operator is an operator that operates on two operands and manipulates them to return a result.

### Boolean
A Boolean is a data type with two possible values: `true` or `false`.

### Calculation block
A calculation block is where you can interact and use the Deci language. In the calculation block, you can type numbers, units, variables, functions, as well as create tables.
```deci live
Type Deci Language here
```

### Condition
A conditional statement or conditional is an if-then-else statement. 
```deci live
sun_is_down = false
if sun_is_down then "dinner👩‍🍳" else "lunch💪
```

### Deci language
The Deci language is how you interact and use data in a calculation block.
```deci live
Type Deci Language here
```

### Dimension
A dimension is basically a category that can be broken down into different categories.

### Exponentiation
Exponentiation is the mathematical operation of raising a quantity to a power.
```deci live
3 meters ** 2
```

### Expression
An expression is a combination of numbers, variables, functions such as `+`, `-`, `*`, etc. 
```deci live
2 + 7
```

### Function
A function is a special type of value that you can call by passing arguments to it. A function returns a value that you can use. 
```deci live
max([1, 3, 2])
rounddown(2.9)
```

### Integer
An integer is a whole number, not a fractional number, that can be positive, negative or 0.
```deci live
21
- 21
0
```

### Lookup
Lookup is a pre-built function that can be used to access values in a table to be used in further calculations.
```deci live
Employees = {
  name = ["Jane", "Peter", "John"]
  Office = [USA, Germany, Japan]
}

lookup(Employees, "Peter")
```

### Notebook
A notebook is where narrative and data coexist.

## Operand
An operand is a number or quantity upon which a mathematical operation is performed.

## Operator
An operator is a symbol used to perform a mathematical operation.
```deci live
5 - 7
8 + 6
10 / 2
12 * 5
```

### String
A string is a data type used to represent text.

### Text block
A text block is a paragraph of text with different text styling options.

### Unit
A unit is any type of measurement. The Deci language understands some units and knows how to convert between units of that same quantity. Units can be simple and composed.
```deci live
2 apples
50 miles/hour
```

### Variable
A variable is a way to store a value in a name, which can then be used in further calculations. Declaring a variable is assigning it a value using the ` = ` operator.
```deci live
Total_Revenue = 50000 USD
Total_Costs = 23000 USD
Yearly_Profit = Total_Revenue - Total_Costs
```
