---
sidebar_position: 40
---

# Unit quality

Besides a quantity, units can also have a quality.

For instance, `1 kilogram of flour` and `30 grams of sugar` are both represented by units of mass with different qualities `flour` and `sugar.

**Qualities** are defined when using the keyword `of`, they make it easy to extract relation insights.

An example will make things easier to grasp:

```deci live
flour = 2 kg of flour
butter = 150 g of butter

ratio = butter / flour
==> 75 g of butter/kg of flour
```

Here's another example:

```deci live
constructionIndex = 1.6 m^2 of usefularea / m^2 of land
terrain = 600 m^2 of land

buildingArea = constructionIndex * terrain
==> 960 m² of usefularea
```
