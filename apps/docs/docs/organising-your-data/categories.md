---
sidebar_position: 150
---

# Categories

:::caution `Experimental Feature`
Categories are currently being developed. Limited availability.
:::

Categories define collections of data that share common properties.

They are defined with the keyword `categories` and wrapped by `[]`. Each category is separated using `,`:

```deci live
InternetProvider = categories["AV&T", "Zerivon"]
==> [ 'AV&T', 'Zerivon' ]
```

## Lists & Categories

Lists can use Categories to organize its contents.

For example, the List `Cost` with the category `InternetProvider` can be used to define a monthly price for each internet provider:

```deci live
InternetProvider = categories["AV&T", "Zerivon"]
Cost[InternetProvider] = 100$/month
==> [ 100 $ per month, 100 $ per month ]
```

Categories can be reused across multiple Lists.

For instance, `InternetProvider` to define `Cost` and `PhonePlan`:

```deci live
InternetProvider = categories["AV&T", "Zerivon"]
Cost[InternetProvider] = 100$/month
PhonePlan[InternetProvider] = [true, false]
==> [ true, false ]
```

## Operations

Operations applied to a categorized List are replicated.

For example, it is very easy to find the yearly subscription amount of each internet provider:

```deci live
InternetProvider = categories["AV&T", "Zerivon"]
Cost[InternetProvider] = 100$/month
Cost * (12 months)
==> [ 1200 $, 1200 $ ]
```

## Accessing Categories

Subsets of categorized Lists can the targeted using a condition.

```deci live
InternetProvider = categories["AV&T", "Zerivon"]
Cost[InternetProvider] = 100$/month
Cost[InternetProvider == "AV&T"] * (24 months)
==> [ 2400 $ ]
```

## Multiple Categories

Lists can use multiple categories

**WIP**

## previous()

**WIP**
