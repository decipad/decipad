// #![cfg(target_arch = "wasm32")]
extern crate wasm_bindgen_test;
use core::panic;
use js_sys::{Object, Reflect, Uint8Array};
use wasm_bindgen::JsCast;
use wasm_bindgen::JsValue;
use wasm_bindgen_test::*;

#[derive(PartialEq, Debug)]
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

fn decode_number(number: u64) -> (bool, ResultType) {
    // Extract the first bit
    let first_bit = ((number >> 63) & 1) != 0;

    // Clear the first bit to get the original number
    let original_number = (number & 0x7FFFFFFFFFFFFFFF) as usize;
    let result_option = match original_number {
        0 => Some(ResultType::Boolean),
        1 => Some(ResultType::Fraction),
        2 => Some(ResultType::Float),
        3 => Some(ResultType::String),
        4 => Some(ResultType::Column),
        _ => None,
    };

    let result = result_option.expect(&format!("Invalid ResultType value: {}", original_number));

    (first_bit, result)
}

fn read_i64_from_uint8array(array: &Uint8Array, offset: u32) -> i64 {
    let mut buffer = [0u8; 8];
    for i in 0..8 {
        buffer[i] = array.get_index(offset + i as u32) as u8;
    }
    i64::from_le_bytes(buffer)
}

// Note: we might be able to use a an optional offset param to get rid of the offset value
fn decode_data(data: &js_sys::Uint8Array, type_description: &[u64]) -> DeciResult {
    let (is_compressed, result_type) = decode_number(type_description[0]);
    if (is_compressed) {
        panic!("Compressed data is not supported at the top level");
    } else {
        let offset = type_description[1] as u32; // These probably shouldn't be u32
        let length = type_description[2] as u32; // but it mostly won't matter.
        match result_type {
            ResultType::Boolean => DeciResult::Boolean(data.get_index(offset) != 0),

            ResultType::Fraction => {
                let numerator = read_i64_from_uint8array(data, offset);
                let denominator = read_i64_from_uint8array(data, offset + 8);

                DeciResult::Fraction(numerator, denominator)
            }

            ResultType::String => {
                let mut buffer = Vec::new();
                for i in 0..length {
                    buffer.push(data.get_index(offset + i) as u8);
                }

                let string = String::from_utf8(buffer).unwrap();
                DeciResult::String(string)
            }

            ResultType::Float => {
                let float = read_i64_from_uint8array(data, offset);

                DeciResult::Float(float as f64)
            }

            ResultType::Column => {
                let (is_compressed, content_type) = decode_number(type_description[3]);
                let mut column_contents: Vec<DeciResult> = Vec::new();
                // handle uncompresed case
                if (!is_compressed) {
                    let mut type_description_offset: usize = 3;
                    let max: usize = (offset + length) as usize;
                    while type_description_offset < max {
                        let type_description_slice = &type_description[type_description_offset..];

                        let result = decode_data(data, type_description_slice);
                        column_contents.push(result);
                        type_description_offset += 3;
                    }

                    return DeciResult::Column(column_contents);
                }

                let item_count = type_description[4];
                let item_length = type_description[5];
                for i in 0..item_count {
                    let new_offset = offset + (i * item_length) as u32; // should probably be u64
                    let mut type_description_slice = type_description[3..].to_vec();
                    type_description_slice[0] = type_description[3] & 0x7FFFFFFFFFFFFFFF;
                    type_description_slice[1] = new_offset as u64;
                    type_description_slice[2] = item_length as u64;

                    column_contents.push(decode_data(data, &type_description_slice));
                }
                return DeciResult::Column(column_contents);
            }

            _ => {
                panic!("Unsupported result type")
            }
        }
    }
}

pub fn decode_serialized_result(val: Object) -> DeciResult {
    let type_description = Reflect::get(&val, &JsValue::from_str("type")).unwrap();
    if !type_description.is_instance_of::<js_sys::BigUint64Array>() {
        panic!("Expected a BigUint64Array");
    }

    let type_description = js_sys::BigUint64Array::from(type_description);
    let type_description: Vec<u64> = type_description.to_vec();

    let data = Reflect::get(&val, &JsValue::from_str("data")).unwrap();
    if !data.is_instance_of::<js_sys::Uint8Array>() {
        panic!("Expected a Uint8Array");
    }

    let data = js_sys::Uint8Array::from(data);
    return decode_data(&data, &type_description);
}

