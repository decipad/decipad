// #![cfg(target_arch = "wasm32")]
extern crate wasm_bindgen_test;
use core::panic;
use js_sys::{BigUint64Array, Uint8Array};
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);
}

#[wasm_bindgen]
pub struct SerializedResult {
    type_array: BigUint64Array,
    data: Uint8Array,
}

#[wasm_bindgen]
impl SerializedResult {
    #[wasm_bindgen(constructor)]
    pub fn new(type_array: BigUint64Array, data: Uint8Array) -> SerializedResult {
        SerializedResult { type_array, data }
    }

    #[wasm_bindgen(getter)]
    pub fn type_array(&self) -> BigUint64Array {
        self.type_array.clone()
    }

    #[wasm_bindgen(getter)]
    pub fn data(&self) -> Uint8Array {
        self.data.clone()
    }
}

#[derive(Clone)]
pub enum DeciResult {
    Boolean(bool),
    String(String),
    Fraction(i64, i64),
    Float(f64),
    Column(Vec<DeciResult>),
}

enum ResultType {
    Boolean = 0,
    Fraction = 1,
    Float = 2,
    String = 3,
    Column = 4,
}

fn serialize_result_iter(
    results: &[DeciResult],
    type_array: &mut Vec<usize>,
    data_array: &mut Vec<u8>,
    data_length: &mut usize,
) -> Result<(), JsValue> {
    let mut nextResults: Vec<DeciResult> = Vec::new();

    let initial_type_array_length = type_array.len();
    for result in results {
        match result {
            DeciResult::Boolean(value) => {
                data_array.push(if *value { 1 } else { 0 });
                type_array.extend_from_slice(&[
                    ResultType::Boolean as usize,
                    *data_length as usize,
                    1,
                ]);
                *data_length += 1;
            }
            DeciResult::Fraction(n, d) => {
                data_array.extend_from_slice(&n.to_le_bytes());
                data_array.extend_from_slice(&d.to_le_bytes());
                type_array.extend_from_slice(&[
                    ResultType::Fraction as usize,
                    *data_length as usize,
                    16,
                ]);
                *data_length += 16;
            }
            DeciResult::String(value) => {
                let bytes = value.as_bytes();
                data_array.extend_from_slice(bytes);
                type_array.extend_from_slice(&[
                    ResultType::String as usize,
                    *data_length as usize,
                    bytes.len() as usize,
                ]);
                *data_length += bytes.len();
            }
            DeciResult::Column(values) => {
                type_array.extend_from_slice(&[
                    ResultType::Column as usize,
                    0, // Placeholder value
                    values.len(),
                ]);

                for value in values {
                    nextResults.push(value.clone());
                }
            }
            DeciResult::Float(_) => {
                return Err(JsValue::from_str("Float serialization not implemented"))
            }
        }
    }

    // Time to fix placeholder values
    let mut offset = type_array.len() / 3;
    // log offset  and type_array.len
    for i in (initial_type_array_length..type_array.len()).step_by(3) {
        if type_array[i] != ResultType::Column as usize {
            break;
        }
        type_array[i + 1] = offset as usize;
        offset += type_array[i + 2];
    }

    if !nextResults.is_empty() {
        serialize_result_iter(&nextResults, type_array, data_array, data_length)?;
    }

    Ok(())
}

pub fn serialize_result(result: DeciResult) -> Result<SerializedResult, JsValue> {
    let mut type_array = Vec::new();
    let mut data_array = Vec::new();
    let mut data_length = 0;

    serialize_result_iter(
        &[result],
        &mut type_array,
        &mut data_array,
        &mut data_length,
    )?;

    let type_array_js = BigUint64Array::new_with_length(type_array.len() as u32);
    for (i, &value) in type_array.iter().enumerate() {
        type_array_js.set_index(i as u32, value as u64);
    }

    let data_array_js = Uint8Array::new_with_length(data_array.len() as u32);
    data_array_js.copy_from(&data_array);

    Ok(SerializedResult::new(type_array_js, data_array_js))
}

use wasm_bindgen_test::wasm_bindgen_test_configure;

wasm_bindgen_test_configure!(run_in_browser);

#[cfg(test)]
mod serialize_result_tests {
    use super::*;
    use wasm_bindgen_test::*;

    #[wasm_bindgen_test]
    fn test_serialize_true() {
        let result = serialize_result(DeciResult::Boolean(true)).unwrap();
        assert_eq!(result.type_array().to_vec(), vec![0, 0, 1]);
        assert_eq!(result.data().to_vec(), vec![1]);
    }

    #[wasm_bindgen_test]
    fn test_serialize_false() {
        let result = serialize_result(DeciResult::Boolean(false)).unwrap();
        assert_eq!(result.type_array().to_vec(), vec![0, 0, 1]);
        assert_eq!(result.data().to_vec(), vec![0]);
    }

    #[wasm_bindgen_test]
    fn test_serialize_positive_integers() {
        let result = serialize_result(DeciResult::Fraction(1, 1)).unwrap();
        assert_eq!(result.type_array().to_vec(), vec![1, 0, 16]);
        assert_eq!(
            result.data().to_vec(),
            vec![1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0]
        );
    }

