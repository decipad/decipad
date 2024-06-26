//! Test suite for the Web and headless browsers.
use js_sys::Float64Array;
#[cfg(target_arch = "wasm32")]
extern crate wasm_bindgen_test;
use compute_backend::ComputeBackend;
use js_sys::{Float64Array, Object, Reflect};
use compute_backend::deci_result::{decode_js_type_description, TypeDescription};
use wasm_bindgen_test::*;
use wasm_bindgen::JsValue;

wasm_bindgen_test_configure!(run_in_browser);

#[wasm_bindgen_test]
fn simple_slice() {
    let mut compute = ComputeBackend::new();
    let float_arr = Float64Array::from(vec![1.0, 2.0, 3.0].as_slice());

    compute.insert_number_column("id".to_string(), &float_arr);
    let slice = compute.get_slice("id".to_string(), 0, 3);

    assert!(slice.is_some());

    let slice = slice.expect("Slice was not present");

    assert_eq!(slice, vec![1.0, 2.0, 3.0]);
}
