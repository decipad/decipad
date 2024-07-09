use std::{
    cmp::min,
    iter::FromIterator,
    ops::{Add, Div, Mul, Sub},
};

/* ----Implements easy to use zero (mostly good for summing and similar)----  */
use num::{
    integer::{gcd, lcm},
    Zero,
};

use conv::{ApproxInto, UnwrapOrInf};
use wasm_bindgen::JsValue;

use crate::types::DeciResult;

use js_sys::{Array, Object};

///
/// This file contains the implementation functions for Rust primitives
/// that represent DeciValues in Rustland.
///

impl Zero for DeciResult {
    fn zero() -> DeciResult {
        DeciResult::Fraction(0, 1)
    }

    fn is_zero(&self) -> bool {
        match self {
            DeciResult::Boolean(a) => !*a,
            DeciResult::String(_) => false,
            DeciResult::Fraction(n, d) => *n == 0 && *d != 0,
            DeciResult::Float(a) => *a == 0.0,
            DeciResult::Column(_) => false,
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

    pub fn get_string(&self) -> String {
        match self {
            DeciResult::String(s) => s.to_string(),
            DeciResult::Float(f) => f.to_string(),
            DeciResult::Fraction(n, d) => format!("{n}/{d}"),
            DeciResult::Boolean(b) => b.to_string(),
            DeciResult::Column(items) => format!(
                "[{}]",
                items
                    .iter()
                    .map(|x| x.get_string())
                    .collect::<Vec<String>>()
                    .join(", ")
            ),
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

impl<T> Sub<T> for DeciResult
where
    T: ApproxInto<f64> + Copy,
{
    type Output = DeciResult;

    fn sub(self, other: T) -> DeciResult {
        self - DeciResult::Float(other.approx_into().unwrap())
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

impl<T> Mul<T> for DeciResult
where
    T: ApproxInto<f64> + Copy,
{
    type Output = DeciResult;
    fn mul(self, other: T) -> DeciResult {
        self * DeciResult::Float(other.approx_into().unwrap())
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

impl<T> Div<T> for DeciResult
where
    T: ApproxInto<f64> + Copy,
{
    type Output = DeciResult;

    fn div(self, other: T) -> DeciResult {
        self / DeciResult::Float(other.approx_into().unwrap())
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
            DeciResult::Column(column) => {
                let mut tempType = DeciResult::Fraction(0, 1);

                for fraction in column {
                    match fraction {
                        DeciResult::Fraction(numerator, denominator) => {
                            // Use the existing lcm function to find the common denominator
                            tempType = tempType + DeciResult::Fraction(*numerator, *denominator);
                        }
                        DeciResult::Float(f) => tempType = tempType + DeciResult::Float(*f),
                        DeciResult::Column(_) => {
                            tempType = tempType + fraction.sum_float();
                        }
                        _ => panic!("Expected a Fraction in the Column"),
                    }
                }
                tempType
            }
            DeciResult::Float(f) => DeciResult::Float(*f),
            DeciResult::Fraction(n, d) => DeciResult::Fraction(*n, *d),
            _ => panic!("Expected a Column of Fractions"),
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
impl DeciResult {
    pub fn truthval(&self) -> bool {
        match self {
            DeciResult::Boolean(b) => *b,
            _ => panic!("Can't take truth value of non-boolean"),
        }
    }
    pub fn mask_with(&self, other: DeciResult) -> DeciResult {
        match (self, other) {
            (DeciResult::Column(items), DeciResult::Column(masks)) => {
                assert_eq!(items.len(), masks.len());
                match (items[0].clone(), masks[0].clone()) {
                    (_, DeciResult::Boolean(_)) => DeciResult::Column(
                        items
                            .iter()
                            .zip(masks.iter())
                            .filter_map(|(val, mask)| {
                                if mask.truthval() {
                                    Some(val.clone())
                                } else {
                                    None
                                }
                            })
                            .collect(),
                    ),
                    (DeciResult::Column(_), DeciResult::Column(_)) => {
                        assert_eq!(items.len(), masks.len());
                        DeciResult::Column(
                            items
                                .iter()
                                .zip(masks.iter())
                                .map(|(i, m)| i.mask_with(m.clone()))
                                .collect(),
                        )
                    }
                    _ => panic!("Must mask with boolean (or correct dimension column of booleans)"),
                }
            }
            _ => panic!("Can't mask a non-column"),
        }
    }
}