wasm_bindgen_test_configure!(run_in_browser);

#[cfg(test)]
mod decode_serialized_result_tests {
    use super::*;
    use std::panic;

    #[wasm_bindgen_test]
    fn deserialize_boolean_test() {
        // Test for true value
        {
            let data = Uint8Array::new_with_length(1);
            data.set_index(0, 1); // true is represented by 1

            let type_description = vec![
                0, // ResultType::Boolean (0) and not compressed
                0, // offset
                1, // length
            ];

            let result = decode_data(&data, &type_description);
            match result {
                DeciResult::Boolean(value) => assert!(value, "Expected true, but got false"),
                _ => panic!("Expected Boolean result, but got something else"),
            }
        }

        // Test for false value
        {
            let data = Uint8Array::new_with_length(1);
            data.set_index(0, 0); // false is represented by 0

            let type_description = vec![
                0, // ResultType::Boolean (0) and not compressed
                0, // offset
                1, // length
            ];

            let result = decode_data(&data, &type_description);
            match result {
                DeciResult::Boolean(value) => assert!(!value, "Expected false, but got true"),
                _ => panic!("Expected Boolean result, but got something else"),
            }
        }
    }

    #[wasm_bindgen_test]
    fn deserialize_fraction_test() {
        // Test for positive fraction (3/4)
        {
            let data = Uint8Array::new_with_length(16);
            data.set_index(0, 3); // numerator (little-endian)
            data.set_index(8, 4); // denominator (little-endian)

            let type_description = vec![
                1,  // ResultType::Fraction (1) and not compressed
                0,  // offset
                16, // length
            ];

            let result = decode_data(&data, &type_description);
            match result {
                DeciResult::Fraction(numerator, denominator) => {
                    assert_eq!(numerator, 3, "Expected numerator 3, but got {}", numerator);
                    assert_eq!(
                        denominator, 4,
                        "Expected denominator 4, but got {}",
                        denominator
                    );
                }
                _ => panic!("Expected Fraction result, but got something else"),
            }
        }

        // Test for negative fraction (-5/2)
        {
            let numerator: i64 = -5;
            let denominator: i64 = 2;
            let mut data = Vec::new();
            data.extend_from_slice(&numerator.to_le_bytes());
            data.extend_from_slice(&denominator.to_le_bytes());
            let uint8_array = Uint8Array::from(&data[..]);
            let type_description = vec![
                1,  // ResultType::Fraction (1) and not compressed
                0,  // offset
                16, // length
            ];

            let result = decode_data(&uint8_array, &type_description);
            match result {
                DeciResult::Fraction(numerator, denominator) => {
                    assert_eq!(
                        numerator, -5,
                        "Expected numerator -5, but got {}",
                        numerator
                    );
                    assert_eq!(
                        denominator, 2,
                        "Expected denominator 2, but got {}",
                        denominator
                    );
                }
                _ => panic!("Expected Fraction result, but got something else"),
            }
        }

        // Test for zero numerator (0/1)
        {
            let numerator: i64 = 0;
            let denominator: i64 = 1;
            let mut data = Vec::new();
            data.extend_from_slice(&numerator.to_le_bytes());
            data.extend_from_slice(&denominator.to_le_bytes());
            let uint8_array = Uint8Array::from(&data[..]);
            let type_description = vec![
                1,  // ResultType::Fraction (1) and not compressed
                0,  // offset
                16, // length
            ];

            let result = decode_data(&uint8_array, &type_description);
            match result {
                DeciResult::Fraction(numerator, denominator) => {
                    assert_eq!(numerator, 0, "Expected numerator 0, but got {}", numerator);
                    assert_eq!(
                        denominator, 1,
                        "Expected denominator 1, but got {}",
                        denominator
                    );
                }
                _ => panic!("Expected Fraction result, but got something else"),
            }
        }

        // Test for large numbers (2^60 / 2^30)
        {
            let numerator: i64 = 2_i64.pow(60);
            let denominator: i64 = 2_i64.pow(30);
            let mut data = Vec::new();
            data.extend_from_slice(&numerator.to_le_bytes());
            data.extend_from_slice(&denominator.to_le_bytes());
            let uint8_array = Uint8Array::from(&data[..]);
            let type_description = vec![
                1,  // ResultType::Fraction (1) and not compressed
                0,  // offset
                16, // length
            ];

            let result = decode_data(&uint8_array, &type_description);
            match result {
                DeciResult::Fraction(numerator, denominator) => {
                    assert_eq!(
                        numerator, 1152921504606846976,
                        "Expected numerator 1152921504606846976, but got {}",
                        numerator
                    );
                    assert_eq!(
                        denominator, 1073741824,
                        "Expected denominator 1073741824, but got {}",
                        denominator
                    );
                }
                _ => panic!("Expected Fraction result, but got something else"),
            }
        }
    }

