use super::types::{DeciCommon, DeciFloat, DeciFrac, DeciValue, NCol};
use conv::ApproxInto;
use num::{
    integer::{gcd, lcm},
    Zero,
};
use std::{
    cmp::min,
    ops::{Add, Div, Mul, Sub},
};

///
/// This file contains the implementation functions for Rust primitives
/// that represent DeciValues in Rustland.
///

/* ----Implements DeciCommon for DeciFloat and DeciFrac (Trait mainly to ensure functions that could get used on either are implemented)---- */
impl DeciCommon for DeciFloat {
    fn get_frac(&self) -> (i64, i64) {
        if self.val == 0.0 {
            return (0, 1);
        }

        let mut exponent = 0;
        let mut fraction = self.val;

        while fraction.fract() != 0.0 {
            fraction *= 2.0;
            exponent += 1;
        }

        (fraction as i64, 1 << exponent)
    }

    fn get_float(&self) -> f64 {
        self.val
    }

    fn reduce(&mut self) {}

    fn to_frac(&self) -> DeciFrac {
        let (n, d) = self.get_frac();
        DeciFrac {
            n,
            d,
            inf: self.inf,
            und: self.und,
        }
    }

    fn to_float(&self) -> DeciFloat {
        *self
    }
}

impl DeciCommon for DeciFrac {
    fn get_frac(&self) -> (i64, i64) {
        (self.n, self.d)
    }

    fn get_float(&self) -> f64 {
        self.n as f64 / self.d as f64
    }

    fn reduce(&mut self) {
        let gcd = gcd(self.n.abs() as u64, self.d as u64);
        self.n = self.n / gcd as i64;
        self.d = self.d / gcd as i64;
    }

    fn to_frac(&self) -> DeciFrac {
        *self
    }

    fn to_float(&self) -> DeciFloat {
        DeciFloat {
            val: self.get_float(),
            inf: self.inf,
            und: self.und,
        }
    }
}

impl DeciResult {
    pub fn get_frac(&self) -> (i64, i64) {
        let frac = self.to_frac();
        match frac {
            DeciResult::Fraction(n, d) => (n, d),
            _ => panic!("Unreachable type error"),
        }
    }

    pub fn get_float(&self) -> f64 {
        match self.to_float() {
            DeciResult::Float(a) => a,
            _ => panic!("Unreachable type error"),
        }
    }

    pub fn reduce(&mut self) {
        match self {
            DeciResult::Fraction(n, d) => {
                let gcd = gcd(n.abs() as u64, *d as u64);
                let mut neg = 1;
                if *n < 0 {
                    neg = -1;
                }
                *n = neg * *n / gcd as i64;
                *d = *d / gcd as i64;
            }
            DeciResult::Column(items) => {
                for item in items.iter_mut() {
                    item.reduce();
                }
            }
            _ => (),
        }
    }

    pub fn to_frac(&self) -> DeciResult {
        match self {
            DeciResult::Fraction(n, d) => DeciResult::Fraction(*n, *d),
            DeciResult::Float(a) => {
                if *a == 0.0 {
                    return DeciResult::Fraction(0, 1);
                }

                let mut exp = 0;
                let mut frac = *a;

                while frac.fract() != 0.0 {
                    frac *= 2.0;
                    exp += 1;
                }

                DeciResult::Fraction(frac as i64, 1 << exp)
            }
            DeciResult::Column(items) => {
                DeciResult::Column(items.iter().map(|x| x.to_frac()).collect())
            }
            _ => panic!("Cannot convert type to frac"),
        }
    }

    pub fn to_float(&self) -> DeciResult {
        match self {
            DeciResult::Fraction(n, d) => DeciResult::Float(*n as f64 / *d as f64),
            DeciResult::Float(a) => DeciResult::Float(*a),
            DeciResult::Column(items) => {
                DeciResult::Column(items.iter().map(|x| x.to_float()).collect())
            }
            _ => panic!("Cannot convert type to float"),
        }
    }
}

/* ----Implements basic arithmetic functions for DeciFloat and DeciFrac---- */

impl Add for DeciFloat {
    type Output = DeciFloat;

    fn add(self, other: DeciFloat) -> DeciFloat {
        DeciFloat {
            val: self.val + other.val,
            inf: self.inf || other.inf,
            und: self.und || other.und,
        }
    }
}

impl Add for DeciFrac {
    type Output = DeciFrac;

    fn add(self, other: DeciFrac) -> DeciFrac {
        let denlcm = lcm(self.d, other.d);
        DeciFrac {
            n: (self.n * denlcm / self.d) + (other.n * denlcm / other.d),
            d: denlcm,
            inf: self.inf || other.inf,
            und: self.und || other.und,
        }
    }
}

impl Add<DeciFrac> for DeciFloat {
    type Output = DeciFrac;

    fn add(self, other: DeciFrac) -> DeciFrac {
        other + self.to_frac()
    }
}

impl Add<DeciFloat> for DeciFrac {
    type Output = DeciFrac;

