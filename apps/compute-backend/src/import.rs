use crate::{internal_parse_csv, log, ComputeBackend};
use wasm_bindgen::prelude::*;

#[wasm_bindgen(getter_with_clone)]
pub struct ColumnRef {
    pub id: String,
    pub name: String,
}

#[wasm_bindgen]
impl ComputeBackend {
    pub fn import_external_data_from_u8_arr(
        &mut self,
        data: &[u8],
        is_first_header_row: bool,
    ) -> Vec<ColumnRef> {
        log!("importing external data! {}", data.len());
        let csv: String = String::from_utf8(data.to_vec()).expect("valid utf8");
        let (col_names, csv_cols) = internal_parse_csv(&csv, is_first_header_row).unwrap();
        let mut column_refs = Vec::with_capacity(col_names.len());
        for (col, name) in csv_cols.into_iter().zip(col_names.into_iter()) {
            let current_key = self
                .sequence
                .next()
                .expect("next random number must exist")
                .to_string();
            column_refs.push(ColumnRef {
                id: current_key.clone(),
                name,
            });
            self.values.insert(current_key, col);
        }
        return column_refs;
    }
}
