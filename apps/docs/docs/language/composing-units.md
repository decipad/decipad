---
sidebar_position: 30
---

# Composing units

Units can be simple, like in `4 apples`, but it also can be composed:

```deci live
40 miles/hour
==> 40 miles/hour
```

When operating over numbers with units, Deci will try to compute the units of the new values occordingly. For instance, when multiplying numbers, Deci will also multiply the units:

```deci live
speed = 40 miles/hour
distance = speed * 4 hours
==> 160 miles
```

> Note: in the example above we're using variables to hold values.
> To declare a variable and assign it a value you can simply type `variable_name = value`.

The same goes for division:

```deci live
distance = 40 miles
duration = 2 hours
speed = distance / duration
==> 20 miles/hour
```

## Supported Units

### Length

The default length unit is `meter`.

The following are also supported:

- International Mile (`mile`, `mi`) = `1609.344 meters` = `1,760 yards`
- Yard (`yard`, `yd`) = `3 ft`
- Foot (`foot`, `ft`) = `12 inches`
- Inch (`inch`, `in`) = `0.0254 meters`

```deci live
1 mile in inches
==> 63360 inches
```

Typography & Displays:

- Point (`point`, `pt`) = `1/72.272 inches`
- Twip (`twip`) = `1/1440 inches`
- Pica (`pica`) = `12 points`

```deci live
1 point in twip
==> 19.9247 twips
```

Nautical:

- Nautical Mile (`nauticalmile`, `nmi`) = `1852 meters`
- Nautical League (`nauticalleague`, `nl`) = `3 nmi`
- Fathom (`fathom`, `ftm`) = `6 ft`

```deci live
3 nmi in nl
==> 1 nl
```

Natural Sciences:

- Ångström (`angstrom`, `Å`) = `0.1 nm`
- Attometre (`attometre`, `am`) = `1×10e−18 meters`
- Fermi (`fermi`, `fm`) = `0.000001 nm`
- Bohr (`bohr`, `a0`, `a₀`) = `5.29177210903e11 meters`

```deci live
1 angstrom in am
==> 100000000 am
```

Surveyor:

- Furlong (`furlong`, `fur`) = `220 yd`
- Chain (`chain`, `ch`) = `66 ft`
- Rod (`rod`, `rd`) = `0.25 chain`
- Link (`link`, `lnk`) = `7.92 inches`

```deci live
1 rod in link
==> 25 links
```

Astronomy:

- Astronomical unit (`austronomicalunit`, `au`) = `1.495978707×10e11 meters`
- Light Year (`lightyear`, `ly`) = `9.4607304725808×10e15 meters`
- Parsec (`parsec`, `pc`) = `30856775814913700 meters`

```deci live
63300 au in ly
==> 1.0009 ly
```

Fun:

- Rope (`rope`) = `6.096 meters`
- Hand (`hand`) = `4 inches`
- Smoot (`smoot`) = `1,702 meters`
- Marathon (`marathon`) = `42195 meters`
- League (`league`, `lea`) = `4828 m`

It takes over 26 horse races to make a marathon.

```deci live
(1 marathon in furlong) / 8
==> 26.2187(574564543068480076354092102123598186590312) furlongs
```
