---
sidebar_position: 9
---

# Converting time intervals to numbers

In Deci, a time interval can be expressed like this:

```deci live
[10 days, 5 hours]
==> [ [ 'day', 10 ], [ 'hour', 5 ] ] <null>
```

You can also calculate a time interval between two dates:

```deci live
date(2020-02-23) - date(2020-01-12)
==> [ [ 'day', 42 ] ] <null>
```

You can then convert a time interval to, let's say, days:

```deci live
date(2020-02-23) - date(2020-01-12) as days
==> Don't know how to convert
```

or hours:

```deci live
date(2020-02-23 17:35) - date(2020-01-12 05:23) as hours
==> Don't know how to convert
```

or minutes:

```deci live
date(2020-02-23 17:35) - date(2020-01-12 05:23) as minutes
==> Don't know how to convert
```

or seconds:

```deci live
date(2020-02-23 17:35:43) - date(2020-01-12 05:23:12) as seconds
==> Don't know how to convert
```

or milliseconds:

```deci live
date(2020-02-23 17:35:43) - date(2020-01-12 05:23:12) as milliseconds
==> Don't know how to convert
```
