---
sidebar_position: 3
sidebar_class_name: new
---

# Create a Formula

Create inline calculations on your notebook with **Formula Blocks**, they help you:

* Define the base values of your model that you then build from in order to avoid accidentally overwriting your input data.
* Clearly label your input data - Instead of $A$1 you can read formulas like a story.
* Rearrange as you please - either in a compact list, or placed where they make the most sense contextually, like cells but unchained.

## Add a Formula Block to you Notebook

To **add a new formula** to your notebook:

1.  Click the `+` button next to an empty line,
2.  Select `Formula` from the menu.

Alternatively, use the shorcut by typing `=` on an empty paragraph.

### Pick a Variable Name for a Formula

Assign variable names to your formulas to reuse on other calculations. Variables make formulas easier to read and recall. On spreadsheets, these are coordinates, for example, A1, B2, etc.

**Here are the rules when picking variable names**:

- Emojis can be used as variable names 😎
- Variable names are case-sensitive. For Instance, `Discount` is a different variable from `discount`
- Variable names can’t include spaces
- Variable names can’t start with a number
- Variables names are unique, you can’t assign the same one to different values

### Supported Operations for Formulas

Decipad supports all the operations you would except.

* Addition
* Subtraction
* Multiplication
* Division
* Exponents

### Percentages Work out-of-the-box 

Percentages are supported on calculations.

![Percentage](https://user-images.githubusercontent.com/12210180/197986934-266c9c20-9162-40bb-b2c1-84d80aa820b0.png)

## Create Numbers Inputs to Reuse

Add Number Inputs to define numbers to reuse with your formulas. This helps you add context to that number and make it easier to reause across your model.

### Define Units for your Numbers

Specify the units of any number to add extra context to your calculations.

- To **add units to a number**, write the unit after any number and Decipad will understand it.

![Units](https://user-images.githubusercontent.com/12210180/197987100-ac541d8b-26e6-41c9-8c02-708936e28f2e.png)

Check the [list of units Decipad supports by default](/docs/basic-concepts/supported-units).

---

# Continue Exploring:

- For more complex calculations, check out Decipad’s [Built-in Formulas](/docs/formulas)
- [Create Calculations on Tables](/docs/quick-start/table-calculations)
