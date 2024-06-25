#![cfg(target_arch = "wasm32")]
extern crate wasm_bindgen_test;
use js_sys::{Object, Reflect, Uint8Array};
use std::convert::TryInto;
use wasm_bindgen::JsCast;
use wasm_bindgen::JsValue;
use wasm_bindgen_test::*;

#[derive(Eq, PartialEq, Debug)]
pub struct ColumnType {
    pub length: i32,
    pub content_type: Box<TypeDescription>,
    pub content_lengths: Option<Vec<i32>>,
}

#[derive(Eq, PartialEq, Debug)]
pub enum TypeDescription {
    Boolean,
    Fraction,
    String,
    Column(ColumnType),
}

pub fn decode_js_type_description(obj: JsValue) -> TypeDescription {
    // check whether jsvalue is an object
    if !obj.is_object() {
        panic!("Expected an object");
    }
    let obj = Object::from(obj);
    // check whether object has a type field
    if let Ok(has_type) = Reflect::has(&obj, &JsValue::from_str("type")) {
        if !has_type {
            panic!("Expected a type field");
        }
    } else {
        panic!("Expected a type field");
    }

    // match on type field
    let type_value = Reflect::get(&obj, &JsValue::from_str("type")).unwrap();
    if !type_value.is_string() {
        panic!("Expected a string");
    }

    let type_value = type_value.as_string().unwrap();
    // match on type value
    match type_value.as_str() {
        "string" => TypeDescription::String,

        "boolean" => TypeDescription::Boolean,

        "fraction" => TypeDescription::Fraction,

        "column" => {
            let length = Reflect::get(&obj, &JsValue::from_str("length")).unwrap();
            if length.js_typeof().as_string().unwrap() != "number" {
                panic!("Expected a number");
            }

            let length = length.as_f64().unwrap() as i32;

            let content_type = Reflect::get(&obj, &JsValue::from_str("content_type")).unwrap();
            let content_type = decode_js_type_description(content_type);

            // TODO handle content_lengths

            TypeDescription::Column(ColumnType {
                length,
                content_type: Box::new(content_type),
                content_lengths: None,
            })
        }

        _ => {
            panic!("Unknown type");
        }
    }
}

#[derive(Eq, PartialEq, Debug)]
pub enum Result {
    Boolean(bool),
    String(String),
    Fraction(i64, i64),
    Column(Vec<Result>),
}

fn decode_data(data: js_sys::Uint8Array, type_description: TypeDescription) -> Result {
    match type_description {
        TypeDescription::String => {
            let data = String::from_utf8(data.to_vec()).unwrap();
            Result::String(data)
        }

        TypeDescription::Boolean => {
            let data = data.to_vec();
            if data.len() != 1 {
                panic!("Expected a single byte");
            }

            let data = data[0];
            if data == 0 {
                Result::Boolean(false)
            } else if data == 1 {
                Result::Boolean(true)
            } else {
                panic!("Expected a boolean value");
            }
        }

        TypeDescription::Fraction => {
            if data.length() != 16 {
                panic!("Expected 16 bytes");
            }

            let mut bytes = vec![0u8; 16];
            data.copy_to(&mut bytes);

            // Convert the first 8 bytes to i64
            let numerator = i64::from_le_bytes(bytes[0..8].try_into().unwrap());
            // Convert the next 8 bytes to i64
            let denominator = i64::from_le_bytes(bytes[8..16].try_into().unwrap());

            Result::Fraction(numerator, denominator)
        }

        TypeDescription::Column(column_type) => {
            // let data = data.to_vec();
            let mut results = vec![];

            // let mut offset = 0;
            // for _ in 0..column_type.length {
            //     let result = decode_data(
            //         js_sys::Uint8Array::new(&data[offset..]),
            //         *column_type.content_type.clone(),
            //     );

            //     results.push(result);
            //     offset += 1;
            // }

            Result::Column(results)
        }
    }
}

pub fn decode_serialized_result(val: Object) -> Result {
    let type_description = Reflect::get(&val, &JsValue::from_str("type_description")).unwrap();
    let type_description = decode_js_type_description(type_description);

    let data = Reflect::get(&val, &JsValue::from_str("data")).unwrap();
    if !data.is_instance_of::<js_sys::Uint8Array>() {
        panic!("Expected a Uint8Array");
    }

    let data = js_sys::Uint8Array::from(data);
    return decode_data(data, type_description);
}

wasm_bindgen_test_configure!(run_in_browser);

#[cfg(test)]
mod decode_js_type_description_tests {
    use super::*;

    #[wasm_bindgen_test]
    fn decode_atomic_type_string() {
        let obj = Object::new();
        Reflect::set(
            &obj,
            &JsValue::from_str("type"),
            &JsValue::from_str("string"),
        )
        .unwrap();

        let result: TypeDescription = decode_js_type_description(obj.into());

        assert_eq!(result, TypeDescription::String);
    }