    #[wasm_bindgen_test]
    fn deserialize_string_test() {
        // Test for a simple ASCII string
        {
            let test_string = "Hello, World!";
            let data = Uint8Array::new_with_length(test_string.len() as u32);
            for (i, &byte) in test_string.as_bytes().iter().enumerate() {
                data.set_index(i as u32, byte);
            }

            let type_description = vec![
                3,                        // ResultType::String (3) and not compressed
                0,                        // offset
                test_string.len() as u64, // length
            ];

            let result = decode_data(&data, &type_description);
            match result {
                DeciResult::String(value) => assert_eq!(
                    value, test_string,
                    "Expected '{}', but got '{}'",
                    test_string, value
                ),
                _ => panic!("Expected String result, but got something else"),
            }
        }

        // Test for an empty string
        {
            let data = Uint8Array::new_with_length(0);
            let type_description = vec![
                3, // ResultType::String (3) and not compressed
                0, // offset
                0, // length
            ];

            let result = decode_data(&data, &type_description);
            match result {
                DeciResult::String(value) => {
                    assert_eq!(value, "", "Expected empty string, but got '{}'", value)
                }
                _ => panic!("Expected String result, but got something else"),
            }
        }

        // Test for a string with non-ASCII characters
        {
            let test_string = "こんにちは世界";
            let utf8_bytes = test_string.as_bytes();
            let data = Uint8Array::new_with_length(utf8_bytes.len() as u32);
            for (i, &byte) in utf8_bytes.iter().enumerate() {
                data.set_index(i as u32, byte);
            }

            let type_description = vec![
                3,                       // ResultType::String (3) and not compressed
                0,                       // offset
                utf8_bytes.len() as u64, // length
            ];

            let result = decode_data(&data, &type_description);
            match result {
                DeciResult::String(value) => assert_eq!(
                    value, test_string,
                    "Expected '{}', but got '{}'",
                    test_string, value
                ),
                _ => panic!("Expected String result, but got something else"),
            }
        }

        // Test for a string with special characters
        {
            let test_string = "!@#$%^&*()_+{}[]|\\:;\"'<>,.?/~`";
            let data = Uint8Array::new_with_length(test_string.len() as u32);
            for (i, &byte) in test_string.as_bytes().iter().enumerate() {
                data.set_index(i as u32, byte);
            }

            let type_description = vec![
                3,                        // ResultType::String (3) and not compressed
                0,                        // offset
                test_string.len() as u64, // length
            ];

            let result = decode_data(&data, &type_description);
            match result {
                DeciResult::String(value) => assert_eq!(
                    value, test_string,
                    "Expected '{}', but got '{}'",
                    test_string, value
                ),
                _ => panic!("Expected String result, but got something else"),
            }
        }
    }

