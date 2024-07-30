// #![cfg(target_arch = "wasm32")]
extern crate wasm_bindgen_test;
use chrono::NaiveDateTime;
use csv::Error;
use js_sys::{BigUint64Array, Uint8Array};
use std::{collections::HashMap, io::ErrorKind};
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);
}

macro_rules! console_log {
    ($($t:tt)*) => (log(&format!($($t)*)))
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

#[derive(Clone, PartialEq, Debug, Copy)]
pub enum DateSpecificity {
    None = 0,
    Year,
    Quarter,
    Month,
    Day,
    Hour,
    Minute,
    Second,
    Millisecond,
}

#[derive(Clone, PartialEq, Debug, Default)]
pub struct Row {
    pub row_index_name: String,
    pub cells: HashMap<String, DeciResult>,
}

#[derive(Clone, PartialEq, Debug)]
pub enum DeciResult {
    Boolean(bool),
    String(String),
    Fraction(i64, i64),
    Float(f64),
    Column(Vec<DeciResult>),
    Date(Option<NaiveDateTime>, DateSpecificity),
    Table(Vec<DeciResult>),
    Range(Vec<DeciResult>),
    Row(Row),
    TypeError,
    Pending,
}

enum ResultType {
    Boolean = 0,
    Fraction = 1,
    Float = 2,
    String = 3,
    Column = 4,
    Date = 5,
    Table = 6,
    Range = 7,
    Row = 8,
    TypeError = 9,
    Pending = 10,
}

fn serialize_result_iter(
    results: &[DeciResult],
    type_array: &mut Vec<usize>,
    data_array: &mut Vec<u8>,
    data_length: &mut usize,
) -> Result<(), ErrorKind> {
    let mut next_results: Vec<DeciResult> = Vec::new();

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
            DeciResult::Date(date, specificity) => {
                data_array.extend_from_slice(&[*specificity as u8]);

                let mut length = 1;
                if let Some(date) = date {
                    let ms: i64 = date.timestamp_millis();
                    data_array.extend_from_slice(&ms.to_le_bytes());
                    length += 8;
                }

                type_array.extend_from_slice(&[
                    ResultType::Date as usize,
                    *data_length as usize,
                    length,
                ]);

                *data_length += length;
            }
            DeciResult::Column(values) => {
                type_array.extend_from_slice(&[
                    ResultType::Column as usize,
                    0, // Placeholder value
                    values.len(),
                ]);

                for value in values {
                    next_results.push(value.clone());
                }
            }
            DeciResult::Range(range_values) => {
                type_array.extend_from_slice(&[
                    ResultType::Range as usize,
                    *data_length as usize,
                    32, // Fixed length for Range (2 * 16 bytes for two DeciNumbers)
                ]);
                *data_length += 32;

                if range_values.len() != 2 {
                    return Err(ErrorKind::InvalidData);
                }

                for value in range_values {
                    match value {
                        DeciResult::Fraction(n, d) => {
                            data_array.extend_from_slice(&n.to_le_bytes());
                            data_array.extend_from_slice(&d.to_le_bytes());
                        }
                        _ => return Err(ErrorKind::InvalidData),
                    }
                }
            }

            DeciResult::Float(_) => return Err(ErrorKind::InvalidData),

            DeciResult::Table(table) => {
                type_array.extend_from_slice(&[
                    ResultType::Table as usize,
                    0,               // placeholder value
                    table.len() as usize,
                ])
            },

            DeciResult::Row(row) => {
                type_array.extend_from_slice(&[
                    ResultType::Row as usize,
                    0,               // placeholder value
                    row.cells.len(), // +1 for row_index_name
                ]);

                // Serialize row index name
                next_results.push(DeciResult::String(row.row_index_name.clone()));

                // Serialize each cell
                for (name, value) in &row.cells {
                    next_results.push(DeciResult::String(name.clone()));
                    next_results.push(value.clone());
                }
            }

            DeciResult::TypeError => return Err(ErrorKind::InvalidData),
            DeciResult::Pending => return Err(ErrorKind::InvalidData),
        }
    }

    // Time to fix placeholder values
    let mut offset = type_array.len() / 3;
    for i in (initial_type_array_length..type_array.len()).step_by(3) {
        if type_array[i] != ResultType::Column as usize
            && type_array[i] != ResultType::Table as usize
            && type_array[i] != ResultType::Row as usize
        {
            continue;
        }
        console_log!("offest {}", offset);
        type_array[i + 1] = offset as usize;
        offset += type_array[i + 2];
    }

    if !next_results.is_empty() {
        serialize_result_iter(&next_results, type_array, data_array, data_length)?;
    }

    Ok(())
}

