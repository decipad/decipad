mod infer;
mod parse;
mod tests;
mod types;

use infer::infer_columns;

use deci_result::decode_serialized_result;
use js_sys;
use js_sys::Float64Array;
use num::integer::lcm;
use types::{DeciResult, DeciType};
mod comparators;
mod types_impl;
use js_sys::{Array, BigInt64Array, Object};
use parse::csv_to_parsed;
use std::{collections::HashMap, iter::FromIterator};
use wasm_bindgen::prelude::*;

pub mod deci_result;

#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);
}

#[wasm_bindgen]
pub fn greet() {
    log("Hello, compute-backend!");
}

#[wasm_bindgen]
#[derive(Debug)]
pub enum ComputeErrors {
    IncorrectType,
    UnknownId,
    InferError,
}

/*
 * Takes the raw string of CSV, coherses it and stores the type in WASM.
 * It then returns the IDs of the columns or an error.
 */
pub fn internal_parse_csv(
    csv: &String,
    is_first_header_row: bool,
) -> Result<(Vec<String>, Vec<DeciResult>), ComputeErrors> {
    let parsed_csv = csv_to_parsed(&csv, is_first_header_row);
    let inferred_columns = infer_columns(&parsed_csv).expect("could not parse");

    let mut injected_result_names: Vec<String> = Vec::new();
    let mut injested_result: Vec<DeciResult> = Vec::new();

    for (index, col) in parsed_csv.iter().enumerate() {
        let inferred_column_type = &inferred_columns[index];

        let cohersed_column = match inferred_column_type {
            DeciType::String => DeciResult::Column(
                col.value
                    .iter()
                    .map(|x| DeciResult::String(x.to_string()))
                    .collect(),
            ),
            DeciType::Number => DeciResult::Column(
                col.value
                    .iter()
                    .map(|value| {
                        DeciResult::Float(
                            value.parse::<f64>().expect("could not parse inferred col"),
                        )
                    })
                    .collect(),
            ),
            DeciType::Boolean => DeciResult::Column(
                col.value
                    .iter()
                    .map(|value| {
                        DeciResult::Boolean(
                            value
                                .to_lowercase()
                                .parse::<bool>()
                                .expect("could not parse inferred col"),
                        )
                    })
                    .collect(),
            ),
            _ => unreachable!(),
        };

        injected_result_names.push(col.name.clone());
        injested_result.push(cohersed_column);
    }

    Ok((injected_result_names, injested_result))
}

// -- Can't really convert this function at the moment - will need to use the Result encoder to pass values to js. Once I have access to this, it will be easy. --
/*
#[wasm_bindgen]
pub fn parse_csv(csv: String, is_first_header_row: bool) -> Result<Object, ComputeErrors> {
    let (column_names, csv_columns) = internal_parse_csv(&csv, is_first_header_row)?;

    let column_values = Array::new();

    for col in csv_columns {
        let js_value_arr: Vec<JsValue> = match col {
            DeciValue::NumberColumn(c) => match c {
                NCol::FloatCol(float_col) => {
                    float_col.iter().map(|v| JsValue::from_f64(v.val)).collect()
                }
                _ => unreachable!(),
            },
            DeciValue::BooleanColumn(c) => c.iter().map(|v| JsValue::from_bool(*v)).collect(),
            DeciValue::StringColumn(c) => c.iter().map(|v| JsValue::from_str(v)).collect(),
        };

        column_values.push(&Array::from_iter(js_value_arr.iter()));
    }

    let js_column_names: Vec<JsValue> = column_names.iter().map(|v| JsValue::from_str(v)).collect();

    let obj = Object::new();

    _ = js_sys::Reflect::set(
        &obj,
        &"column_names".into(),
        &Array::from_iter(js_column_names.iter()),
    );

    _ = js_sys::Reflect::set(&obj, &"column_values".into(), &column_values);

    Ok(obj)
}
*/
#[wasm_bindgen]
pub struct ComputeBackend {
    values: HashMap<String, DeciResult>,
}

///
/// Utility functions to inject values into RustLand.
///

#[wasm_bindgen]
impl ComputeBackend {
    pub fn insert_number_column_float(&mut self, id: String, value: &Float64Array) {
        let numbers = value.to_vec();

        self.values.insert(
            id,
            DeciResult::Column(numbers.iter().map(|x| DeciResult::Float(*x)).collect()),
        );
    }

    pub fn insert_number_column_frac(
        &mut self,
        id: String,
        nums: &BigInt64Array,
        dens: &BigInt64Array,
    ) {
        let numsN = nums.to_vec();
        let densN = dens.to_vec();

        self.values.insert(
            id,
            DeciResult::Column(
                numsN
                    .iter()
                    .zip(densN.iter())
                    .map(|(n, d)| DeciResult::Fraction(*n, *d))
                    .collect(),
            ),
        );
    }
}

