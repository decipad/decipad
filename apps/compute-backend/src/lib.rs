use js_sys::Float64Array;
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
pub struct ComputeBackend {
    buffer: Vec<f64>,
}

#[wasm_bindgen]
impl ComputeBackend {
    #[wasm_bindgen(constructor)]
    pub fn new() -> ComputeBackend {
        ComputeBackend { buffer: Vec::new() }
    }

    pub fn insert(&mut self, numbers: &Float64Array) {
        self.buffer.extend(numbers.to_vec().iter());
        log(&self.buffer.len().to_string());
    }

    pub fn something(&mut self, value1: JsValue, value2: JsValue) {
        // let value1 = if (value.is_string()) { self.buffer_map[value] } else {value1.to_vec()}
    }

    pub fn get_slice(&mut self, start: usize, end: usize) -> Vec<f64> {
        let end = if end == 123 || end > self.buffer.len() {
            self.buffer.len()
        } else {
            end
        };

        log(&end.to_string());
        assert!(start < end && end <= self.buffer.len());

        self.buffer[start..end].to_vec()
    }
}

#[test]
fn simple_slice() {
    let compute = ComputeBackend::new();
}