fn serialize_string(
    s: &str,
    type_array: &mut Vec<usize>,
    data_array: &mut Vec<u8>,
    data_length: &mut usize,
) -> Result<(), ErrorKind> {
    let bytes = s.as_bytes();
    type_array.extend_from_slice(&[ResultType::String as usize, *data_length, bytes.len()]);
    data_array.extend_from_slice(bytes);
    *data_length += bytes.len();
    Ok(())
}

pub fn serialize_result(result: DeciResult) -> Result<SerializedResult, ErrorKind> {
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

pub fn deserialize_result(val: SerializedResult) -> Result<DeciResult, JsValue> {
    let type_description: Vec<u64> = val.type_array().to_vec();
    let data = val.data();

    deserialize_data_iter(&data, &type_description, 0)
}

fn deserialize_data_iter(
    data: &Uint8Array,
    type_description: &[u64],
    type_description_pointer: usize,
) -> Result<DeciResult, JsValue> {
    let (is_compressed, result_type) =
        decode_number(type_description[3 * type_description_pointer]);

    if is_compressed {
        return Err(JsValue::from_str(
            "Compressed data is not supported at the top level",
        ));
    }

    let offset = type_description[3 * type_description_pointer + 1] as usize;
    let length = type_description[3 * type_description_pointer + 2] as usize;

    match result_type {
        ResultType::Boolean => Ok(DeciResult::Boolean(data.get_index(offset as u32) != 0)),
        ResultType::Fraction => {
            let numerator = read_i64_from_uint8array(data, offset);
            let denominator = read_i64_from_uint8array(data, offset + 8);
            Ok(DeciResult::Fraction(numerator, denominator))
        }
        ResultType::String => {
            let buffer = data.slice(offset as u32, (offset + length) as u32);
            let value = String::from_utf8(buffer.to_vec())
                .map_err(|e| JsValue::from_str(&format!("Invalid UTF-8 sequence: {}", e)))?;
            Ok(DeciResult::String(value))
        }
        ResultType::Float => Err(JsValue::from_str("Floats are not supported yet")),
        ResultType::Date => {
            let date_specificity_number = data.get_index(offset as u32) as u8;
            let date_specificity = match date_specificity_number {
                0 => DateSpecificity::None,
                1 => DateSpecificity::Year,
                2 => DateSpecificity::Quarter,
                3 => DateSpecificity::Month,
                4 => DateSpecificity::Day,
                5 => DateSpecificity::Hour,
                6 => DateSpecificity::Minute,
                7 => DateSpecificity::Second,
                8 => DateSpecificity::Millisecond,
                _ => return Err(JsValue::from_str("Invalid DateSpecificity value")),
            };

            let date = if length > 1 {
                let ms = read_i64_from_uint8array(data, offset + 1);
                Some(NaiveDateTime::from_timestamp(ms / 1000, 0))
            } else {
                None
            };
            Ok(DeciResult::Date(date, date_specificity))
        }
        ResultType::Column => {
            let (is_compressed, _) = decode_number(type_description[3]);
            let data_type_offset = offset;
            let data_type_length = length;

            if !is_compressed {
                let mut column = Vec::new();
                for i in data_type_offset..data_type_offset + data_type_length {
                    let item = deserialize_data_iter(data, type_description, i)?;
                    column.push(item);
                }
                Ok(DeciResult::Column(column))
            } else {
                let item_count = type_description[4] as usize;
                let item_length = type_description[5] as usize;
                let mut column = Vec::with_capacity(item_count);

                for i in 0..item_count {
                    let new_offset = offset + i * item_length;
                    let mut type_description_slice = type_description[3..].to_vec();
                    type_description_slice[0] &= (1 << 63) - 1;
                    type_description_slice[1] = new_offset as u64;
                    type_description_slice[2] = item_length as u64;

                    let item = deserialize_data_iter(data, &type_description_slice, 0)?;
                    column.push(item);
                }
                Ok(DeciResult::Column(column))
            }
        }
        ResultType::Range => Err(JsValue::from_str("Floats are not supported yet")),
        ResultType::Table => Err(JsValue::from_str("Floats are not supported yet")),
        ResultType::Row => Err(JsValue::from_str("Floats are not supported yet")),
        ResultType::TypeError => Err(JsValue::from_str("Floats are not supported yet")),
        ResultType::Pending => Err(JsValue::from_str("Floats are not supported yet")),
    }
}

fn decode_number(number: u64) -> (bool, ResultType) {
    let is_compressed = (number & (1u64 << 63)) != 0;
    let original_number = number & 0x7FFFFFFFFFFFFFFFu64; // Clear the highest bit

    let result_type = match original_number {
        0 => ResultType::Boolean,
        1 => ResultType::Fraction,
        2 => ResultType::Float,
        3 => ResultType::String,
        4 => ResultType::Column,
        5 => ResultType::Date,
        _ => panic!("Invalid ResultType value: {}", original_number),
    };

    (is_compressed, result_type)
}

fn read_i64_from_uint8array(array: &Uint8Array, offset: usize) -> i64 {
    let mut buffer = [0u8; 8];
    for i in 0..8 {
        buffer[i] = array.get_index((offset + i) as u32) as u8;
    }
    i64::from_le_bytes(buffer)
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
    fn test_serialize_date_with_value() {
        let date = NaiveDateTime::from_timestamp(1721668184, 0);
        let result = serialize_result(DeciResult::Date(Some(date), DateSpecificity::Day)).unwrap();
        assert_eq!(result.type_array().to_vec(), vec![5, 0, 9]);
        assert_eq!(
            result.data().to_vec(),
            vec![4, 192, 167, 107, 219, 144, 1, 0, 0]
        );
    }

    #[wasm_bindgen_test]
    fn test_serialize_date_without_value() {
        let result = serialize_result(DeciResult::Date(None, DateSpecificity::Day)).unwrap();
        assert_eq!(result.type_array().to_vec(), vec![5, 0, 1]);
        assert_eq!(result.data().to_vec(), vec![4]);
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

    #[wasm_bindgen_test]
    fn test_serialize_range() {
        let range = DeciResult::Range(vec![DeciResult::Fraction(2, 1), DeciResult::Fraction(8, 1)]);
        let result = serialize_result(range).unwrap();

        assert_eq!(result.type_array().to_vec(), vec![7, 0, 32]);
        assert_eq!(
            result.data().to_vec(),
            vec![
                2, 0, 0, 0, 0, 0, 0, 0, // 2n
                1, 0, 0, 0, 0, 0, 0, 0, // 1n
                8, 0, 0, 0, 0, 0, 0, 0, // 8n
                1, 0, 0, 0, 0, 0, 0, 0, // 1n
            ]
        );
    }

    #[wasm_bindgen_test]
    fn test_serialize_row() {
        let mut cells = HashMap::new();
        cells.insert(
            "String".to_string(),
            DeciResult::String("Hello there".to_string()),
        );
        cells.insert("Number".to_string(), DeciResult::Fraction(1, 3));

        let row = DeciResult::Row(Row {
            row_index_name: "rowIndexName".to_string(),
            cells,
        });

        let result = serialize_result(row).unwrap();

        // Check the type array length
        assert_eq!(result.type_array().length(), 6 * 3);

        // Check the first entry (Row type)
        assert_eq!(result.type_array().get_index(0), 8);
        assert_eq!(result.type_array().get_index(1), 1);
        assert_eq!(result.type_array().get_index(2), 2);

        // Check the second entry (rowIndexName)
        assert_eq!(result.type_array().get_index(3), 3);
        assert_eq!(result.type_array().get_index(4), 0);
        assert_eq!(result.type_array().get_index(5), 12);

        // Check the remaining entries without assuming order
        let mut found_string = false;
        let mut found_number = false;

        for i in 2..6 {
            let entry_type = result.type_array().get_index(i * 3);
            let entry_length = result.type_array().get_index(i * 3 + 2);

            if entry_type == 3 && entry_length == 6 {
                // String key
                found_string = true;
            } else if entry_type == 3 && entry_length == 11 {
                // String value
                found_string = true;
            } else if entry_type == 3 && entry_length == 6 {
                // Number key
                found_number = true;
            } else if entry_type == 1 && entry_length == 16 {
                // Fraction value
                found_number = true;
            }
        }

        assert!(found_string, "String entry not found");
        assert!(found_number, "Number entry not found");

        // Check the data content
        let data_str = String::from_utf8(result.data().to_vec()).unwrap();
        assert!(data_str.contains("rowIndexName"));
        assert!(data_str.contains("String"));
        assert!(data_str.contains("Hello there"));
        assert!(data_str.contains("Number"));

        // Check for the presence of 1 and 3 as little-endian i64
        let data = result.data().to_vec();
        assert!(data.windows(8).any(|window| window == 1i64.to_le_bytes()));
        assert!(data.windows(8).any(|window| window == 3i64.to_le_bytes()));
    }
}

#[cfg(test)]
mod deserialize_result_tests {
    use super::*;
    use wasm_bindgen_test::*;

    fn create_serialized_result(type_array: Vec<u64>, data: Vec<u8>) -> SerializedResult {
        let type_array_js = BigUint64Array::new_with_length(type_array.len() as u32);
        for (i, &value) in type_array.iter().enumerate() {
            type_array_js.set_index(i as u32, value);
        }

        let data_array_js = Uint8Array::new_with_length(data.len() as u32);
        data_array_js.copy_from(&data);

        SerializedResult::new(type_array_js, data_array_js)
    }

    #[wasm_bindgen_test]
    fn test_deserialize_boolean_true() {
        let serialized = create_serialized_result(vec![0, 0, 1], vec![1]);
        let result = deserialize_result(serialized).unwrap();
        assert_eq!(result, DeciResult::Boolean(true));
    }

    #[wasm_bindgen_test]
    fn test_deserialize_boolean_false() {
        let serialized = create_serialized_result(vec![0, 0, 1], vec![0]);
        let result = deserialize_result(serialized).unwrap();
        assert_eq!(result, DeciResult::Boolean(false));
    }

    #[wasm_bindgen_test]
    fn test_deserialize_positive_fraction() {
        let serialized = create_serialized_result(
            vec![1, 0, 16],
            vec![1, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0],
        );
        let result = deserialize_result(serialized).unwrap();
        assert_eq!(result, DeciResult::Fraction(1, 3));
    }

    #[wasm_bindgen_test]
    fn test_deserialize_negative_fraction() {
        let serialized = create_serialized_result(
            vec![1, 0, 16],
            vec![
                255, 255, 255, 255, 255, 255, 255, 255, 2, 0, 0, 0, 0, 0, 0, 0,
            ],
        );
        let result = deserialize_result(serialized).unwrap();
        assert_eq!(result, DeciResult::Fraction(-1, 2));
    }

    #[wasm_bindgen_test]
    fn test_deserialize_infinity() {
        let serialized = create_serialized_result(
            vec![1, 0, 16],
            vec![1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        );
        let result = deserialize_result(serialized).unwrap();
        assert_eq!(result, DeciResult::Fraction(1, 0));
    }

    #[wasm_bindgen_test]
    fn test_deserialize_negative_infinity() {
        let serialized = create_serialized_result(
            vec![1, 0, 16],
            vec![
                255, 255, 255, 255, 255, 255, 255, 255, 0, 0, 0, 0, 0, 0, 0, 0,
            ],
        );
        let result = deserialize_result(serialized).unwrap();
        assert_eq!(result, DeciResult::Fraction(-1, 0));
    }

    #[wasm_bindgen_test]
    fn test_deserialize_date_with_value() {
        let serializde =
            create_serialized_result(vec![5, 0, 9], vec![4, 192, 167, 107, 219, 144, 1, 0, 0]);
        let result = deserialize_result(serializde).unwrap();
        assert_eq!(
            result,
            DeciResult::Date(
                Some(NaiveDateTime::from_timestamp(1721668184, 0)),
                DateSpecificity::Day
            )
        );
    }
    #[wasm_bindgen_test]
    fn test_deserialize_date_without_value() {
        let serialized = create_serialized_result(vec![5, 0, 1], vec![4]);
        let result = deserialize_result(serialized).unwrap();
        assert_eq!(result, DeciResult::Date(None, DateSpecificity::Day));
    }

    #[wasm_bindgen_test]
    fn test_deserialize_string() {
        let serialized = create_serialized_result(vec![3, 0, 13], b"Hello, world!".to_vec());
        let result = deserialize_result(serialized).unwrap();
        assert_eq!(result, DeciResult::String("Hello, world!".to_string()));
    }

    #[wasm_bindgen_test]
    fn test_deserialize_uncompressed_column_of_booleans() {
        let serialized = create_serialized_result(
            vec![4, 1, 4, 0, 0, 1, 0, 1, 1, 0, 2, 1, 0, 3, 1],
            vec![1, 0, 1, 0],
        );
        let result = deserialize_result(serialized).unwrap();
        if let DeciResult::Column(values) = result {
            assert_eq!(
                values,
                vec![
                    DeciResult::Boolean(true),
                    DeciResult::Boolean(false),
                    DeciResult::Boolean(true),
                    DeciResult::Boolean(false)
                ]
            );
        } else {
            panic!("Expected Column result");
        }
    }

    #[wasm_bindgen_test]
    fn test_deserialize_uncompressed_column_of_fractions() {
        let serialized = create_serialized_result(
            vec![4, 1, 3, 1, 0, 16, 1, 16, 16, 1, 32, 16],
            vec![
                1, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0,
                0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0,
            ],
        );
        let result = deserialize_result(serialized).unwrap();
        if let DeciResult::Column(values) = result {
            assert_eq!(
                values,
                vec![
                    DeciResult::Fraction(1, 2),
                    DeciResult::Fraction(3, 4),
                    DeciResult::Fraction(5, 6)
                ]
            );
        } else {
            panic!("Expected Column result");
        }
    }

    #[wasm_bindgen_test]
    fn test_deserialize_uncompressed_column_of_strings() {
        let serialized = create_serialized_result(
            vec![4, 1, 3, 3, 0, 5, 3, 5, 5, 3, 10, 4],
            b"HelloWorldTest".to_vec(),
        );
        let result = deserialize_result(serialized).unwrap();
        if let DeciResult::Column(values) = result {
            assert_eq!(
                values,
                vec![
                    DeciResult::String("Hello".to_string()),
                    DeciResult::String("World".to_string()),
                    DeciResult::String("Test".to_string())
                ]
            );
        } else {
            panic!("Expected Column result");
        }
    }

    #[wasm_bindgen_test]
    fn test_deserialize_compressed_column_of_booleans() {
        let serialized =
            create_serialized_result(vec![4, 0, 3, 9223372036854775808, 3, 1], vec![1, 0, 1]);
        let result = deserialize_result(serialized).unwrap();
        if let DeciResult::Column(values) = result {
            assert_eq!(
                values,
                vec![
                    DeciResult::Boolean(true),
                    DeciResult::Boolean(false),
                    DeciResult::Boolean(true)
                ]
            );
        } else {
            panic!("Expected Column result");
        }
    }

    #[wasm_bindgen_test]
    fn test_deserialize_compressed_column_of_fractions() {
        let serialized = create_serialized_result(
            vec![4, 0, 48, 9223372036854775809, 3, 16],
            vec![
                1, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0,
                0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0,
            ],
        );
        let result = deserialize_result(serialized).unwrap();
        if let DeciResult::Column(values) = result {
            assert_eq!(
                values,
                vec![
                    DeciResult::Fraction(1, 2),
                    DeciResult::Fraction(3, 4),
                    DeciResult::Fraction(5, 6)
                ]
            );
        } else {
            panic!("Expected Column result");
        }
    }

    #[wasm_bindgen_test]
    fn test_deserialize_nested_columns_uncompressed() {
        let serialized = create_serialized_result(
            vec![
                4, 1, 2, 4, 3, 2, 4, 5, 2, 0, 0, 1, 0, 1, 1, 0, 2, 1, 0, 3, 1,
            ],
            vec![1, 0, 0, 1],
        );
        let result = deserialize_result(serialized).unwrap();
        if let DeciResult::Column(outer_values) = result {
            assert_eq!(outer_values.len(), 2);
            if let (DeciResult::Column(inner1), DeciResult::Column(inner2)) =
                (&outer_values[0], &outer_values[1])
            {
                assert_eq!(
                    inner1,
                    &vec![DeciResult::Boolean(true), DeciResult::Boolean(false)]
                );
                assert_eq!(
                    inner2,
                    &vec![DeciResult::Boolean(false), DeciResult::Boolean(true)]
                );
            } else {
                panic!("Expected nested Columns");
            }
        } else {
            panic!("Expected Column result");
        }
    }

    #[wasm_bindgen_test]
    fn test_deserialize_nested_columns_compressed() {
        let serialized = create_serialized_result(
            vec![
                4,
                0,
                4,
                9223372036854775812,
                2,
                2,
                9223372036854775808,
                2,
                1,
            ],
            vec![1, 0, 0, 1],
        );
        let result = deserialize_result(serialized).unwrap();
        if let DeciResult::Column(outer_values) = result {
            assert_eq!(outer_values.len(), 2);
            if let (DeciResult::Column(inner1), DeciResult::Column(inner2)) =
                (&outer_values[0], &outer_values[1])
            {
                assert_eq!(
                    inner1,
                    &vec![DeciResult::Boolean(true), DeciResult::Boolean(false)]
                );
                assert_eq!(
                    inner2,
                    &vec![DeciResult::Boolean(false), DeciResult::Boolean(true)]
                );
            } else {
                panic!("Expected nested Columns");
            }
        } else {
            panic!("Expected Column result");
        }
    }

    #[wasm_bindgen_test]
    fn test_deserialize_column_of_columns_of_strings() {
        let serialized = create_serialized_result(
            vec![
                4, 1, 2, 4, 3, 2, 4, 5, 2, 3, 0, 5, 3, 5, 6, 3, 11, 4, 3, 15, 3,
            ],
            b"HelloWorld!DeciPad".to_vec(),
        );
        let result = deserialize_result(serialized).unwrap();
        if let DeciResult::Column(outer_values) = result {
            assert_eq!(outer_values.len(), 2);
            if let (DeciResult::Column(inner1), DeciResult::Column(inner2)) =
                (&outer_values[0], &outer_values[1])
            {
                assert_eq!(
                    inner1,
                    &vec![
                        DeciResult::String("Hello".to_string()),
                        DeciResult::String("World!".to_string())
                    ]
                );
                assert_eq!(
                    inner2,
                    &vec![
                        DeciResult::String("Deci".to_string()),
                        DeciResult::String("Pad".to_string())
                    ]
                );
            } else {
                panic!("Expected nested Columns");
            }
        } else {
            panic!("Expected Column result");
        }
    }
}
