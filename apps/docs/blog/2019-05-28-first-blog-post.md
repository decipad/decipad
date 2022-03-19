---
slug: deci-language
title: The Deci language
authors: [pgte]
tags: [deci, low-code, no-code, language]
---

# Why another language and what’s fundamentally different from others

Deci is a new language we created to help users model and analyse quantitative data.

In this article we’ll explore:

- other languages used to model quantitative data
- their pitfalls and how we plan to address them:
  - lack of understanding the meaning and context behind the numbers (units)
  - date granularity
  - dealing with dimensions transparently
  - collaborating while modelling or analysing
  - dealing with uncertainty
  - planning scenarios

## A small slice of history

Computers started as fast custom-purpose calculation machines. Initially, computers were hardware that was built with a single purpose like to calculate the trajectory of a bullet, decrypt a message or predict tides.
But soon, as hardware progressed, people started building generic-purpose computers. Before these, the inputs you gave a computer **were** the program, but with the multi-purpose and generic computers, they were programmable.

The language of programming a computer evolved from setting some switches to storing some machine code in a piece of memory. The CPU would run the program in that memory and performed the low-level hardware operations that were dictated.

But programming these computers was difficult: you had to know many details of the hardware this _software_ would be running on, and you had to provide the instructions in a way that the computer would understand: in the form of binary-encoded numbers that were then decoded by the hardware. This was no easy task.

To help with that, people created assembly languages. Instead of the number of the operation, you would write the name of that operation, and instead of the number of the register, you would write the name of the register, and so on. This language was then translated into the machine code the computer would understand.

But even with assembly languages, programming was a hard task. The programmer still needed to understand the hardware very well and all the operations that that CPU supported. Also, it was verbose: for instance, in order to perform a relatively simple arithmetic operation, you had to create many languages of assembly code.

Then the first so-called high-level languages like COBOL or FORTRAN appeared. These were languages that were more terse and easier to understand, but still required highly specialized individuals to be trained and paid to program.

Since then, many other so-called high-level languages have appeared, each one specialized in different areas. Some were more approachable and more forgiving (like Python or Ruby), and others were more powerful and performant (like C), but less helpful and forgiving in their nature.

## Spreadsheets and the democratisation of programming

In 1979 Visicalc was released. It ran on Apple II computers and was the first spreadsheet program. Instantly, Visicalc demonstrated the utility of personal computers. Visicalc introduced a matrix where the user could input numbers on each cell. The user also could, instead of a number, use a formula with other cells as arguments.

Now, tasks that used to take many hours by hand or that required a specialized programmer to create on an expensive computer, was available on an affordable personal computer to anyone that knew how to type.

With Visicalc and all the following spreadsheet applications, people built many different types of application: data entry, payroll, taxes, accounting, operational planning, logistics, forecasts and many others.

That revolution allowed at the time, and still allows, businesses and people to defer the cost of an expensive off-the-shelf or a custom-built piece of software, allowing them to quickly create and adapt the software to their needs.

This revolution has had many benefits, but also it came with some problems. Before we analyze those problems, let's first see what types of tasks and problems people build software for.

## Programming tasks and the different goals and mindsets of programming

There are many different tasks and purposes that people build software for, but they generally fit in a small set of buckets. Here I touch in some of those buckets that are more relevant to this conversation.

### Creating models

One of the ways that people use software is to model past, present or future reality. These models then may be used to plan, to create forecasts or to create different scenarios so that they can make a decision.

### Analyzing

In this mode, people use computers to analyze the past, with different purposes. They may want to extract the behavior of a system in order to make better predictions, or they may want to extract indicators that will help them make decisions.

### Managing work flow

Organizations need to organize the work between their workers. The planning and execution of that plan requires many channels of registration and communication. Computer programs have come to help us tremendously in that regard.

### Commmunicating

People need to communicate with one another in many and varying forms. Messaging, social networks, and e-mail applications fall intro this category. But also tools like Word or Powerpoint, they're also used for communicating, either with your future self or with others.

- Problems with current programming tools and solutions

## Overview

- State of the art
  - A small slice of history
    - Evolution of programming and productivity
    - Low-level programming into high-level languages
  - Democratisation of programming
  - Low-code and no-code tools
  - Spreadsheets and programming
  - A new language
- Programming tasks and the different goals and mindsets of programming
  - Modelling,
  - Analysing
  - Managing work flow
  - Communicating (to your future self or someone else)
- Problems with current programming tools and solutions
  - Modelling: meaning and context behind numbers
    - Units
    - Subjects
  - Modelling: the meaning of time: date granularity
    - What is a year
    - What is a milisecond
  - Modelling: managing the difference between values and dimensional values
    - A single number
    - Why and how we make our models more complex
    - The many ways we deal with multi-dimensional values
  - Collaborating
    - Explaining and delegating a model or analytical process to other people
    - Collaborating on a document
    - Document and computation reuse
    - Getting data out of silos
  - Communicating (static documents versus dynamic documents)
  - Dealing with uncertainty
  - Planning scenarios
  -
