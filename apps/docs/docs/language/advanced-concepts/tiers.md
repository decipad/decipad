---
sidebar_position: 120
---

# Brackets & Gates

There are a lot of instances where you need to apply a special formula dependinng on a threashold.
For examples:

* Performance gates in a tiered sales commission structure. When someone sells within a certain range, they may earn a higher percentage of commission. 
* A progressive tax system where each tax bracket is taxed at a different rate.



## Tiers

To make these easier to work with on Decipad, we've created a special syntax!
Its called Tiers and here's an example for a sales comission scenario.


```deci live
YourSales = $120 000

slices YourSales  {
$50 000  : tier * 5% 
$100 000 : tier * 7%
$150 000 : tier * 10%
rest : tier * 15%
max: $500 000
min: $5 0000
}
==> $50 000
```
As the sales cross the `$10,000` mark, the sales comission goes from `5%` to `7%`


## Tiers Syntax

Let's unpack the syntax.

* The Tier syntax looks a lot like the table sintax, but you will need to specify `<YourNumber>` for evaluation.

* Inside `{}` you can specify each tier threashold before `:` and the formula for each level. 

* When defining the formulas, you may use the keywork `tier` to reference `<YourNumber>` on that tier.


```
tiers <YourNumber> {
  1st tier : Formula for 1st tier
  2nd tier : Formula for 2nd tier
  nth tier : Formula for nth tier
  rest: Formula for scenarios greater than the nth tier
}
```

Optionally, you can specify a maximum and minimum value for your tier system. No matter how big or small your result may be, your tier will always return between these boudaries. Check the syntax:

```
tiers <YourNumber> {
  1st tier : Formula for 1st tier
  2nd tier : Formula for 2nd tier
  nth tier : Formula for nth tier
  max: Maximum value
  min: Minimum value
  rest: Formula for scenarios greater than the nth tier
}
```

## Tier Examples


```deci live
Performance = "Exceeds"

slices YourSales  {
$50 000  : tier * 5% 
$100 000 : tier * 7%
$150 000 : tier * 10%
rest : tier * 15%
max: 50kGBP
min: 3kGBP
}
```
