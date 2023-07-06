---
sidebar_position: 310
draft: true
---

# Define a Dimension

A dimension is a characteristic of an object that can be given different values. For example, a geographic location could have dimensions called latitude, longitude, or country.

In this example you get quotes to refurbish your kitchen:

```deci live
Quote = {
  Name = ["Bhakta Construction", "Precido Builders", "MBD Firm"],
  Price = [750 £/sqft, 900 £/sqft, 435 £/sqft]
}
==> {
  Name = [ 'Bhakta Construction', 'Precido Builders', 'MBD Firm' ],
  Price = [ 750 £/ft², 900 £/ft², 435 £/ft² ]
}
```

The final price will depend on how big the kitchen is:

```deci live
Job = {
  Name = ["Small", "Medium", "Large"],
  Size = [10 sqft, 15 sqft, 25 sqft]
}
==> {
  Name = [ 'Small', 'Medium', 'Large' ],
  Size = [ 10 ft², 15 ft², 25 ft² ]
}
```

You can now calculate quotes:

```deci live
Quote = {
  Name = ["Bhakta Construction", "Precido Builders", "MBD Firm"],
  Price = [750 gbp/sqft, 900 gbp/sqft, 435 gbp/sqft]
}
Job = {
  Name = ["Small", "Medium", "Large"],
  Size = [10 sqft, 15 sqft, 25 sqft]
}
Quote.Price * Job.Size
==> [ [ 7500 £, 11250 £, 18750 £ ], [ 9000 £, 13500 £, 22500 £ ], [ 4350 £, 6525 £, 10875 £ ] ]
```

Using dimensions has two main advantages:

1.  You will be able to add and remove characteristics without breaking your notebook
2.  In the future, you will be able to re-use dimensions across your notebooks

### Converting Units

Just like everywhere in Decipad you can convert units:

```deci live
Quote = {
  Name = ["Bhakta Construction", "Precido Builders", "MBD Firm"],
  Price = [750 £/sqft, 900 £/sqft, 435 £/sqft]
}

InMeters = {
  Name = Quote.Name,
  Price = ceil(Quote.Price in £/meter^2)
}
==> {
  Name = [ 'Bhakta Construction', 'Precido Builders', 'MBD Firm' ],
  Price = [ 8073 £·meter⁻², 9688 £·meter⁻², 4683 £·meter⁻² ]
}
```

### Supported units

Here is a list of all the units Decipad knows.

## Degrees of freedom

Any quantity has a defined number of degrees of freedom.

The space of numbers has _one_ degree of freedom. They can vary from -Infinity to +Infinity:

![One dimension axis](/img/dimensions-one-axis.svg)

But once you define a numeric value, they have 0 dimensions, since they can no longer vary. For instance, if you create a value of `3 oranges`, _that_ value of oranges has 0 degrees of freedom; it cannot change.

![Dimensions three](/img/dimensions-three.svg)

## One degree of freedom

You can define a 1-dimensional value by creating a table with at least two columns.
In the first column you place a name, and in the second column you place a value, like this:

```deci live
Cars = {
  Type = ["suv", "hybrid", "standard"],
  FuelConsumption = [ 23 miles/gallon, 45 miles/gallon, 28 miles/gallon]
}
==> {
  Type = [ 'suv', 'hybrid', 'standard' ],
  FuelConsumption = [ 23 miles per gallon, 45 miles per gallon, 28 miles per gallon ]
}
```

In the previous example, the column named `FuelConsumption` is indexed by `Type`. You can access the fuel consumption values using the `.` character like this:

```deci live
Cars = {
  Type = ["suv", "hybrid", "standard"],
  FuelConsumption = [ 23 miles/gallon, 45 miles/gallon, 28 miles/gallon]
}

Cars.FuelConsumption
==> [ 23 miles per gallon, 45 miles per gallon, 28 miles per gallon ]
```

This column (`Cars.FuelConsumption`) is a one-dimensional value. Given an index value, it can have, in this case, one of three values (23, 45 or 28 miles per gallon).

## Two degrees of freedom

We can also declare a time value that also has one degree of freedom that is a sequence of years:

```deci live
Year = [date(2020) .. date(2025) by year]
==> [ 2020, 2021, 2022, 2023, 2024, 2025 ]
```

