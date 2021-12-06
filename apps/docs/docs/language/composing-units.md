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
==> 63,360 inches
```

Typography & Displays:

- Point (`point`, `pt`) = `1/72.272 inches`
- Twip (`twip`) = `1/1440 inches`
- Pica (`pica`) = `12 points`

```deci live
1 point in twip
==> 19.9247288 twips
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
==> 100,000,000 am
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
==> 1.000931719041647 ly
```

Fun:

- Rope (`rope`) = `6.096 meters`
- Hand (`hand`) = `4 inches`
- Smoot (`smoot`) = `1,702 meters`
- Marathon (`marathon`) = `42195 meters`
- League (`league`, `lea`) = `4828 m`

It takes 210 horse races to make a marathon. Apparently.

```deci live
210 furlong in marathon
==> 1.001(191610380376821898329185922502666192676857447564877355136864557412015641663704230359047280483469605403483825097760398151439744045503021685033771773906861002488446498400284393885531461073586917881265552790615001777461784571631709918236757909704941343761109136153572698186988979736935655883398506932100959829363668681123355847849271240668325630998933522929257020974049057945254177035193743334518307856381087806612157838606469960895840739424102381798791325986491290437255599004621400639886242445787415570565232847493778883753999289015286171347316032705296836118023462495556345538570920725204408105225737646640597227159616068254532527550657660860291503732669747600426590828297)  marathons
```
