mod infer;
mod parse;
mod types;

use std::collections::HashMap;

use infer::infer_columns;
use js_sys::Float64Array;
use num::integer::lcm;
use parse::parse_csv;
use types::{DeciColumns, DeciType};
use crate::types::DeciCommon;
mod types;
mod types_impl;

use js_sys::{BigInt64Array, Float64Array};
use num::integer::lcm;
use std::collections::HashMap;
use types::DeciValue;
use wasm_bindgen::prelude::*;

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

#[derive(Debug, PartialEq)]
#[wasm_bindgen]
pub struct InjestedResult {
    result_id: String,
    pub result_type: DeciType,
}

#[wasm_bindgen]
impl InjestedResult {
    #[wasm_bindgen(getter)]
    pub fn result_id(&self) -> String {
        self.result_id.clone()
    }
}

#[wasm_bindgen]
pub struct ComputeBackend {
    values: HashMap<String, DeciColumns>,
}

///
/// Utility functions to inject values into RustLand.
///

#[wasm_bindgen]
impl ComputeBackend {
    pub fn insert_number_column_float(&mut self, id: String, value: &Float64Array) {
        let numbers = value.to_vec();

        self.values.insert(id, DeciValue::from_floats(numbers));
    }

    pub fn insert_number_column_frac(
        &mut self,
        id: String,
        nums: &BigInt64Array,
        dens: &BigInt64Array,
    ) {
        let num = nums.to_vec();
        let den = dens.to_vec();

        self.values.insert(id, DeciValue::from_fracs(num, den));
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
    pub fn inject_csv(
        &mut self,
        csv: String,
        csv_id: String,
    ) -> Result<Vec<InjestedResult>, ComputeErrors> {
        let parsed_csv = parse_csv(&csv);
        let inferred_columns = infer_columns(&parsed_csv).expect("could not parse");

        let mut injested_result: Vec<InjestedResult> = Vec::new();

        for (index, col) in parsed_csv.iter().enumerate() {
            let inferred_column_type = &inferred_columns[index];
            let column_id = csv_id.to_string() + "-" + index.to_string().as_str();

            let cohersed_column = match inferred_column_type {
                DeciType::String => DeciColumns::StringColumn(col.to_vec()),
                DeciType::Number => DeciColumns::NumberColumn(
                    col.iter()
                        .map(|value| value.parse::<f64>().expect("could not parse inferred col"))
                        .collect(),
                ),
                DeciType::Boolean => DeciColumns::BooleanColumn(
                    col.iter()
                        .map(|value| {
                            value
                                .to_lowercase()
                                .parse::<bool>()
                                .expect("could not parse inferred col")
                        })
                        .collect(),
                ),
                _ => unreachable!(),
            };

            injested_result.push(InjestedResult {
                result_id: column_id.clone(),
                result_type: inferred_column_type.clone(),
            });

            self.values.insert(column_id, cohersed_column);
        }

        Ok(injested_result)
    }

    pub fn insert_number_column(&mut self, id: String, value: &Float64Array) {
        let numbers = value.to_vec();

        self.values.insert(id, DeciColumns::NumberColumn(numbers));
    }

    /*
     * only for floats and such
     */
    pub fn get_slice(&mut self, id: String, start: i64, end: i64) -> Option<Vec<f64>> {
        let column = self.values.get(&id)?;
        let number_column = match column {
            DeciColumns::NumberColumn(col) => col,
            _ => panic!("bruh"),
        };

        let end_usize = if end == -1 {
            number_column.len()
        } else {
            end as usize
        };
        let start_usize = start as usize;

        assert!(start_usize < end_usize);

        Some(
            number_column
                .get_slice(start_usize, end_usize)
                .to_vec_float(),
        )
    }

    /*
     * for strings
     */
    pub fn get_slice_string(&mut self, id: String, start: i64, end: i64) -> Option<Vec<String>> {
        let column = self.values.get(&id)?;
        let number_column = match column {
            DeciColumns::StringColumn(col) => col,
            _ => panic!("bruh"),
        };

        let end_usize = if end == -1 {
            number_column.len()
        } else {
            end as usize
        };
        let start_usize = start as usize;

        assert!(start_usize < end_usize);

        Some(number_column[start_usize..end_usize].to_vec())
    }

    fn get_value(&mut self, id: String) -> Result<&DeciColumns, ComputeErrors> {
        match self.values.get(&id) {
            Some(v) => Ok(v),
            None => Err(ComputeErrors::UnknownId),
        }
    }

    /**
     * Returns the sum of internal column values,
     * and returns a regular JSNumber (f64).
     *
     * @throws Rust Result are exceptions in JS.
     */
    pub fn sum(&mut self, id: String) -> Result<f64, ComputeErrors> {
        let column = self.get_value(id)?;

        match column {
            DeciValue::NumberColumn(number_column) => Ok(number_column.sum_float().get_float()),
        }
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
}

#[test]
fn test_inject_csv() {
    let csv = "year,make,model,description,good
        1948,Porsche,356,Luxury sports car,true
        1967,Ford,Mustang fastback 1967,American car,False";

    let mut compute = ComputeBackend::new();

    let res = compute
        .inject_csv(csv.to_string(), "id".to_string())
        .expect("to not have errors");

    assert_eq!(
        res[0],
        InjestedResult {
            result_id: "id-0".to_string(),
            result_type: DeciType::Number
        }
    );

    assert_eq!(
        res[1],
        InjestedResult {
            result_id: "id-1".to_string(),
            result_type: DeciType::String
        }
    );

    assert_eq!(
        res[2],
        InjestedResult {
            result_id: "id-2".to_string(),
            result_type: DeciType::String
        }
    );

    assert_eq!(
        res[3],
        InjestedResult {
            result_id: "id-3".to_string(),
            result_type: DeciType::String
        }
    );

    assert_eq!(
        res[4],
        InjestedResult {
            result_id: "id-4".to_string(),
            result_type: DeciType::Boolean
        }
    );

    assert_eq!(
        compute
            .get_value("id-0".to_string())
            .expect("to return defined"),
        &DeciColumns::NumberColumn(vec![1948.0, 1967.0])
    );

    assert_eq!(
        compute
            .get_value("id-1".to_string())
            .expect("to return defined"),
        &DeciColumns::StringColumn(vec!["Porsche".to_string(), "Ford".to_string()])
    );
    assert_eq!(
        compute
            .get_value("id-2".to_string())
            .expect("to return defined"),
        &DeciColumns::StringColumn(vec!["356".to_string(), "Mustang fastback 1967".to_string()])
    );
    assert_eq!(
        compute
            .get_value("id-3".to_string())
            .expect("to return defined"),
        &DeciColumns::StringColumn(vec![
            "Luxury sports car".to_string(),
            "American car".to_string()
        ])
    );
    assert_eq!(
        compute
            .get_value("id-4".to_string())
            .expect("to return defined"),
        &DeciColumns::BooleanColumn(vec![true, false])
    );
}
