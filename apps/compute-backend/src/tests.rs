use crate::deci_result::decode_serialized_result;
use crate::types::DeciResult;
use conv::{ApproxInto, UnwrapOrInf};
use js_sys;
use js_sys::Float64Array;
use js_sys::{Array, BigInt64Array, Object};
use num::integer::{gcd, lcm};
use std::{collections::HashMap, iter::FromIterator};

pub fn dcolFromVec(input: Vec<i64>) -> DeciResult {
    DeciResult::Column(input.iter().map(|x| DeciResult::Float(*x as f64)).collect())
}

#[test]
fn test_results() {
    let res1 = DeciResult::Column(vec![
        dcolFromVec(vec![1, 2, 3]),
        dcolFromVec(vec![4, 5, 6]),
        dcolFromVec(vec![7, 8, 9]),
    ]);
    let res2 = DeciResult::Column(vec![
        dcolFromVec(vec![9, 8, 7]),
        dcolFromVec(vec![6, 5, 4]),
        dcolFromVec(vec![3, 2, 1]),
    ]);
    assert_eq!(
        res1.clone() * res2.clone(),
        DeciResult::Column(vec![
            dcolFromVec(vec![9, 16, 21]),
            dcolFromVec(vec![24, 25, 24]),
            dcolFromVec(vec![21, 16, 9]),
        ])
    );
    assert_eq!(
        res1 + res2,
        DeciResult::Column(vec![
            dcolFromVec(vec![10, 10, 10]),
            dcolFromVec(vec![10, 10, 10]),
            dcolFromVec(vec![10, 10, 10]),
        ])
    )
}

#[test]
fn test_string() {
    let res1 = DeciResult::Column(vec![
        dcolFromVec(vec![1, 2, 3]),
        dcolFromVec(vec![4, 5, 6]),
        dcolFromVec(vec![7, 8, 9]),
    ]);
    println!("{}", res1.get_string());
}

pub fn sum_runtime(dim: usize) -> bool {
    let res1 = DeciResult::Column(
        (1..dim)
            .map(|x| DeciResult::Fraction(1, x as i64))
            .collect(),
    );
    let decisum = res1.sum_frac().get_string();
    println!("{decisum}");
    return false;
}
