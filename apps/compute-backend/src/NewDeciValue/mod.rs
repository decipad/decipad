use num::Rational64;
use js_sys::Object;
use js_sys::{ BigInt, Boolean, JsString };
use wasm_bindgen::JsCast;
use crate::wasm_bindgen;

// pub enum  PrimitiveValue {
//   Number(Rational64),
//   Boolean(bool),
//   String(String),
// }

// pub enum CollectionValue {
//   List(Vec<Value>),
// }

// pub enum Value {
//   Primitive(PrimitiveValue),
//   Collection(CollectionValue),
// }

pub enum JsValue {
  Number(js_sys::BigInt),
  Boolean(js_sys::Boolean),
  String(js_sys::JsString),
}

pub fn ingestJsValue(js_value: wasm_bindgen::JsValue) -> JsValue {
  if BigInt::instanceof(&js_value) {
    let bigint = BigInt::from(js_value);
    return JsValue::Number(bigint);
  } else if Boolean::instanceof(&js_value) {
    let boolean = Boolean::from(js_value);
    return JsValue::Boolean(boolean);
  } else if JsString::instanceof(&js_value) {
    let string = JsString::from(js_value);
    return JsValue::String(string);
  } else {
    panic!("Unknown type");
  }
}

#[wasm_bindgen]
pub fn do_something(js_value: wasm_bindgen::JsValue) {
  let value = ingestJsValue(js_value);
  match value {
    JsValue::Number(bigint) => {
      // Do something with bigint
      return ();
    },
    JsValue::Boolean(boolean) => {
      // Do something with boolean
      return ();
    },
    JsValue::String(string) => {
      // Do something with string
      return ();
    },
  }

}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn it_works() {
        let result = 2 + 2;
        assert_eq!(result, 4);
    }
}