    fn add(self, other: DeciFloat) -> DeciFrac {
        self + other.to_frac()
    }
}

impl Add for DeciResult {
    type Output = DeciResult;

    fn add(self, other: DeciResult) -> DeciResult {
        match (self, other) {
            (DeciResult::Float(a), DeciResult::Float(b)) => DeciResult::Float(a + b),
            (DeciResult::Float(a), DeciResult::Fraction(n, d)) => {
                DeciResult::Float(a).to_frac() + DeciResult::Fraction(n, d)
            }
            (DeciResult::Float(a), DeciResult::Column(items)) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| x.clone() + DeciResult::Float(a))
                    .collect(),
            ),

            (DeciResult::Fraction(n, d), DeciResult::Float(a)) => {
                DeciResult::Fraction(n, d) + DeciResult::Float(a).to_frac()
            }
            (DeciResult::Fraction(n1, d1), DeciResult::Fraction(n2, d2)) => {
                let denlcm = lcm(d1, d2);
                DeciResult::Fraction((n1 * denlcm / d1) + (n2 * denlcm / d2), denlcm)
            }
            (DeciResult::Fraction(n, d), DeciResult::Column(items)) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| x.clone() + DeciResult::Fraction(n, d))
                    .collect(),
            ),

            (DeciResult::Column(items), DeciResult::Float(a)) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| x.clone() + DeciResult::Float(a))
                    .collect(),
            ),
            (DeciResult::Column(items), DeciResult::Fraction(n, d)) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| x.clone() + DeciResult::Fraction(n, d))
                    .collect(),
            ),
            (DeciResult::Column(items1), DeciResult::Column(items2)) => DeciResult::Column(
                items1
                    .iter()
                    .zip(items2.iter())
                    .map(|(a, b)| a.clone() + b.clone())
                    .collect(),
            ),
            _ => panic!("Cannot add these types"),
        }
    }
}

impl<T> Add<T> for DeciResult
where
    T: ApproxInto<f64> + Copy,
{
    type Output = DeciResult;

    fn add(self, other: T) -> DeciResult {
        self + DeciResult::Float(other.approx_into().unwrap())
    }
}

impl<T> Add<T> for DeciFrac
where
    T: ApproxInto<f64> + Copy,
{
    type Output = DeciFrac;

    fn add(self, other: T) -> DeciFrac {
        let val = DeciFloat {
            val: other.approx_into().unwrap(),
            inf: false,
            und: false,
        };
        self + val
    }
}

impl<T> Add<T> for DeciFloat
where
    T: ApproxInto<f64> + Copy,
{
    type Output = DeciFloat;

    fn add(self, other: T) -> DeciFloat {
        DeciFloat {
            val: self.val + other.approx_into().unwrap(),
            inf: self.inf,
            und: self.und,
        }
    }
}

impl Sub for DeciFloat {
    type Output = DeciFloat;

    fn sub(self, other: DeciFloat) -> DeciFloat {
        DeciFloat {
            val: self.val - other.val,
            inf: self.inf || other.inf,
            und: self.und || other.und,
        }
    }
}

impl Sub for DeciFrac {
    type Output = DeciFrac;

    fn sub(self, other: DeciFrac) -> DeciFrac {
        let denlcm = lcm(self.d, other.d);
        DeciFrac {
            n: (self.n * denlcm / self.d) - (other.n * denlcm / other.d),
            d: denlcm,
            inf: self.inf || other.inf,
            und: self.und || other.und,
        }
    }
}

impl Sub<DeciFrac> for DeciFloat {
    type Output = DeciFrac;

    fn sub(self, other: DeciFrac) -> DeciFrac {
        self.to_frac() - other
    }
}

impl Sub<DeciFloat> for DeciFrac {
    type Output = DeciFrac;

    fn sub(self, other: DeciFloat) -> DeciFrac {
        self - other.to_frac()
    }
}

impl Sub for DeciResult {
    type Output = DeciResult;

    fn sub(self, other: DeciResult) -> DeciResult {
        match (self, other) {
            (DeciResult::Float(a), DeciResult::Float(b)) => DeciResult::Float(a - b),
            (DeciResult::Float(a), DeciResult::Fraction(n, d)) => {
                DeciResult::Float(a).to_frac() - DeciResult::Fraction(n, d)
            }
            (DeciResult::Float(a), DeciResult::Column(items)) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| x.clone() - DeciResult::Float(a))
                    .collect(),
            ),

            (DeciResult::Fraction(n, d), DeciResult::Float(a)) => {
                DeciResult::Fraction(n, d) - DeciResult::Float(a).to_frac()
            }
            (DeciResult::Fraction(n1, d1), DeciResult::Fraction(n2, d2)) => {
                let denlcm = lcm(d1, d2);
                DeciResult::Fraction((n1 * denlcm / d1) - (n2 * denlcm / d2), denlcm)
            }
            (DeciResult::Fraction(n, d), DeciResult::Column(items)) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| x.clone() - DeciResult::Fraction(n, d))
                    .collect(),
            ),

            (DeciResult::Column(items), DeciResult::Float(a)) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| x.clone() - DeciResult::Float(a))
                    .collect(),
            ),
            (DeciResult::Column(items), DeciResult::Fraction(n, d)) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| x.clone() - DeciResult::Fraction(n, d))
                    .collect(),
            ),
            (DeciResult::Column(items1), DeciResult::Column(items2)) => DeciResult::Column(
                items1
                    .iter()
                    .zip(items2.iter())
                    .map(|(a, b)| a.clone() - b.clone())
                    .collect(),
            ),
            _ => panic!("Cannot subtract these types"),
        }
    }
}

