---
sidebar_position: 8
---

# Working with time

Deci treats time a bit differently from other programming languages. Deci tries to understand and reason with time values in a way that is closer to the human understanding of it.

## Time granularity

For instance, in Deci, a time value has a granularity, which can be a second, a minute, an hour, a day, a month or a year. For instance, for Deci this time value has the granularity of a day:

```deci live
date(2022-06-30)
```

You can specify a time value to the hour:

```deci live
date(2022-06-30 16)
```

Or to the minute:

```deci live
date(2022-06-30 16:45)
```

## Time containment

You can then inquire if a certain time value is contained inside another:

```deci live
day = date(2022-06-30)
minute = date(2022-06-30 11:59)
contains(day, minute)
```

## Time durations

In Deci you can specify a time duration, which is a span of time that is not bound to specific dates.
For instance, in Deci, a span of 9 weeks and three days can be specified as:

```deci live
[9 weeks and 3 days]
```

## Time traveling

```deci live
start = date(2021-01-01)
end = start + [1 year and 6 months]
```
