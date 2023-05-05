---
sidebar_position: 4
draft: true
---

# Create an Advanced Formula

Use `Advanced Formulas` to explore the advanced features of the Decipad Language. <br />
These blocks also allow you create all calculations that normal [formula blocks](<(/docs/getting-started/formulas)>) support.

Advanced Formulas enable you to:

- [Define custom formulas to reause](/docs/formulas/formulas).
- [Create `Language Tables`](/docs/advanced-concepts/language-tables).
- [Define conditions with `match()` and `tiers()`](/docs/advanced-concepts/decision-tables).

## Add an Advanced Formula Block

To **add ad Advanced Formula block** to your notebook, follow these steps:

1.  Click the `+` button next to an empty line,
2.  Select **Advanced Formula** from the menu.

## Advanced Formula Anatomy

Advanced formulas allow you add calculations on the left and get the result on the right.

![Explainer](https://user-images.githubusercontent.com/12210180/198010628-9aa8bda8-d1f9-4b41-b6a6-ccc43b19e9e3.png)

## Create Variables in Advanced Formulas

Variables are labels for your numbers. They make your calculations easy to follow and let you reference the results of previous calculations.

To **create a new variable on an Advanced Formula**, follow these steps:

1.  Add an Advanced Formula block from the menu.
2.  Write the variable name for your number.
3.  Add an `=` sign next to your name and write your number.

Take a look at this example:

![Example](https://user-images.githubusercontent.com/12210180/198111866-1475915c-bedc-4a08-ae4a-da904cda6d22.png)

**Shopping**, **Discount** and **Total** are variables and **Shopping** and **Discount** are used to calculate your **Total**.

### Variable Name Rules

- Emojis can be used as variable names 😎.
- Variable names are case-sensitive. For Instance, `Discount` is a different variable from `discount`.
- Variable names can’t include spaces.
- Variable names can’t start with a number.
- Variables names are unique, you can’t assign the same one to different values.

<br />

---

# Continue Exploring:

- For more complex calculations, check out Decipad’s [Built-in Formulas](/docs/formulas)
- [Create Calculations on Tables](/docs/quick-start/table-calculations)