impl<T> Sub<T> for DeciFrac
where
    T: ApproxInto<f64> + Copy,
{
    type Output = DeciFrac;

    fn sub(self, other: T) -> DeciFrac {
        let val = DeciFloat {
            val: other.approx_into().unwrap(),
            inf: false,
            und: false,
        };
        self - val
    }
}

impl<T> Sub<T> for DeciFloat
where
    T: ApproxInto<f64> + Copy,
{
    type Output = DeciFloat;

    fn sub(self, other: T) -> DeciFloat {
        DeciFloat {
            val: self.val - other.approx_into().unwrap(),
            inf: self.inf,
            und: self.und,
        }
    }
}

impl<T> Sub<T> for DeciResult
where
    T: ApproxInto<f64> + Copy,
{
    type Output = DeciResult;

    fn sub(self, other: T) -> DeciResult {
        self - DeciResult::Float(other.approx_into().unwrap())
    }
}

impl Mul for DeciFloat {
    type Output = DeciFloat;

    fn mul(self, other: DeciFloat) -> DeciFloat {
        DeciFloat {
            val: self.val * other.val,
            inf: self.inf || other.inf,
            und: self.und || other.und,
        }
    }
}

impl Mul for DeciFrac {
    type Output = DeciFrac;

    fn mul(self, other: DeciFrac) -> DeciFrac {
        DeciFrac {
            n: self.n * other.n,
            d: self.d * other.d,
            inf: self.inf || other.inf,
            und: self.und || other.und,
        }
    }
}

impl Mul for DeciResult {
    type Output = DeciResult;

    fn mul(self, other: DeciResult) -> DeciResult {
        match (self, other) {
            (DeciResult::Float(a), DeciResult::Float(b)) => DeciResult::Float(a * b),
            (DeciResult::Float(a), DeciResult::Fraction(n, d)) => {
                DeciResult::Float(a).to_frac() * DeciResult::Fraction(n, d)
            }
            (DeciResult::Float(a), DeciResult::Column(items)) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| x.clone() * DeciResult::Float(a))
                    .collect(),
            ),

            (DeciResult::Fraction(n, d), DeciResult::Float(a)) => {
                DeciResult::Fraction(n, d) * DeciResult::Float(a).to_frac()
            }
            (DeciResult::Fraction(n1, d1), DeciResult::Fraction(n2, d2)) => {
                DeciResult::Fraction(n1 * n2, d1 * d2)
            }
            (DeciResult::Fraction(n, d), DeciResult::Column(items)) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| x.clone() * DeciResult::Fraction(n, d))
                    .collect(),
            ),

            (DeciResult::Column(items), DeciResult::Float(a)) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| x.clone() * DeciResult::Float(a))
                    .collect(),
            ),
            (DeciResult::Column(items), DeciResult::Fraction(n, d)) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| x.clone() * DeciResult::Fraction(n, d))
                    .collect(),
            ),
            (DeciResult::Column(items1), DeciResult::Column(items2)) => DeciResult::Column(
                items1
                    .iter()
                    .zip(items2.iter())
                    .map(|(a, b)| a.clone() * b.clone())
                    .collect(),
            ),
            _ => panic!("Cannot multiply these types"),
        }
    }
}

impl Mul<DeciFrac> for DeciFloat {
    type Output = DeciFrac;

    fn mul(self, other: DeciFrac) -> DeciFrac {
        other * self.to_frac()
    }
}

impl Mul<DeciFloat> for DeciFrac {
    type Output = DeciFrac;

    fn mul(self, other: DeciFloat) -> DeciFrac {
        self * other.to_frac()
    }
}

impl<T> Mul<T> for DeciResult
where
    T: ApproxInto<f64> + Copy,
{
    type Output = DeciResult;
    fn mul(self, other: T) -> DeciResult {
        self * DeciResult::Float(other.approx_into().unwrap())
    }
}

impl<T> Mul<T> for DeciFrac
where
    T: ApproxInto<f64> + Copy,
{
    type Output = DeciFrac;
    fn mul(self, other: T) -> DeciFrac {
        let val = DeciFloat {
            val: other.approx_into().unwrap(),
            inf: false,
            und: false,
        };
        self * val
    }
}

impl<T> Mul<T> for DeciFloat
where
    T: ApproxInto<f64> + Copy,
{
    type Output = DeciFloat;

    fn mul(self, other: T) -> DeciFloat {
        DeciFloat {
            val: self.val * other.approx_into().unwrap(),
            inf: self.inf,
            und: self.und,
        }
    }
}

