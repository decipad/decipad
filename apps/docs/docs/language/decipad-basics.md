---
sidebar_position: 5
---

# Decipad Basics

## What is Decipad?
Decipad is an interactive document to gather information, build models in minutes and bring data-driven ideas to life.

## Get started
To get started with Decipad, you just need to create a new notebook. You can create as many notebooks as you want.

## The Notebook
Think of a notebook as a place where narrative and data coexist. In a notebook, you can create and interact with text as well as other elements such as calculation blocks and tables.

<img width="952" alt="Screenshot 2021-12-19 at 20 52 30" src="https://user-images.githubusercontent.com/76447845/146688884-1ba2367f-716d-4ac6-b564-f4b4966759b1.png">


## The `/` command
By typing `/` you can quickly access a menu of elements that you can add into a notebook. You can add as many elements as you want and anywhere in a notebook.

![slash_commands](https://user-images.githubusercontent.com/76447845/146689149-b5d01db7-7ad8-497b-9936-96d49666c516.gif)

## Start writing

When you create a new notebook, you get a blank page where you can immediately start writing. Begin typing and that paragraph becomes a text block that can be moved up and down.
Select any word or a sentence, and you'll see a menu of options that allows you to style your text in bold, italic, underlined or change it into a Heading.
If you want to add a Heading, you can always use **`/`** as a shortcut.

## Calculation Block
If what you are looking for is to play with numbers, then you'll have fun with the calculation block. The calculation block is the place where you can type numbers and perform calculations by using the Deci language.
A calculation block can have multiple lines or you can have multiple calculation blocks with only one line across the notebook. You'll be able to see the results of your operations in line and at the bottom of the calculation block
```deci live
2 + 4
Meal = 2000 USD
Individual_Cost = Meal / 12
```

## Tables

There are two ways of creating tables in a notebook.

You can use `/table` to add a table to your notebook.

![table](https://user-images.githubusercontent.com/76447845/146689603-6acd6296-ef57-4c2e-aa7a-2ce3329c57ee.gif)

You can create a table via Calculation block by using the Deci language.

```deci live
new_table = {
  column_A = [1, 2, 3]
  column_B = [4, 5, 6]
}
==> {
  column_A = [ 1, 2, 3 ],
  column_B = [ 4, 5, 6 ]
}
```
