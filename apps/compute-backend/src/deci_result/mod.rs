// #![cfg(target_arch = "wasm32")]
extern crate wasm_bindgen_test;
use crate::types::DeciResult;
use core::panic;
use js_sys::{Object, Reflect, Uint8Array};
use wasm_bindgen::prelude::*;
use wasm_bindgen::JsCast;
use wasm_bindgen::JsValue;
use wasm_bindgen_test::*;
enum ResultType {
    Boolean = 0,
    Fraction = 1,
    Float = 2,
    String = 3,
    Column = 4,
}

#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);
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

fn read_f64_from_uint8array(array: &Uint8Array, offset: u32) -> f64 {
    let mut buffer = [0u8; 8];
    for i in 0..8 {
        buffer[i] = array.get_index(offset + i as u32) as u8;
    }
    f64::from_le_bytes(buffer)
}

// Note: we might be able to use a an optional offset param to get rid of the offset value
pub fn decode_data(data: &js_sys::Uint8Array, type_description: &[u64]) -> DeciResult {
    let (is_compressed, result_type) = decode_number(type_description[0]);
    if is_compressed {
        panic!("Compressed data is not supported at the top level");
    }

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
            let float = read_f64_from_uint8array(data, offset);

            DeciResult::Float(float)
        }

        ResultType::Column => {
            let (is_compressed, _) = decode_number(type_description[3]);
            let mut column_contents: Vec<DeciResult> = Vec::new();
            if !is_compressed {
                let mut type_description_offset: usize = 3;
                let max: usize = (offset + length) as usize;
                while type_description_offset < max {
                    let type_description_slice = &type_description[type_description_offset..];
                    let result = decode_data(data, type_description_slice);
                    column_contents.push(result);
                    type_description_offset += 3;
                }
            } else {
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
            }
            return DeciResult::Column(column_contents);
        }

        _ => {
            panic!("Unsupported result type")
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

pub fn encode_serialized_resut(result: DeciResult, offset_: Option<u64>) -> Object {
    let offset = offset_.unwrap_or_else(|| 0);
    let js_object = Object::new();
    let mut type_description = Vec::new();
    let mut data = Vec::new();

    match result {
        DeciResult::Boolean(value) => {
            type_description.push(0);
            type_description.push(offset);
            type_description.push(1);

            data.push(if value { 1 } else { 0 });
        }

        DeciResult::Fraction(numerator, denominator) => {
            type_description.push(1);
            type_description.push(offset);
            type_description.push(16);

            data.extend_from_slice(&numerator.to_le_bytes());
            data.extend_from_slice(&denominator.to_le_bytes());
        }

        DeciResult::Float(value) => {
            type_description.push(2);
            type_description.push(offset);
            type_description.push(8);

            data.extend_from_slice(&value.to_le_bytes());
        }

        DeciResult::String(value) => {
            type_description.push(3);
            type_description.push(offset);
            type_description.push(value.len() as u64);

            data.extend(value.as_bytes());
        }

        DeciResult::Column(column) => {
            type_description.push(4);
            type_description.push(offset);
            type_description.push(column.len() as u64);

            let mut column_type_description = Vec::new();
            let mut column_data = Vec::new();
            for item in &column {
                let item_offset = column_data.len() as u64;
                let item_js_object = encode_serialized_resut(item.clone(), Some(item_offset));
                let item_type_description =
                    Reflect::get(&item_js_object, &JsValue::from_str("type"))
                        .unwrap()
                        .dyn_into::<js_sys::BigUint64Array>()
                        .unwrap();
                let item_data = Reflect::get(&item_js_object, &JsValue::from_str("data"))
                    .unwrap()
                    .dyn_into::<js_sys::Uint8Array>()
                    .unwrap();

                column_type_description.extend(item_type_description.to_vec());
                column_data.extend(item_data.to_vec());
            }

            type_description.push(column.len() as u64);
            type_description.push(column_type_description.len() as u64);

            // Convert u64 values to bytes before extending
            for &value in &column_type_description {
                data.extend_from_slice(&value.to_le_bytes());
            }
            data.extend(column_data);
        }
    }

    // Convert type_description to BigUint64Array
    let type_array = js_sys::BigUint64Array::new_with_length(type_description.len() as u32);
    for (i, &value) in type_description.iter().enumerate() {
        type_array.set_index(i as u32, value);
    }

    // Convert data to Uint8Array
    let data_array = js_sys::Uint8Array::new_with_length(data.len() as u32);
    data_array.copy_from(&data);

    Reflect::set(&js_object, &JsValue::from_str("type"), &type_array).unwrap();
    Reflect::set(&js_object, &JsValue::from_str("data"), &data_array).unwrap();

    js_object
}

wasm_bindgen_test_configure!(run_in_browser);

#[cfg(test)]
mod decode_serialized_result_tests {
    use super::*;
    use std::panic;

    #[wasm_bindgen_test]
    fn test_deserialize() {
        let dat = Uint8Array::new_with_length(32);
        dat.set_index(0, 1);
        dat.set_index(8, 1);
        dat.set_index(16, 2);
        dat.set_index(24, 1);

        let type_desc = vec![4, 0, 32, 1 | 1 << 63, 2, 16];

        assert_eq!(
            decode_data(&dat, &type_desc).get_string(),
            "[1/1, 2/1]".to_string()
        );
    }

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
    fn deserialize_column_of_strings_test() {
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
    fn deserialize_column_of_bools_test() {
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
    fn deserialize_column_of_column_of_bools_test() {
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

#[cfg(test)]
#[cfg(test)]
mod encode_serialized_result_tests {
    use super::*;
    use std::panic;

    #[wasm_bindgen_test]
    fn encode_boolean_test() {
        let result = DeciResult::Boolean(true);
        let encoded = encode_serialized_resut(result, None);

        let type_value = Reflect::get(&encoded, &JsValue::from_str("type")).unwrap();
        let data_value = Reflect::get(&encoded, &JsValue::from_str("data")).unwrap();

        assert!(
            type_value.is_instance_of::<js_sys::BigUint64Array>(),
            "Expected type to be a BigUint64Array, but it wasn't"
        );
        assert!(
            data_value.is_instance_of::<js_sys::Uint8Array>(),
            "Expected data to be a Uint8Array, but it wasn't"
        );

        let type_array = js_sys::BigUint64Array::from(type_value);
        let data_array = js_sys::Uint8Array::from(data_value);

        assert_eq!(
            type_array.length(),
            3,
            "Type array length mismatch. Expected 3, got {}",
            type_array.length()
        );
        assert_eq!(
            data_array.length(),
            1,
            "Data array length mismatch. Expected 1, got {}",
            data_array.length()
        );

        assert_eq!(
            type_array.get_index(0),
            0,
            "First type element mismatch. Expected 0 (ResultType::Boolean), got {}",
            type_array.get_index(0)
        );
        assert_eq!(
            type_array.get_index(1),
            0,
            "Second type element (offset) mismatch. Expected 0, got {}",
            type_array.get_index(1)
        );
        assert_eq!(
            type_array.get_index(2),
            1,
            "Third type element (length) mismatch. Expected 1, got {}",
            type_array.get_index(2)
        );

        assert_eq!(
            data_array.get_index(0),
            1,
            "Data value mismatch. Expected 1 (true), got {}",
            data_array.get_index(0)
        );
    }

    #[wasm_bindgen_test]
    fn encode_fraction_test() {
        let result = DeciResult::Fraction(3, 4);
        let encoded = encode_serialized_resut(result, None);

        let type_value = Reflect::get(&encoded, &JsValue::from_str("type")).unwrap();
        let data_value = Reflect::get(&encoded, &JsValue::from_str("data")).unwrap();

        assert!(
            type_value.is_instance_of::<js_sys::BigUint64Array>(),
            "Expected type to be a BigUint64Array, but it wasn't"
        );
        assert!(
            data_value.is_instance_of::<js_sys::Uint8Array>(),
            "Expected data to be a Uint8Array, but it wasn't"
        );

        let type_array = js_sys::BigUint64Array::from(type_value);
        let data_array = js_sys::Uint8Array::from(data_value);

        assert_eq!(
            type_array.get_index(0),
            1,
            "First type element mismatch. Expected 1 (ResultType::Fraction), got {}",
            type_array.get_index(0)
        );
        assert_eq!(
            type_array.get_index(1),
            0,
            "Second type element (offset) mismatch. Expected 0, got {}",
            type_array.get_index(1)
        );
        assert_eq!(
            type_array.get_index(2),
            16,
            "Third type element (length) mismatch. Expected 16, got {}",
            type_array.get_index(2)
        );

        let numerator = read_i64_from_uint8array(&data_array, 0);
        let denominator = read_i64_from_uint8array(&data_array, 8);
        assert_eq!(
            numerator, 3,
            "Numerator mismatch. Expected 3, got {}",
            numerator
        );
        assert_eq!(
            denominator, 4,
            "Denominator mismatch. Expected 4, got {}",
            denominator
        );
    }

    #[wasm_bindgen_test]
    fn encode_float_test() {
        let result = DeciResult::Float(3.14);
        let encoded = encode_serialized_resut(result, None);

        let type_value = Reflect::get(&encoded, &JsValue::from_str("type")).unwrap();
        let data_value = Reflect::get(&encoded, &JsValue::from_str("data")).unwrap();

        assert!(
            type_value.is_instance_of::<js_sys::BigUint64Array>(),
            "Expected type to be a BigUint64Array, but it wasn't"
        );
        assert!(
            data_value.is_instance_of::<js_sys::Uint8Array>(),
            "Expected data to be a Uint8Array, but it wasn't"
        );

        let type_array = js_sys::BigUint64Array::from(type_value);
        let data_array = js_sys::Uint8Array::from(data_value);

        assert_eq!(
            type_array.get_index(0),
            2,
            "First type element mismatch. Expected 2 (ResultType::Float), got {}",
            type_array.get_index(0)
        );
        assert_eq!(
            type_array.get_index(1),
            0,
            "Second type element (offset) mismatch. Expected 0, got {}",
            type_array.get_index(1)
        );
        assert_eq!(
            type_array.get_index(2),
            8,
            "Third type element (length) mismatch. Expected 8, got {}",
            type_array.get_index(2)
        );

        let float_value = read_f64_from_uint8array(&data_array, 0);
        assert!(
            (float_value - 3.14).abs() < f64::EPSILON,
            "Float value mismatch. Expected 3.14, got {}",
            float_value
        );
    }

    #[wasm_bindgen_test]
    fn encode_string_test() {
        let result = DeciResult::String("Hello, World!".to_string());
        let encoded = encode_serialized_resut(result, None);

        let type_value = Reflect::get(&encoded, &JsValue::from_str("type")).unwrap();
        let data_value = Reflect::get(&encoded, &JsValue::from_str("data")).unwrap();

        assert!(
            type_value.is_instance_of::<js_sys::BigUint64Array>(),
            "Expected type to be a BigUint64Array, but it wasn't"
        );
        assert!(
            data_value.is_instance_of::<js_sys::Uint8Array>(),
            "Expected data to be a Uint8Array, but it wasn't"
        );

        let type_array = js_sys::BigUint64Array::from(type_value);
        let data_array = js_sys::Uint8Array::from(data_value);

        assert_eq!(
            type_array.get_index(0),
            3,
            "First type element mismatch. Expected 3 (ResultType::String), got {}",
            type_array.get_index(0)
        );
        assert_eq!(
            type_array.get_index(1),
            0,
            "Second type element (offset) mismatch. Expected 0, got {}",
            type_array.get_index(1)
        );
        assert_eq!(
            type_array.get_index(2),
            13,
            "Third type element (length) mismatch. Expected 13, got {}",
            type_array.get_index(2)
        );

        let mut buffer = vec![0u8; 13];
        data_array.copy_to(&mut buffer);
        let string = String::from_utf8(buffer).unwrap();
        assert_eq!(
            string, "Hello, World!",
            "String content mismatch. Expected 'Hello, World!', got '{}'",
            string
        );
    }

    /*
    #[wasm_bindgen_test]
    fn encode_column_of_strings_test() {
        let strings = vec!["Hello", "World", "Test"];
        let result = DeciResult::Column(
            strings
                .iter()
                .map(|&s| DeciResult::String(s.to_string()))
                .collect(),
        );
        let encoded = encode_serialized_resut(result, None);

        let type_value = Reflect::get(&encoded, &JsValue::from_str("type")).unwrap();
        let data_value = Reflect::get(&encoded, &JsValue::from_str("data")).unwrap();

        assert!(
            type_value.is_instance_of::<js_sys::BigUint64Array>(),
            "Expected type to be a BigUint64Array, but it wasn't"
        );
        assert!(
            data_value.is_instance_of::<js_sys::Uint8Array>(),
            "Expected data to be a Uint8Array, but it wasn't"
        );

        let type_array = js_sys::BigUint64Array::from(type_value);
        let data_array = js_sys::Uint8Array::from(data_value);

        // Check the main column type
        assert_eq!(
            type_array.get_index(0),
            4,
            "First type element mismatch. Expected 4 (ResultType::Column), got {}",
            type_array.get_index(0)
        );
        assert_eq!(
            type_array.get_index(1),
            0,
            "Second type element (offset) mismatch. Expected 0, got {}",
            type_array.get_index(1)
        );
        assert_eq!(
            type_array.get_index(2),
            14,
            "Third type element (length) mismatch. Expected 14, got {}",
            type_array.get_index(2)
        );

        // Check each string in the column
        let mut offset: u32 = 0;
        for (i, expected_string) in strings.iter().enumerate() {
            let type_index = 3 + i * 3;
            assert_eq!(
                type_array.get_index(type_index as u32),
                3,
                "String {} type mismatch. Expected 3 (ResultType::String), got {}",
                i,
                type_array.get_index(type_index as u32)
            );
            assert_eq!(
                type_array.get_index((type_index + 1) as u32),
                offset as u64,
                "String {} offset mismatch. Expected {}, got {}",
                i,
                offset,
                type_array.get_index((type_index + 1) as u32)
            );
            assert_eq!(
                type_array.get_index((type_index + 2) as u32),
                expected_string.len() as u64,
                "String {} length mismatch. Expected {}, got {}",
                i,
                expected_string.len(),
                type_array.get_index((type_index + 2) as u32)
            );

            let mut buffer = vec![0u8; expected_string.len()];
            let start = offset;
            let end = offset + expected_string.len() as u32;
            data_array.slice(start, end).copy_to(&mut buffer);
            let actual_string = String::from_utf8(buffer).unwrap();
            assert_eq!(
                actual_string, *expected_string,
                "String content mismatch at index {}. Expected '{}', got '{}'",
                i, expected_string, actual_string
            );

            offset += expected_string.len() as u32;
        }
    }*/
}