    #[wasm_bindgen_test]
    fn decode_atomic_type_boolean() {
        let obj = Object::new();
        Reflect::set(
            &obj,
            &JsValue::from_str("type"),
            &JsValue::from_str("boolean"),
        )
        .unwrap();

        let result: TypeDescription = decode_js_type_description(obj.into());

        assert_eq!(result, TypeDescription::Boolean);
    }

    #[wasm_bindgen_test]
    fn decode_atomic_type_fraction() {
        let obj = Object::new();
        Reflect::set(
            &obj,
            &JsValue::from_str("type"),
            &JsValue::from_str("fraction"),
        )
        .unwrap();

        let result: TypeDescription = decode_js_type_description(obj.into());

        assert_eq!(result, TypeDescription::Fraction);
    }

    #[wasm_bindgen_test]
    fn decode_type_column_test() {
        let obj = Object::new();
        Reflect::set(
            &obj,
            &JsValue::from_str("type"),
            &JsValue::from_str("column"),
        )
        .unwrap();

        Reflect::set(&obj, &JsValue::from_str("length"), &JsValue::from_f64(3.0)).unwrap();

        let content_type = Object::new();
        Reflect::set(
            &content_type,
            &JsValue::from_str("type"),
            &JsValue::from_str("fraction"),
        )
        .unwrap();

        Reflect::set(
            &obj,
            &JsValue::from_str("content_type"),
            &content_type.into(),
        );

        let result: TypeDescription = decode_js_type_description(obj.into());

        assert_eq!(
            result,
            TypeDescription::Column(ColumnType {
                length: 3,
                content_type: Box::new(TypeDescription::Fraction),
                content_lengths: None
            })
        );
    }
}

#[cfg(test)]
mod decode_serialized_result_tests {
    use super::*;

    #[wasm_bindgen_test]
    fn deserialize_fraction_test() {
        // Create the JavaScript object
        let obj = Object::new();

        // Set up the type description
        let type_description = Object::new();
        Reflect::set(
            &type_description,
            &JsValue::from_str("type"),
            &JsValue::from_str("fraction"),
        )
        .unwrap();
        Reflect::set(
            &obj,
            &JsValue::from_str("type_description"),
            &type_description,
        )
        .unwrap();

        // Set up the data
        let numerator: i64 = 42;
        let denominator: i64 = 7;
        let mut data = Vec::new();
        data.extend_from_slice(&numerator.to_le_bytes());
        data.extend_from_slice(&denominator.to_le_bytes());
        let uint8_array = Uint8Array::from(&data[..]);
        Reflect::set(&obj, &JsValue::from_str("data"), &uint8_array).unwrap();

        // Decode the serialized result
        let result = decode_serialized_result(obj);

        // Assert the result
        assert_eq!(result, Result::Fraction(42, 7));
    }

    #[wasm_bindgen_test]
    fn deserialize_boolean_test() {
        // Test for true value
        {
            let obj = Object::new();

            // Set up the type description
            let type_description = Object::new();
            Reflect::set(
                &type_description,
                &JsValue::from_str("type"),
                &JsValue::from_str("boolean"),
            )
            .unwrap();
            Reflect::set(
                &obj,
                &JsValue::from_str("type_description"),
                &type_description,
            )
            .unwrap();

            // Set up the data for true (1)
            let data = Uint8Array::new_with_length(1);
            data.set_index(0, 1);
            Reflect::set(&obj, &JsValue::from_str("data"), &data).unwrap();

            // Decode the serialized result
            let result = decode_serialized_result(obj);

            // Assert the result
            assert_eq!(result, Result::Boolean(true));
        }

        // Test for false value
        {
            let obj = Object::new();

            // Set up the type description
            let type_description = Object::new();
            Reflect::set(
                &type_description,
                &JsValue::from_str("type"),
                &JsValue::from_str("boolean"),
            )
            .unwrap();
            Reflect::set(
                &obj,
                &JsValue::from_str("type_description"),
                &type_description,
            )
            .unwrap();

            // Set up the data for false (0)
            let data = Uint8Array::new_with_length(1);
            data.set_index(0, 0);
            Reflect::set(&obj, &JsValue::from_str("data"), &data).unwrap();

            // Decode the serialized result
            let result = decode_serialized_result(obj);

            // Assert the result
            assert_eq!(result, Result::Boolean(false));
        }
    }

    #[wasm_bindgen_test]
    fn deserialize_string_test() {
        let obj = Object::new();

        // Set up the type description
        let type_description = Object::new();
        Reflect::set(
            &type_description,
            &JsValue::from_str("type"),
            &JsValue::from_str("string"),
        )
        .unwrap();
        Reflect::set(
            &obj,
            &JsValue::from_str("type_description"),
            &type_description,
        )
        .unwrap();

        // Set up the data
        let test_string = "Hello, World!";
        let string_bytes = test_string.as_bytes();
        let data = Uint8Array::new_with_length(string_bytes.len() as u32);
        data.copy_from(string_bytes);
        Reflect::set(&obj, &JsValue::from_str("data"), &data).unwrap();

        // Decode the serialized result
        let result = decode_serialized_result(obj);

        // Assert the result
        assert_eq!(result, Result::String(test_string.to_string()));
    }
}
