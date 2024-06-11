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
        ComputeBackend {
            buffer: Vec::new(),
        }
    }

  pub fn insert(&mut self, numbers: &Float64Array) {
    self.buffer.extend(numbers.to_vec())
  }

  pub fn get_slice(self, start: usize, end: usize) -> Vec<f64> {
    assert!(start < end && end < self.buffer.len());

    self.buffer[start..end].to_vec()
  }
}