impl Div for DeciFloat {
    type Output = DeciFloat;

    fn div(self, other: DeciFloat) -> DeciFloat {
        DeciFloat {
            val: if other.val != 0.0 && !other.inf && !other.und {
                self.val / other.val
            } else {
                0.0
            },
            inf: self.inf || other.val == 0.0,
            und: self.und || other.inf || other.und,
        }
    }
}

impl Div for DeciFrac {
    type Output = DeciFrac;

    fn div(self, other: DeciFrac) -> DeciFrac {
        DeciFrac {
            n: self.n * other.d,
            d: other.n * self.d,
            inf: self.inf || other.d == 0,
            und: self.und || other.und,
        }
    }
}

impl Div for DeciResult {
    type Output = DeciResult;

    fn div(self, other: DeciResult) -> DeciResult {
        match (self, other) {
            (DeciResult::Float(a), DeciResult::Float(b)) => DeciResult::Float(a / b),
            (DeciResult::Float(a), DeciResult::Fraction(n, d)) => {
                DeciResult::Float(a).to_frac() / DeciResult::Fraction(n, d)
            }
            (DeciResult::Float(a), DeciResult::Column(items)) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| x.clone() / DeciResult::Float(a))
                    .collect(),
            ),

            (DeciResult::Fraction(n, d), DeciResult::Float(a)) => {
                DeciResult::Fraction(n, d) / DeciResult::Float(a).to_frac()
            }
            (DeciResult::Fraction(n1, d1), DeciResult::Fraction(n2, d2)) => {
                DeciResult::Fraction(n1 * d2, d1 * n2)
            }
            (DeciResult::Fraction(n, d), DeciResult::Column(items)) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| x.clone() / DeciResult::Fraction(n, d))
                    .collect(),
            ),

            (DeciResult::Column(items), DeciResult::Float(a)) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| x.clone() / DeciResult::Float(a))
                    .collect(),
            ),
            (DeciResult::Column(items), DeciResult::Fraction(n, d)) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| x.clone() / DeciResult::Fraction(n, d))
                    .collect(),
            ),
            (DeciResult::Column(items1), DeciResult::Column(items2)) => DeciResult::Column(
                items1
                    .iter()
                    .zip(items2.iter())
                    .map(|(a, b)| a.clone() / b.clone())
                    .collect(),
            ),
            _ => panic!("Cannot divide these types"),
        }
    }
}

impl Div<DeciFrac> for DeciFloat {
    type Output = DeciFrac;

    fn div(self, other: DeciFrac) -> DeciFrac {
        self.to_frac() / other
    }
}

impl Div<DeciFloat> for DeciFrac {
    type Output = DeciFrac;

    fn div(self, other: DeciFloat) -> DeciFrac {
        self / other.to_frac()
    }
}

impl<T> Div<T> for DeciResult
where
    T: ApproxInto<f64> + Copy,
{
    type Output = DeciResult;

    fn div(self, other: T) -> DeciResult {
        self / DeciResult::Float(other.approx_into().unwrap())
    }
}

impl<T> Div<T> for DeciFrac
where
    T: ApproxInto<f64> + Copy,
{
    type Output = DeciFrac;

    fn div(self, other: T) -> DeciFrac {
        let val = DeciFloat {
            val: other.approx_into().unwrap(),
            inf: false,
            und: false,
        };
        self / val
    }
}

impl<T> Div<T> for DeciFloat
where
    T: ApproxInto<f64> + Copy,
{
    type Output = DeciFloat;

    fn div(self, other: T) -> DeciFloat {
        DeciFloat {
            val: self.val / other.approx_into().unwrap(),
            inf: self.inf,
            und: self.und,
        }
    }
}

impl NCol {
    pub fn from_frac(nums: Vec<i64>, dens: Vec<i64>) -> NCol {
        assert_eq!(nums.len(), dens.len());

        let mut fracs = vec![];
        for (n, d) in nums.iter().zip(dens.iter()) {
            fracs.push(DeciFrac {
                n: *n,
                d: *d,
                inf: false,
                und: false,
            });
        }
        NCol::FracCol(fracs)
    }

    pub fn from_float(nums: Vec<f64>) -> NCol {
        let mut floats = vec![];
        for n in nums.iter() {
            floats.push(DeciFloat {
                val: *n,
                inf: false,
                und: false,
            });
        }
        NCol::FloatCol(floats)
    }

    pub fn from_decifrac(fracs: Vec<DeciFrac>) -> NCol {
        NCol::FracCol(fracs)
    }

    pub fn from_decifloat(floats: Vec<DeciFloat>) -> NCol {
        NCol::FloatCol(floats)
    }

    pub fn to_float(&self) -> NCol {
        match self {
            NCol::FloatCol(a) => NCol::from_decifloat(a.to_vec()),
            NCol::FracCol(a) => NCol::from_decifloat(a.iter().map(|x| x.to_float()).collect()),
        }
    }

