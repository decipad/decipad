use crate::{internal_parse_csv, log, types::types::DeciResult, ComputeBackend};
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
pub enum Kind {
    Number,
    String,
    Boolean,
}

fn type_to_kind(res: &DeciResult) -> Kind {
    match res {
        DeciResult::Boolean(_) => Kind::Boolean,
        DeciResult::String(_) => Kind::String,
        DeciResult::Fraction(_, _) => Kind::Number,
        DeciResult::ArbitraryFraction(_, _) => Kind::Number,
        DeciResult::Float(_) => Kind::Number,
        DeciResult::Column(item) => type_to_kind(&item[0]),
        _ => unreachable!(),
    }
}

#[wasm_bindgen(getter_with_clone)]
#[derive(Clone)]
pub struct ColumnRef {
    pub id: String,
    pub name: String,
    pub column_type: Kind,
}

#[wasm_bindgen(getter_with_clone)]
pub struct TableRef {
    pub row_count: usize,
    pub columns: Vec<ColumnRef>,
}

#[wasm_bindgen]
impl ComputeBackend {
    pub fn import_external_data_from_u8_arr(
        &mut self,
        data: &[u8],
        is_first_header_row: bool,
    ) -> TableRef {
        log!("importing external data! {}", data.len());
        let csv: String = String::from_utf8(data.to_vec()).expect("valid utf8");
        let (col_names, csv_cols) = internal_parse_csv(&csv, is_first_header_row).unwrap();

        let mut column_refs = Vec::with_capacity(col_names.len());
        let mut row_count = 0;

        for (col, name) in csv_cols.into_iter().zip(col_names.into_iter()) {
            row_count = col.len();
            let current_key = self
                .sequence
                .next()
                .expect("next random number must exist")
                .to_string();
            column_refs.push(ColumnRef {
                id: current_key.clone(),
                name,
                column_type: type_to_kind(&col),
            });
            self.values.insert(current_key, col);
        }
        return TableRef {
            columns: column_refs,
            row_count,
        };
    }
}