Which we now can use to calculate an interest rate and the price of fuel per year:

```deci live
Year = [date(2020) .. date(2025) by year]

BaseFuelPrice = 4 USD/gallon

Fuel = {
  Year,
  InterestRateFromYear = 1.08 ** (Year - date(2020) as years),
  Price = round(BaseFuelPrice * InterestRateFromYear, 2)
}
==> {
  Year = [ 1 Years ],
  Price = [ 4 $·InterestRateFromYear per gallon ]
}
```

We can now relate both `Cars.FuelConsumption` and `Fuel.Price` to know how many dollars you need to spend to travel one mile:

```deci live
Cars = {
  Type = ["suv", "hybrid", "standard"],
  FuelConsumption = [ 23 miles/gallon, 45 miles/gallon, 28 miles/gallon]
}

Year = [date(2020) .. date(2025) by year]

BaseFuelPrice = 4 USD/gallon

Fuel = {
  Year,
  InterestRateFromYear = 1.08 ** (Year - date(2020) as years),
  Price = round(BaseFuelPrice * InterestRateFromYear, 2)
}

round(Fuel.Price / Cars.FuelConsumption, 2)
==> [ [ 0.17 InterestRateFromYears·$ per mile, 0.09 InterestRateFromYears·$ per mile, 0.14 InterestRateFromYears·$ per mile ] ]
```

## The over directive

If you find that your values have too many degrees of freedom, you might want to generalize a bit. For example, by using the `total` function:

```deci live
Cars = {
  Type = ["suv", "hybrid", "standard"],
  FuelConsumption = [ 23 miles/gallon, 45 miles/gallon, 28 miles/gallon]
}

BaseFuelPrice = 4 USD/gallon

Fuel = {
  Year = [date(2020) .. date(2025) by year],
  InterestRateFromYear = 1.08 ** (Year - date(2020) as years),
  Price = round(BaseFuelPrice * InterestRateFromYear, 2)
}

EstimatedUsage = 100000 miles

GallonsSpent = (1 / Cars.FuelConsumption) * EstimatedUsage
DollarsSpentPerYear = round(Fuel.Price * GallonsSpent)

total(DollarsSpentPerYear)
==> [ 40566 $, 43812 $, 47361 $, 51113 $, 55170 $, 59632 $ ]
```

This should display the total on a per-year basis. This is because `Consumption`'s first degree of freedom is based on the Fuel table. But this doesn't make sense for us unless we're going to buy all 3 cars.

We want to know how much we would spend per car in this time period. To do so, we need to replace the last line with `total(DollarsSpentPerYear over Cars)`, meaning it would calculate the total per car.

```deci live
Cars = {
  Type = ["suv", "hybrid", "standard"],
  FuelConsumption = [ 23 miles/gallon, 45 miles/gallon, 28 miles/gallon]
}

BaseFuelPrice = 4 USD/gallon

Fuel = {
  Year = [date(2020) .. date(2025) by year],
  InterestRateFromYear = 1.08 ** (Year - date(2020) as years),
  Price = round(BaseFuelPrice * InterestRateFromYear, 2)
}

EstimatedUsage = 100000 miles

GallonsSpent = (1 / Cars.FuelConsumption) * EstimatedUsage
DollarsSpentPerYear = round(Fuel.Price * GallonsSpent)

total(DollarsSpentPerYear over Cars)
==> Error in operation "total" (type-error): Unknown category Cars
```

## Another example of dimensions combined with unit conversions

We can have operations and unit conversions work accross dimensions, like in this example where we show how long each animal would take to run 1.75 marathons:

```deci live
Animals = {
  Name = ["Person", "Falcon", "Turtle"]
  Speed = [27.33 mph, 55 mph, 22 mph]
}

Race = {
  Name = ["Quarter", "Half", "Marathon"]
  Distance = [0.25 marathon, 0.5 marathon, 1 marathon]
}

Hours = sum(Race.Distance / Animals.Speed over Animals) in hours
==> Error in operation "sum" (type-error): Unknown category Animals
```

> **Challenge**: Try tweaking the units above to see how many seconds or days it takes for each animal to complete all three races.
