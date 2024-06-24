mod infer;
mod parse;
mod types;

use std::collections::HashMap;

use infer::infer_columns;
use js_sys::Float64Array;
use num::integer::lcm;
use parse::parse_csv;
use types::{DeciType, NCol, DeciFrac, DeciFloat};
use crate::types::DeciCommon;
mod types_impl;
mod comparators;

use js_sys::BigInt64Array;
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
    values: HashMap<String, DeciValue>,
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
                DeciType::String => DeciValue::StringColumn(col.to_vec()),
                DeciType::Number => DeciValue::NumberColumn(
                    NCol::from_float(
                      col.iter()
                        .map(|value| value.parse::<f64>().expect("could not parse inferred col"))
                        .collect())
                ),
                DeciType::Boolean => DeciValue::BooleanColumn(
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

        self.values.insert(id, DeciValue::from_floats(numbers));
    }

    /*
     * only for floats and such
     */
    pub fn get_slice(&mut self, id: String, start: i64, end: i64) -> Option<Vec<f64>> {
        let column = self.values.get(&id)?;
        let number_column = match column {
            DeciValue::NumberColumn(col) => col,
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
            DeciValue::StringColumn(col) => col,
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

    fn get_value(&mut self, id: String) -> Result<&DeciValue, ComputeErrors> {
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
    pub fn sum(&mut self, id: String) -> Result<Vec<i64>, ComputeErrors> {
        let column = self.get_value(id)?;

        match column {
            DeciValue::NumberColumn(number_column) => {
                let sum = number_column.sum_frac().get_frac();
                Ok(vec![sum.0, sum.1])
            }
            _ => unreachable!()
        }
    }

    pub fn sum_from_js(&mut self, value: &Float64Array) -> f64 {
        value.to_vec().iter().sum()
    }

    // no floats here.
    // +-Infinity = +-1/0
    // Undefined = 0/0
    pub fn sum_from_js_frac(&mut self, numerators: &[i64], denominators: &[i64]) -> Vec<i64> {
        let sumfrac = NCol::from_frac(numerators.to_vec(), denominators.to_vec()).sum_frac().get_frac();
        return vec![sumfrac.0, sumfrac.1]
    }

    pub fn min(&mut self, id: String) -> Result<Vec<i64>, ComputeErrors> {
        let col = self.get_value(id)?;
        match col {
            DeciValue::NumberColumn(num_col) => Ok(num_col.min_frac()),
            _ => unreachable!()
        }
    }
    pub fn min_from_js(&self, nums: &[i64], dens: &[i64]) -> Vec<i64> {
        NCol::from_frac(nums.to_vec(), dens.to_vec()).min_frac()
    }

    pub fn max(&mut self, id: String) -> Result<Vec<i64>, ComputeErrors> {
        let col = self.get_value(id)?;
        match col {
            DeciValue::NumberColumn(num_col) => Ok(num_col.max_frac()),
            _ => unreachable!()
        }
    }
    pub fn max_from_js(&self, nums: &[i64], dens: &[i64]) -> Vec<i64> {
        NCol::from_frac(nums.to_vec(), dens.to_vec()).max_frac()
    }

    pub fn mean(&mut self, id: String) -> Result<Vec<i64>, ComputeErrors> {
        let sum = self.sum(id.clone());
        let leng = self.get_value(id)?.len();
        match sum {
            Ok(frac) => Ok(vec![frac[0], frac[1] * leng as i64]),
            _ => unreachable!()
        }
    }

    pub fn mean_from_js(&self, nums: &[i64], dens: &[i64]) -> Vec<i64> {
        let meanfrac = NCol::from_frac(nums.to_vec(), dens.to_vec()).sum_frac() / nums.len();
        vec![meanfrac.n, meanfrac.d]
    }

    pub fn range(&mut self, id: String) -> Result<Vec<i64>, ComputeErrors> {
        let min = self.min(id.clone())?;
        let max = self.max(id)?;
        let minfrac = DeciFrac{n: min[0], d: min[1], inf: false, und: false};
        let maxfrac = DeciFrac{n: max[0], d: max[1], inf: false, und: false};
        let rangefrac = maxfrac - minfrac;
        Ok(vec![rangefrac.n, rangefrac.d])
    }

    pub fn range_from_js(&self, nums: &[i64], dens: &[i64]) -> Vec<i64> {
        let tempcol = NCol::from_frac(nums.to_vec(), dens.to_vec());
        let maxfrac = tempcol.max_frac();
        let minfrac = tempcol.min_frac();
        let rangefrac = DeciFrac{n: maxfrac[0], d: maxfrac[1], inf: false, und: false} - DeciFrac{n: minfrac[0], d: minfrac[0], inf: false, und: false};
        vec![rangefrac.n, rangefrac.d]
    }
}

#[test]
fn test_column_math() {
  let mut compute = ComputeBackend::new();
  let csv = "a,b,c,d,e
        1,2,3,4,5
        2,4,6,8,10
        1,1,1,1,1";

  let res = compute
      .inject_csv(csv.to_string(), "id".to_string())
      .expect("to not have errors");

  // Test Adding Scalar to col
  assert_eq!(compute.get_value("id-0".to_string()).expect("to return defined").clone() + 1, DeciValue::from_floats(vec![2.0, 3.0, 2.0]));


  //Test Adding col to col
  assert_eq!(compute.get_value("id-0".to_string()).expect("to return defined").clone() + compute.get_value("id-1".to_string()).expect("to return defined").clone(), DeciValue::from_floats(vec![3.0, 6.0, 2.0]));


  //Test column scalar multiplication, subtraction, equating
  let myvar = compute.get_value("id-0".to_string()).expect("to return defined").clone() * 2;
  assert_eq!(myvar - DeciValue::from_floats(vec![0.0, 0.0, 1.0]), *compute.get_value("id-1".to_string()).expect("to return defined"));
  let temp1 = compute.get_value("id-1".to_string()).expect("").clone();

  println!("{}", compute.get_value("id-0".to_string()).expect("").clone() == temp1 + DeciValue::from_floats(vec![-1.0, -2.0, 0.0]))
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
        &DeciValue::from_floats(vec![1948.0, 1967.0])
    );

    assert_eq!(
        compute
            .get_value("id-1".to_string())
            .expect("to return defined"),
        &DeciValue::StringColumn(vec!["Porsche".to_string(), "Ford".to_string()])
    );
    assert_eq!(
        compute
            .get_value("id-2".to_string())
            .expect("to return defined"),
        &DeciValue::StringColumn(vec!["356".to_string(), "Mustang fastback 1967".to_string()])
    );
    assert_eq!(
        compute
            .get_value("id-3".to_string())
            .expect("to return defined"),
        &DeciValue::StringColumn(vec![
            "Luxury sports car".to_string(),
            "American car".to_string()
        ])
    );
    assert_eq!(
        compute
            .get_value("id-4".to_string())
            .expect("to return defined"),
        &DeciValue::BooleanColumn(vec![true, false])
    );
}