    pub fn to_frac(&self) -> NCol {
        match self {
            NCol::FloatCol(a) => NCol::from_decifrac(a.iter().map(|x| x.to_frac()).collect()),
            NCol::FracCol(a) => NCol::from_decifrac(a.to_vec()),
        }
    }

    pub fn sum_float(&self) -> DeciFloat {
        match self {
            NCol::FloatCol(a) => {
                let mut sum = DeciFloat::zero();
                for val in a.iter() {
                    sum = sum + *val;
                }
                sum
            }
            NCol::FracCol(a) => {
                let mut sum = DeciFloat::zero();
                for val in a.iter() {
                    sum = sum + val.to_float();
                }
                sum
            }
        }
    }

    pub fn sum_frac(&self) -> DeciFrac {
        match self {
            NCol::FloatCol(a) => {
                let mut sum = DeciFloat::zero();
                for val in a.iter() {
                    sum = sum + *val;
                }
                sum.to_frac()
            }
            NCol::FracCol(a) => {
                let mut sum = DeciFrac::zero();
                for val in a.iter() {
                    sum = sum + *val;
                }
                sum
            }
        }
    }

    pub fn len(&self) -> usize {
        match self {
            NCol::FloatCol(a) => a.len(),
            NCol::FracCol(a) => a.len(),
        }
    }

    pub fn get_slice(&self, start: usize, end: usize) -> NCol {
        match self {
            NCol::FloatCol(a) => NCol::from_decifloat(a[start..end].to_vec()),
            NCol::FracCol(a) => NCol::from_decifrac(a[start..end].to_vec()),
        }
    }

    pub fn to_vec_frac(&self) -> Vec<(i64, i64)> {
        match self {
            NCol::FracCol(a) => a.iter().map(|x| x.get_frac()).collect(),
            NCol::FloatCol(a) => a.iter().map(|x| x.get_frac()).collect(),
        }
    }

    pub fn to_vec_float(&self) -> Vec<f64> {
        match self {
            NCol::FracCol(a) => a.iter().map(|x| x.get_float()).collect(),
            NCol::FloatCol(a) => a.iter().map(|x| x.get_float()).collect(),
        }
    }

    pub fn min_frac(&self) -> Vec<i64> {
        match self {
            NCol::FracCol(a) => {
                let mut minfrac = a[0];
                for frac in a.iter().skip(1) {
                    if *frac < minfrac {
                        minfrac = *frac;
                    }
                }
                vec![minfrac.n, minfrac.d]
            }
            NCol::FloatCol(a) => {
                let mut minval = a[0];
                for val in a.iter().skip(1) {
                    if *val < minval {
                        minval = *val;
                    }
                }
                let minfrac = minval.to_frac();
                vec![minfrac.n, minfrac.d]
            }
        }
    }

    pub fn max_frac(&self) -> Vec<i64> {
        match self {
            NCol::FracCol(a) => {
                let mut maxfrac = a[0];
                for frac in a.iter().skip(1) {
                    if *frac > maxfrac {
                        maxfrac = *frac;
                    }
                }
                vec![maxfrac.n, maxfrac.d]
            }
            NCol::FloatCol(a) => {
                let mut maxval = a[0];
                for val in a.iter().skip(1) {
                    if *val > maxval {
                        maxval = *val;
                    }
                }
                let maxfrac = maxval.to_frac();
                vec![maxfrac.n, maxfrac.d]
            }
        }
    }

    pub fn eq_num(&self, num: DeciFrac) -> Vec<bool> {
        match self {
            NCol::FracCol(a) => a.iter().map(|x| *x == num).collect(),
            NCol::FloatCol(a) => a.iter().map(|x| *x == num).collect(),
        }
    }

    pub fn gt_num(&self, num: DeciFrac) -> Vec<bool> {
        match self {
            NCol::FracCol(a) => a.iter().map(|x| *x > num).collect(),
            NCol::FloatCol(a) => a.iter().map(|x| *x > num).collect(),
        }
    }
    pub fn ge_num(&self, num: DeciFrac) -> Vec<bool> {
        match self {
            NCol::FracCol(a) => a.iter().map(|x| *x >= num).collect(),
            NCol::FloatCol(a) => a.iter().map(|x| *x >= num).collect(),
        }
    }
    pub fn lt_num(&self, num: DeciFrac) -> Vec<bool> {
        match self {
            NCol::FracCol(a) => a.iter().map(|x| *x < num).collect(),
            NCol::FloatCol(a) => a.iter().map(|x| *x < num).collect(),
        }
    }
    pub fn le_num(&self, num: DeciFrac) -> Vec<bool> {
        match self {
            NCol::FracCol(a) => a.iter().map(|x| *x <= num).collect(),
            NCol::FloatCol(a) => a.iter().map(|x| *x <= num).collect(),
        }
    }
}

impl DeciResult {
    pub fn from_frac(nums: Vec<i64>, dens: Vec<i64>) -> DeciResult {
        assert_eq!(nums.len(), dens.len());
        DeciResult::Column(
            nums.iter()
                .zip(dens.iter())
                .map(|(n, d)| DeciResult::Fraction(*n, *d))
                .collect(),
        )
    }

