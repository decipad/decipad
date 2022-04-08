---
sidebar_position: 5
---

# Get started with Decipad!

![image](https://user-images.githubusercontent.com/12210180/162471244-15b6b5ba-5ed3-45ee-a6e0-475d1b018053.png)

Decipad is an interactive notebook where you can gather information, build models and bring data-driven ideas to life.

Our journey of rethinking how people interact with data and numbers just began! You may run into bugs 🐞, glitches ⚡️ and missing features 🧐. Help us along our adventures! Share your findings with our team on our [Discord](https://discord.gg/XQTbStHH) channel or use the Feedback button on Decipad.

## What can I build on Decipad?

You can build anything on Decipad! Your company’s business plan, a physics model, a bitcoin mining company model, a crypto portfolio tracker. The sky is the limit!

## First step: Create a notebook

A notebook is a place where narrative and data coexist.

On [Login](https://alpha.decipad.com/) you will arrive at your workspace were you will find an example notebook to explore titled `👋 Meet Decipad! Learn the basics`.

<img width="350" alt="Captura de ecrã 2022-04-08, às 16 19 52" src="https://user-images.githubusercontent.com/12210180/162472527-41d5da2d-c1bb-413a-8c5e-1cfe25bb4d5f.png">

To create your first notebook click on `Create New` located on the topbar.

![ezgif-2-d988609bf0](https://user-images.githubusercontent.com/12210180/162472107-28945a31-5255-4bbc-83fc-8d4222816cb1.gif)

It can be digital textbook or you can type `/` to add [widgets](/blocks/widgets), [calculation blocks](blocks/calculations) or [tables](blocks/tables) to explore data and numbers.

## 2 - Explore numbers: Calculations

If what you are looking for is to play with numbers, then you'll have fun with the `/calculation block`. To add one, write `/` in a new paragraph and select **Calculations**.

The calculation blocks are the place where you can work with numbers by performing operations in a natural way, powered by the [Decipad language](../language).

```deci live
2 + 2
==> 4
```

## 3 - Name your data: Variables

In a calculation block, assign names to data by using the `=` sign - we call it creating [variables](/docs/language/variables).

For now, variables can't have spaces, but you can use symbols or emojis. Don't forget that [variables](/docs/language/variables) are case-sensitive.

Call these variables throughout your notebook to reference your data on calculations.

```deci live
NameSomethingInDecipad = 300
==> 300
```

```deci live
🐙 = 300
==> 300
```

## 4 - Organize your data: Tables

Type `/` and select **Table** to add a table to your notebook.

Data in a table can be text, numbers (with or without units) or dates.
As with variables, you can name your table and use it in a calculation.

![tables](https://user-images.githubusercontent.com/76447845/146926068-463a1bc4-e70d-443d-a05b-6f49dcecf310.gif)

If you are looking to create complex tables, you can always build your own table using the [Decipad language](/docs/organising-your-data/tables).

```deci live
SimpleTable = {
  columnA = [1, 2, 3]
  columnB = [4, 5, 6]
}
==> {
  columnA = [ 1, 2, 3 ],
  columnB = [ 4, 5, 6 ]
}
```

## Share your model!

You've done it! You created your first notebook and now you can share it with the world. Click the `Share` button on the right corner of your notebook to generate a public link.