    #[wasm_bindgen_test]
    fn test_serialize_fractions() {
        let result = serialize_result(DeciResult::Fraction(1, 3)).unwrap();
        assert_eq!(result.type_array().to_vec(), vec![1, 0, 16]);
        assert_eq!(
            result.data().to_vec(),
            vec![1, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0]
        );
    }

    #[wasm_bindgen_test]
    fn test_serialize_zero() {
        let result = serialize_result(DeciResult::Fraction(0, 1)).unwrap();
        assert_eq!(result.type_array().to_vec(), vec![1, 0, 16]);
        assert_eq!(
            result.data().to_vec(),
            vec![0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0]
        );
    }

    #[wasm_bindgen_test]
    fn test_serialize_negative_numbers() {
        let result = serialize_result(DeciResult::Fraction(-1, 1)).unwrap();
        assert_eq!(result.type_array().to_vec(), vec![1, 0, 16]);
        assert_eq!(
            result.data().to_vec(),
            vec![255, 255, 255, 255, 255, 255, 255, 255, 1, 0, 0, 0, 0, 0, 0, 0]
        );

        let result = serialize_result(DeciResult::Fraction(1, -1)).unwrap();
        assert_eq!(result.type_array().to_vec(), vec![1, 0, 16]);
        assert_eq!(
            result.data().to_vec(),
            vec![1, 0, 0, 0, 0, 0, 0, 0, 255, 255, 255, 255, 255, 255, 255, 255]
        );
    }

    #[wasm_bindgen_test]
    fn test_serialize_string() {
        let result = serialize_result(DeciResult::String("Hello, world!".to_string())).unwrap();
        assert_eq!(result.type_array().to_vec(), vec![3, 0, 13]);
        assert_eq!(result.data().to_vec(), "Hello, world!".as_bytes().to_vec());
    }

    #[wasm_bindgen_test]
    fn test_serialize_column_of_strings() {
        let column = DeciResult::Column(vec![
            DeciResult::String("Hello".to_string()),
            DeciResult::String("there".to_string()),
            DeciResult::String("world".to_string()),
            DeciResult::String("!".to_string()),
        ]);
        let result = serialize_result(column).unwrap();

        let expected_type = vec![
            4, 1, 4, // column
            3, 0, 5, // Hello
            3, 5, 5, // there
            3, 10, 5, // world
            3, 15, 1, // !
        ];
        assert_eq!(result.type_array().to_vec(), expected_type);

        let expected_data = "Hellothereworld!".as_bytes().to_vec();
        assert_eq!(result.data().to_vec(), expected_data);
    }

    #[wasm_bindgen_test]
    fn test_serialize_column_of_columns_of_strings() {
        let column = DeciResult::Column(vec![
            DeciResult::Column(vec![
                DeciResult::String("Hello".to_string()),
                DeciResult::String("World!".to_string()),
            ]),
            DeciResult::Column(vec![
                DeciResult::String("Deci".to_string()),
                DeciResult::String("Pad".to_string()),
            ]),
        ]);
        let result = serialize_result(column).unwrap();

        let expected_type = vec![
            4, 1, 2, // outer column
            4, 3, 2, // first inner column
            4, 5, 2, // second inner column
            3, 0, 5, // Hello
            3, 5, 6, // World!
            3, 11, 4, // Deci
            3, 15, 3, // Pad
        ];
        assert_eq!(result.type_array().to_vec(), expected_type);

        let expected_data = "HelloWorld!DeciPad".as_bytes().to_vec();
        assert_eq!(result.data().to_vec(), expected_data);
    }

    #[wasm_bindgen_test]
    fn test_serialize_3d_column_of_strings() {
        let column = DeciResult::Column(vec![
            DeciResult::Column(vec![
                DeciResult::Column(vec![
                    DeciResult::String("Short".to_string()),
                    DeciResult::String("Longer string".to_string()),
                ]),
                DeciResult::Column(vec![
                    DeciResult::String("Medium length".to_string()),
                    DeciResult::String("Very long string here".to_string()),
                ]),
            ]),
            DeciResult::Column(vec![
                DeciResult::Column(vec![
                    DeciResult::String("Another".to_string()),
                    DeciResult::String("Different lengths".to_string()),
                ]),
                DeciResult::Column(vec![
                    DeciResult::String("Test".to_string()),
                    DeciResult::String("Variable string sizes".to_string()),
                ]),
            ]),
        ]);
        let result = serialize_result(column).unwrap();

        let expected_type = vec![
            4, 1, 2, // outer column
            4, 3, 2, // first middle column
            4, 5, 2, // second middle column
            4, 7, 2, // first inner column
            4, 9, 2, // second inner column
            4, 11, 2, // third inner column
            4, 13, 2, // fourth inner column
            3, 0, 5, // "Short"
            3, 5, 13, // "Longer string"
            3, 18, 13, // "Medium length"
            3, 31, 21, // "Very long string here"
            3, 52, 7, // "Another"
            3, 59, 17, // "Different lengths"
            3, 76, 4, // "Test"
            3, 80, 21, // "Variable string sizes"
        ];
        assert_eq!(result.type_array().to_vec(), expected_type);

        let expected_data = "ShortLonger stringMedium lengthVery long string hereAnotherDifferent lengthsTestVariable string sizes".as_bytes().to_vec();
        assert_eq!(result.data().to_vec(), expected_data);
    }
}