    pub fn from_float(nums: Vec<f64>) -> DeciResult {
        DeciResult::Column(nums.iter().map(|x| DeciResult::Float(*x)).collect())
    }

    pub fn sum_float(&self) -> DeciResult {
        match self {
            DeciResult::Column(items) => {
                let mut sum = DeciResult::Float(0.0);
                for item in items.iter() {
                    sum = sum + item.clone();
                }
                sum
            }
            _ => panic!("Can't sum non-column"),
        }
    }

    pub fn sum_frac(&self) -> DeciResult {
        match self {
            DeciResult::Column(items) => {
                let mut sum = DeciResult::Fraction(0, 1);
                for item in items.iter() {
                    sum = sum + item.clone();
                }
                sum
            }
            _ => panic!("Can't sum non-column"),
        }
    }

    pub fn len(&self) -> usize {
        match self {
            DeciResult::Column(items) => items.len(),
            _ => 1 as usize,
        }
    }

    pub fn get_slice(&self, start: usize, end: usize) -> DeciResult {
        match self {
            DeciResult::Column(items) => DeciResult::Column(items[start..end].to_vec()),
            _ => panic!("Can't slice non-column"),
        }
    }

    pub fn min_frac(&self) -> DeciResult {
        match self {
            DeciResult::Column(items) => match items[0] {
                DeciResult::Column(_) => {
                    let compressed =
                        DeciResult::Column(items.iter().map(|x| x.min_frac()).collect());
                    compressed.min_frac()
                }
                _ => {
                    let mut minval = items[0].clone();
                    for item in items.iter() {
                        if *item < minval {
                            minval = item.clone();
                        }
                    }
                    minval
                }
            },
            _ => panic!("Can't take min of non-column"),
        }
    }

    pub fn max_frac(&self) -> DeciResult {
        match self {
            DeciResult::Column(items) => match items[0] {
                DeciResult::Column(_) => {
                    let compressed =
                        DeciResult::Column(items.iter().map(|x| x.min_frac()).collect());
                    compressed.min_frac()
                }
                _ => {
                    let mut minval = items[0].clone();
                    for item in items.iter() {
                        if *item > minval {
                            minval = item.clone();
                        }
                    }
                    minval
                }
            },
            _ => panic!("Can't take min of non-column"),
        }
    }

    pub fn eq_num(&self, val: DeciResult) -> DeciResult {
        match self {
            DeciResult::Column(items) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| DeciResult::Boolean(*x == val))
                    .collect(),
            ),
            _ => panic!("Mask functions should be called on a column with a value"),
        }
    }

    pub fn gt_num(&self, val: DeciResult) -> DeciResult {
        match self {
            DeciResult::Column(items) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| DeciResult::Boolean(*x > val))
                    .collect(),
            ),
            _ => panic!("Mask functions should be called on a column with a value"),
        }
    }

    pub fn ge_num(&self, val: DeciResult) -> DeciResult {
        match self {
            DeciResult::Column(items) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| DeciResult::Boolean(*x > val))
                    .collect(),
            ),
            _ => panic!("Mask functions should be called on a column with a value"),
        }
    }

    pub fn lt_num(&self, val: DeciResult) -> DeciResult {
        match self {
            DeciResult::Column(items) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| DeciResult::Boolean(*x > val))
                    .collect(),
            ),
            _ => panic!("Mask functions should be called on a column with a value"),
        }
    }

    pub fn le_num(&self, val: DeciResult) -> DeciResult {
        match self {
            DeciResult::Column(items) => DeciResult::Column(
                items
                    .iter()
                    .map(|x| DeciResult::Boolean(*x > val))
                    .collect(),
            ),
            _ => panic!("Mask functions should be called on a column with a value"),
        }
    }
}

impl Add for NCol {
    type Output = NCol;

    fn add(self, other: NCol) -> NCol {
        match (self, other) {
            (NCol::FloatCol(a), NCol::FloatCol(b)) => {
                let num: usize = min(a.len(), b.len());
                let tuples = a[0..num].iter().zip(b[0..num].iter());
                NCol::from_decifloat(tuples.map(|(a, b)| *a + *b).collect())
            }
            (NCol::FracCol(a), NCol::FracCol(b)) => {
                let num: usize = min(a.len(), b.len());
                let tuples = a[0..num].iter().zip(b[0..num].iter());
                NCol::from_decifrac(tuples.map(|(a, b)| *a + *b).collect())
            }
            (NCol::FloatCol(a), NCol::FracCol(b)) => {
                let num: usize = min(a.len(), b.len());
                let tuples = a[0..num].iter().zip(b[0..num].iter());
                NCol::from_decifrac(tuples.map(|(a, b)| *a + *b).collect())
            }
            (NCol::FracCol(a), NCol::FloatCol(b)) => {
                let num: usize = min(a.len(), b.len());
                let tuples = a[0..num].iter().zip(b[0..num].iter());
                NCol::from_decifrac(tuples.map(|(a, b)| *a + *b).collect())
            }
        }
    }
}

