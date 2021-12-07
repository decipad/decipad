---
sidebar_position: 390
---

# Appendix A: Supported units

Deci supports the following units, and compositions of them:

## Length units

The default length unit is Meter (`meter`, `m`).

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

## Area units

The default length unit is Square Meter (`squaremeter`, `m2`, `m²`).

The following are also supported:

- Square Kilometer (`squarekilometre`, `km2`, `km²`) = `10e6 m2`
- Square Mile (`squaremile`, `sqmi`) = `2,589,988.110336 m2` = `3,097,600 sqyd`
- Square Yard (`squareyard`, `sqyd`) = `9 sqft`
- Square Foot (`squarefoot`, `sqft`) = `144 sqin`
- Square Inch (`squareinch`, `sqin`) = `0.00064516 m2`

```deci live
(1 mi * 1mi in m^2) == (1 sqmi in m2)
==> true
```

Natural Sciences:

- Barn (`barn`, `b`) = `10e−28 m2`

Surveyor:

- Hectare (`hectare`, `ha`) = `10,000 m2`
- Are (`are`, `a`) = `100 m2`
- Acre (`acre`, `ac`) = `4840 sqyd`
- Barony (`barony`) = `4000 ac`

```deci live
1 ac in sqyd
==> 4840 sqyd
```

## Volume units

The default length unit is Square Meter (`cubicmeter`, `m3`, `m²`).

The following are also supported:

- Liter (`liter`, `l`) = `0.001 m3`
- Barrel (`barrel`, `bl`) = `36 gal`
- Gallon (`gallon`, `gal`) = `4.54609 liters`

```deci live
1 barrel in gallon
==> 36 gallon
```

## Pressure units

- **atmosphere**, atm
- Pascal, Pa
- Bar, Ba
- Torr, mmHg
- PSI

## Energy units

- **joule**
- calorie

## Force units

- **Newton**, N

## Mass units

- **gram**, gr, g
- pound
- ounce
- ton

## Temperature units

- **kelvin**, °K
- celsius, °C
- fahrenheit, °F

## Time units

- **second**
- millisecond
- minute
- hour
- day
- week
- month
- year

## Frequency units

- **Hertz**, Hz

## Information units

- **bit**
- byte

## Power units

- **Watt**, W

## Substance units

- **mole**

## Electric current units

- **Ampere**, amp

## Electric charge units

- **Coulomb**, C

## Electrical capacitance

- **Farad**, F

## Electrical resistance

- **Ohm**, Ω

## Voltage

- **Volts**, V