#[wasm_bindgen]
impl ComputeBackend {
    #[wasm_bindgen(constructor)]
    pub fn new() -> ComputeBackend {
        ComputeBackend {
            values: HashMap::new(),
        }
    }

    /*
     * Takes the raw string of CSV, coherses it and stores the type in WASM.
     * It then returns the IDs of the columns or an error.
     */

    pub fn get_slice(&mut self, id: String, start: i64, end: i64) -> Option<Vec<f64>> {
        let column = self.values.get(&id)?;
        let number_column = match column {
            DeciResult::Column(col) => col,
            _ => unreachable!(),
        };

        let end_usize = if end == -1 {
            number_column.len()
        } else {
            end as usize
        };
        let start_usize = start as usize;

        assert!(start_usize < end_usize);

        Some(
            number_column[start_usize..end_usize]
                .iter()
                .map(|x| x.get_float())
                .collect(),
        )
    }

    /*
     * for strings
     */
    pub fn get_slice_string(&mut self, id: String, start: i64, end: i64) -> Option<Vec<String>> {
        let column = self.values.get(&id)?;
        let number_column = match column {
            DeciResult::Column(col) => col,
            _ => unreachable!(),
        };

        let end_usize = if end == -1 {
            number_column.len()
        } else {
            end as usize
        };
        let start_usize = start as usize;

        assert!(start_usize < end_usize);

        Some(
            number_column[start_usize..end_usize]
                .iter()
                .map(|x| x.get_string())
                .collect(),
        )
    }

    fn get_value(&mut self, id: String) -> Result<DeciResult, ComputeErrors> {
        match self.values.get(&id) {
            Some(v) => Ok(v.clone()),
            None => Err(ComputeErrors::UnknownId),
        }
    }

    /**
     * Returns the sum of internal column values,
     * and returns a regular JSNumber (f64).
     *
     * @throws Rust Result are exceptions in JS.
     */
    pub fn sum(&mut self, id: String) -> f64 {
        let column: DeciResult = self.get_value(id).unwrap();

        column.sum_float().get_float()
    }

    pub fn sum_from_js(&mut self, value: &Float64Array) -> f64 {
        value.to_vec().iter().sum()
    }

    // no floats here.
    // +-Infinity = +-1/0
    // Undefined = 0/0
    pub fn sum_from_js_frac(&mut self, numerators: &[i64], denominator: &[i64]) -> Vec<i64> {
        let mut my_lcm: i64 = 1;
        for v in denominator.iter() {
            my_lcm = lcm(my_lcm, *v);
        }

        let mut sum: i64 = 0;

        for (index, numerator) in numerators.iter().enumerate() {
            sum += numerator * (my_lcm / denominator[index])
        }

        return vec![sum, my_lcm];
    }

    pub fn sum_result_fraction_column(&mut self, result: js_sys::Object) -> f64 {
        let res = decode_serialized_result(result);
        res.sum_float().get_float()
    }

    pub fn test_deserialization(&mut self, result: js_sys::Object) -> bool {
        let res = decode_serialized_result(result);
        log(&format!("{:?}", res));
        return true;
    }

    // -- Temporary - Needs to return serialized type --
    pub fn gt_mask(&mut self, id: String, n: i64, d: i64) {
        let column: DeciResult = self.get_value(id).unwrap();
        let mut out: DeciResult = DeciResult::Float(0.0);
        match column.gt_num(DeciResult::Fraction(n, d)) {
            DeciResult::Column(items) => out = column.mask_with(DeciResult::Column(items)),
            _ => panic!("Impossible return type"),
        }
        //out is the value that needs to be passed into the serializer and returned
    }

    // -- Implement all these functions once result is ready --