impl Sub for NCol {
    type Output = NCol;

    fn sub(self, other: NCol) -> NCol {
        match (self, other) {
            (NCol::FloatCol(a), NCol::FloatCol(b)) => {
                let num: usize = min(a.len(), b.len());
                let tuples = a[0..num].iter().zip(b[0..num].iter());
                NCol::from_decifloat(tuples.map(|(a, b)| *a - *b).collect())
            }
            (NCol::FracCol(a), NCol::FracCol(b)) => {
                let num: usize = min(a.len(), b.len());
                let tuples = a[0..num].iter().zip(b[0..num].iter());
                NCol::from_decifrac(tuples.map(|(a, b)| *a - *b).collect())
            }
            (NCol::FloatCol(a), NCol::FracCol(b)) => {
                let num: usize = min(a.len(), b.len());
                let tuples = a[0..num].iter().zip(b[0..num].iter());
                NCol::from_decifrac(tuples.map(|(a, b)| *a - *b).collect())
            }
            (NCol::FracCol(a), NCol::FloatCol(b)) => {
                let num: usize = min(a.len(), b.len());
                let tuples = a[0..num].iter().zip(b[0..num].iter());
                NCol::from_decifrac(tuples.map(|(a, b)| *a - *b).collect())
            }
        }
    }
}

impl Mul for NCol {
    type Output = NCol;

    fn mul(self, other: NCol) -> NCol {
        match (self, other) {
            (NCol::FloatCol(a), NCol::FloatCol(b)) => {
                let num: usize = min(a.len(), b.len());
                let tuples = a[0..num].iter().zip(b[0..num].iter());
                NCol::from_decifloat(tuples.map(|(a, b)| *a * *b).collect())
            }
            (NCol::FracCol(a), NCol::FracCol(b)) => {
                let num: usize = min(a.len(), b.len());
                let tuples = a[0..num].iter().zip(b[0..num].iter());
                NCol::from_decifrac(tuples.map(|(a, b)| *a * *b).collect())
            }
            (NCol::FloatCol(a), NCol::FracCol(b)) => {
                let num: usize = min(a.len(), b.len());
                let tuples = a[0..num].iter().zip(b[0..num].iter());
                NCol::from_decifrac(tuples.map(|(a, b)| *a * *b).collect())
            }
            (NCol::FracCol(a), NCol::FloatCol(b)) => {
                let num: usize = min(a.len(), b.len());
                let tuples = a[0..num].iter().zip(b[0..num].iter());
                NCol::from_decifrac(tuples.map(|(a, b)| *a * *b).collect())
            }
        }
    }
}

impl Div for NCol {
    type Output = NCol;

    fn div(self, other: NCol) -> NCol {
        match (self, other) {
            (NCol::FloatCol(a), NCol::FloatCol(b)) => {
                let num: usize = min(a.len(), b.len());
                let tuples = a[0..num].iter().zip(b[0..num].iter());
                NCol::from_decifloat(tuples.map(|(a, b)| *a / *b).collect())
            }
            (NCol::FracCol(a), NCol::FracCol(b)) => {
                let num: usize = min(a.len(), b.len());
                let tuples = a[0..num].iter().zip(b[0..num].iter());
                NCol::from_decifrac(tuples.map(|(a, b)| *a / *b).collect())
            }
            (NCol::FloatCol(a), NCol::FracCol(b)) => {
                let num: usize = min(a.len(), b.len());
                let tuples = a[0..num].iter().zip(b[0..num].iter());
                NCol::from_decifrac(tuples.map(|(a, b)| *a / *b).collect())
            }
            (NCol::FracCol(a), NCol::FloatCol(b)) => {
                let num: usize = min(a.len(), b.len());
                let tuples = a[0..num].iter().zip(b[0..num].iter());
                NCol::from_decifrac(tuples.map(|(a, b)| *a / *b).collect())
            }
        }
    }
}

impl<T> Add<T> for NCol
where
    T: ApproxInto<f64> + Copy,
{
    type Output = NCol;

    fn add(self, other: T) -> NCol {
        match self {
            NCol::FloatCol(col) => {
                let num: usize = col.len();
                let v = NCol::from_decifloat(vec![
                    DeciFloat {
                        val: other.approx_into().unwrap(),
                        inf: false,
                        und: false
                    };
                    num
                ]);
                NCol::from_decifloat(col) + v
            }
            NCol::FracCol(col) => {
                let num: usize = col.len();
                let v = NCol::from_decifrac(vec![
                    DeciFloat {
                        val: other.approx_into().unwrap(),
                        inf: false,
                        und: false
                    }
                    .to_frac();
                    num
                ]);
                NCol::from_decifrac(col) + v
            }
        }
    }
}