    #[wasm_bindgen_test]
    fn serialize_column_of_strings_test() {
        let string_values = vec!["Hello", "World", "🌍", "Test", ""];
        let string = "HelloWorld🌍Test";
        let data = Uint8Array::new_with_length(string.len() as u32);
        for (i, &byte) in string.as_bytes().iter().enumerate() {
            data.set_index(i as u32, byte);
        }

        // Create type description for the whole column
        let mut type_description = vec![
            4,                   // ResultType::Column
            0,                   // offset
            string.len() as u64, // length
        ];

        let mut offset = 0;
        for i in 0..string_values.len() {
            type_description.push(3); // ResultType::String
            type_description.push(offset); // offset
            type_description.push(string_values[i].len() as u64); // length
            offset += string_values[i].len() as u64;
        }

        // Decode the data
        let result = decode_data(&data, &type_description);

        // Assert the result
        match result {
            DeciResult::Column(column) => {
                assert_eq!(column.len(), string_values.len(), "Column length mismatch");
                for (i, value) in column.iter().enumerate() {
                    match value {
                        DeciResult::String(s) => {
                            assert_eq!(s, string_values[i], "String at index {} doesn't match", i)
                        }
                        _ => panic!("Expected String at index {}, got {:?}", i, value),
                    }
                }
            }
            _ => panic!("Expected Column result, got {:?}", result),
        }
    }

    #[wasm_bindgen_test]
    fn serialize_column_of_bools_test() {
        let data = Uint8Array::new_with_length(3);
        data.set_index(0, 1);
        data.set_index(1, 0);
        data.set_index(2, 1);

        let type_description = vec![
            4,             // ResultType::Column
            0,             // offset
            3,             // length
            0 | (1 << 63), // ResultType::Boolean (compressed)
            3,             // count
            1,             // content length
        ];
        let result = decode_data(&data, &type_description);

        // Check that result is Column(Bool(true), Bool(false), Bool(true))
        match result {
            DeciResult::Column(column) => {
                assert_eq!(column.len(), 3, "Column length should be 3");

                assert!(
                    matches!(column[0], DeciResult::Boolean(true)),
                    "First element should be Boolean(true)"
                );
                assert!(
                    matches!(column[1], DeciResult::Boolean(false)),
                    "Second element should be Boolean(false)"
                );
                assert!(
                    matches!(column[2], DeciResult::Boolean(true)),
                    "Third element should be Boolean(true)"
                );
            }
            _ => panic!("Expected Column result, got {:?}", result),
        }
    }

    #[wasm_bindgen_test]
    fn serialize_column_of_column_of_bools_test() {
        let data = Uint8Array::new_with_length(4);
        data.set_index(0, 1);
        data.set_index(1, 0);
        data.set_index(2, 0);
        data.set_index(3, 1);
        let type_description = vec![
            4,             // ResultType::Column
            0,             // offset
            3,             // length
            4 | (1 << 63), // ResultType::Column (compressed)
            2,             // count
            2,             // content length
            0 | (1 << 63), // ResultType::Boolean (compressed)
            2,             // count
            1,             // content length
        ];
        let result = decode_data(&data, &type_description);

        match result {
            DeciResult::Column(column_of_columns) => {
                assert_eq!(column_of_columns.len(), 2, "Column length should be 2");

                // Check first inner column
                if let DeciResult::Column(ref column) = column_of_columns[0] {
                    assert_eq!(column.len(), 2, "Inner column length should be 2");
                    assert!(
                        matches!(column[0], DeciResult::Boolean(true)),
                        "First element of first inner column should be Boolean(true)"
                    );
                    assert!(
                        matches!(column[1], DeciResult::Boolean(false)),
                        "Second element of first inner column should be Boolean(false)"
                    );
                } else {
                    panic!("Expected Column result, got {:?}", column_of_columns[0]);
                }

                // Check second inner column
                if let DeciResult::Column(ref column) = column_of_columns[1] {
                    assert_eq!(column.len(), 2, "Inner column length should be 2");
                    assert!(
                        matches!(column[0], DeciResult::Boolean(false)),
                        "First element of second inner column should be Boolean(false)"
                    );
                    assert!(
                        matches!(column[1], DeciResult::Boolean(true)),
                        "Second element of second inner column should be Boolean(true)"
                    );
                } else {
                    panic!("Expected Column result, got {:?}", column_of_columns[1]);
                }
            }
            _ => panic!("Expected Column result, got {:?}", result),
        }
    }
}