    /*
    pub fn ge_mask(&mut self, id: String, n: i64, d: i64) -> Result<Object, ComputeErrors> {
        let column = self.get_value(id)?;

        match column.ge_num(DeciResult::Fraction(n, d)) {
            Some(out) => {
                let outcol = DeciValue::BooleanColumn(out);
                Ok(column.mask_with(outcol).unwrap().toJsVal())
            }
            None => Err(ComputeErrors::IncorrectType),
        }
    }
    pub fn lt_mask(&mut self, id: String, n: i64, d: i64) -> Result<Object, ComputeErrors> {
        let column = self.get_value(id)?;

        match column.lt_num(DeciResult::Fraction(n, d)) {
            Some(out) => {
                let outcol = DeciValue::BooleanColumn(out);
                Ok(column.mask_with(outcol).unwrap().toJsVal())
            }
            None => Err(ComputeErrors::IncorrectType),
        }
    }
    pub fn le_mask(&mut self, id: String, n: i64, d: i64) -> Result<Object, ComputeErrors> {
        let column = self.get_value(id)?;

        match column.le_num(DeciResult::Fraction(n, d)) {
            Some(out) => {
                let outcol = DeciValue::BooleanColumn(out);
                Ok(column.mask_with(outcol).unwrap().toJsVal())
            }
            None => Err(ComputeErrors::IncorrectType),
        }
    }
    pub fn eq_mask(&mut self, id: String, n: i64, d: i64) -> Result<Object, ComputeErrors> {
        let column = self.get_value(id)?;

        match column.eq_num(DeciResult::Fraction(n, d)) {
            Some(out) => {
                let outcol = DeciValue::BooleanColumn(out);
                Ok(column.mask_with(outcol).unwrap().toJsVal())
            }
            None => Err(ComputeErrors::IncorrectType),
        }
    }
    */
}
/*
#[test]
fn test_masking() {
    let myVec = vec![1.0, 2.0, 3.0, 4.0, 5.0, 6.0];
    let myDeciVal = DeciValue::from_floats(myVec);
    let boolmask = DeciValue::BooleanColumn(
        myDeciVal
            .ge_num(DeciFrac {
                n: 8,
                d: 2,
                inf: false,
                und: false,
            })
            .unwrap(),
    );
    let out = myDeciVal.mask_with(boolmask).unwrap();
    match out {
        DeciValue::NumberColumn(col) => {
            assert_eq!(col.to_vec_float(), vec![4.0, 5.0, 6.0])
        }
        _ => panic!("wrong type"),
    }
}

#[test]
fn test_column_math() {
    let mut compute = ComputeBackend::new();

    compute.values.insert(
        "id-0".to_string(),
        DeciValue::NumberColumn(NCol::from_float(vec![1.0, 2.0, 1.0])),
    );
    compute.values.insert(
        "id-1".to_string(),
        DeciValue::NumberColumn(NCol::from_float(vec![2.0, 4.0, 1.0])),
    );
    compute.values.insert(
        "id-2".to_string(),
        DeciValue::NumberColumn(NCol::from_float(vec![3.0, 6.0, 1.0])),
    );
    compute.values.insert(
        "id-3".to_string(),
        DeciValue::NumberColumn(NCol::from_float(vec![4.0, 8.0, 1.0])),
    );
    compute.values.insert(
        "id-4".to_string(),
        DeciValue::NumberColumn(NCol::from_float(vec![5.0, 10.0, 1.0])),
    );

    // Test Adding Scalar to col
    assert_eq!(
        compute
            .get_value("id-0".to_string())
            .expect("to return defined")
            .clone()
            + 1,
        DeciValue::from_floats(vec![2.0, 3.0, 2.0])
    );

    //Test Adding col to col
    assert_eq!(
        compute
            .get_value("id-0".to_string())
            .expect("to return defined")
            .clone()
            + compute
                .get_value("id-1".to_string())
                .expect("to return defined")
                .clone(),
        DeciValue::from_floats(vec![3.0, 6.0, 2.0])
    );

    //Test column scalar multiplication, subtraction, equating
    let myvar = compute
        .get_value("id-0".to_string())
        .expect("to return defined")
        .clone()
        * 2;
    assert_eq!(
        myvar - DeciValue::from_floats(vec![0.0, 0.0, 1.0]),
        *compute
            .get_value("id-1".to_string())
            .expect("to return defined")
    );
    let temp1 = compute.get_value("id-1".to_string()).expect("").clone();

    println!(
        "{}",
        compute.get_value("id-0".to_string()).expect("").clone()
            == temp1 + DeciValue::from_floats(vec![-1.0, -2.0, 0.0])
    )
}

#[test]
fn test_inject_csv() {
    let csv = "year,make,model,description,good
        1948,Porsche,356,Luxury sports car,true
        1967,Ford,Mustang fastback 1967,American car,False";

    let (names, res) = internal_parse_csv(&csv.to_string(), true).expect("to not have errors");

    assert_eq!(names[0], "year");
    assert_eq!(names[1], "make");
    assert_eq!(names[2], "model");
    assert_eq!(names[3], "description");
    assert_eq!(names[4], "good");

    assert_eq!(res[0], DeciValue::from_floats(vec![1948.0, 1967.0]));

    assert_eq!(
        res[1],
        DeciValue::StringColumn(vec!["Porsche".to_string(), "Ford".to_string()])
    );
    assert_eq!(
        res[2],
        DeciValue::StringColumn(vec!["356".to_string(), "Mustang fastback 1967".to_string()])
    );
    assert_eq!(
        res[3],
        DeciValue::StringColumn(vec![
            "Luxury sports car".to_string(),
            "American car".to_string()
        ])
    );
    assert_eq!(res[4], DeciValue::BooleanColumn(vec![true, false]));
}
*/