impl<T> Sub<T> for NCol
where
    T: ApproxInto<f64> + Copy,
{
    type Output = NCol;

    fn sub(self, other: T) -> NCol {
        match self {
            NCol::FloatCol(col) => {
                let num: usize = col.len();
                let v = NCol::from_decifloat(vec![
                    DeciFloat {
                        val: other.approx_into().unwrap(),
                        inf: false,
                        und: false
                    };
                    num
                ]);
                NCol::from_decifloat(col) - v
            }
            NCol::FracCol(col) => {
                let num: usize = col.len();
                let v = NCol::from_decifrac(vec![
                    DeciFloat {
                        val: other.approx_into().unwrap(),
                        inf: false,
                        und: false
                    }
                    .to_frac();
                    num
                ]);
                NCol::from_decifrac(col) - v
            }
        }
    }
}

impl<T> Mul<T> for NCol
where
    T: ApproxInto<f64> + Copy,
{
    type Output = NCol;

    fn mul(self, other: T) -> NCol {
        match self {
            NCol::FloatCol(col) => {
                let num: usize = col.len();
                let v = NCol::from_decifloat(vec![
                    DeciFloat {
                        val: other.approx_into().unwrap(),
                        inf: false,
                        und: false
                    };
                    num
                ]);
                NCol::from_decifloat(col) * v
            }
            NCol::FracCol(col) => {
                let num: usize = col.len();
                let v = NCol::from_decifrac(vec![
                    DeciFloat {
                        val: other.approx_into().unwrap(),
                        inf: false,
                        und: false
                    }
                    .to_frac();
                    num
                ]);
                NCol::from_decifrac(col) * v
            }
        }
    }
}

impl<T> Div<T> for NCol
where
    T: ApproxInto<f64> + Copy,
{
    type Output = NCol;

    fn div(self, other: T) -> NCol {
        match self {
            NCol::FloatCol(col) => {
                let num: usize = col.len();
                let v = NCol::from_decifloat(vec![
                    DeciFloat {
                        val: other.approx_into().unwrap(),
                        inf: false,
                        und: false
                    };
                    num
                ]);
                NCol::from_decifloat(col) / v
            }
            NCol::FracCol(col) => {
                let num: usize = col.len();
                let v = NCol::from_decifrac(vec![
                    DeciFloat {
                        val: other.approx_into().unwrap(),
                        inf: false,
                        und: false
                    }
                    .to_frac();
                    num
                ]);
                NCol::from_decifrac(col) / v
            }
        }
    }
}

impl Add for DeciValue {
    type Output = DeciValue;

    fn add(self, other: DeciValue) -> DeciValue {
        match (self, other) {
            (DeciValue::NumberColumn(a), DeciValue::NumberColumn(b)) => {
                DeciValue::NumberColumn(a + b)
            }
            _ => panic!("Can't add this value"),
        }
    }
}

impl Sub for DeciValue {
    type Output = DeciValue;

    fn sub(self, other: DeciValue) -> DeciValue {
        match (self, other) {
            (DeciValue::NumberColumn(a), DeciValue::NumberColumn(b)) => {
                DeciValue::NumberColumn(a - b)
            }
            _ => panic!("Can't subtract this value"),
        }
    }
}

impl Mul for DeciValue {
    type Output = DeciValue;

    fn mul(self, other: DeciValue) -> DeciValue {
        match (self, other) {
            (DeciValue::NumberColumn(a), DeciValue::NumberColumn(b)) => {
                DeciValue::NumberColumn(a * b)
            }
            _ => panic!("Can't multiply this value"),
        }
    }
}

impl Div for DeciValue {
    type Output = DeciValue;

    fn div(self, other: DeciValue) -> DeciValue {
        match (self, other) {
            (DeciValue::NumberColumn(a), DeciValue::NumberColumn(b)) => {
                DeciValue::NumberColumn(a / b)
            }
            _ => panic!("Can't divide this value"),
        }
    }
}

impl<T> Add<T> for DeciValue
where
    T: ApproxInto<f64>,
{
    type Output = DeciValue;

    fn add(self, other: T) -> DeciValue {
        match self {
            DeciValue::NumberColumn(a) => DeciValue::NumberColumn(a + other.approx_into().unwrap()),
            _ => panic!("Can't add this value"),
        }
    }
}

impl<T> Sub<T> for DeciValue
where
    T: ApproxInto<f64>,
{
    type Output = DeciValue;

    fn sub(self, other: T) -> DeciValue {
        match self {
            DeciValue::NumberColumn(a) => DeciValue::NumberColumn(a - other.approx_into().unwrap()),
            _ => panic!("Can't add this value"),
        }
    }
}

impl<T> Mul<T> for DeciValue
where
    T: ApproxInto<f64>,
{
    type Output = DeciValue;

    fn mul(self, other: T) -> DeciValue {
        match self {
            DeciValue::NumberColumn(a) => DeciValue::NumberColumn(a * other.approx_into().unwrap()),
            _ => panic!("Can't add this value"),
        }
    }
}

impl<T> Div<T> for DeciValue
where
    T: ApproxInto<f64>,
{
    type Output = DeciValue;

    fn div(self, other: T) -> DeciValue {
        match self {
            DeciValue::NumberColumn(a) => DeciValue::NumberColumn(a / other.approx_into().unwrap()),
            _ => panic!("Can't add this value"),
        }
    }
}
