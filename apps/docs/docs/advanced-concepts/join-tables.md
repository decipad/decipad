---
sidebar_position: 440
---

# Join Tables

The `concatenate()` formula lets you combine two or more tables.

### 1. Setup your tables to join

To be able to join two tables, **make sure both tables have the same column names and types**. The data in each table can be different.

Here is an example of two tables you can join.

![Join Tables Correct](./img/JoinTablesCorrect.png)


Here is an example of tables you can't join, since the data types and column names in both tables are different.

![Join Tables Wrong](./img/JoinTablesWrong.png)

Notice how `Table1` has a number column called `Column1` and `Table2` has a currency column called `Column3`. All columns would need to be the same for you to be able to join `Table1` and `Table2`.


### 2. Add a Decipad Code Block

To use formulas, you will need a `Decipad Code Block`. 

Add a Decipad Code Block from the block menu.

### 3. Concatenate two tables

Use the concate formula with both tables as arguments. You can also create a new table with the result.

## 4. Join multiple tables

You can use the 'concatenate()' formula to combine more than 2 tables by chaining the commands.
