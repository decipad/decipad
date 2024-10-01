use std::collections::HashMap;

use crate::{
    log,
    types::types::{DeciResult, DeciType},
    ComputeBackend, ComputeErrors,
};
use compute_backend_derive::suppress_derive_case_warnings;
use serde::{Deserialize, Serialize};
use tsify_next::Tsify;
use wasm_bindgen::prelude::*;

mod code;
pub use code::*;
pub use csv::*;
mod csv;
mod mysql;
pub use mysql::*;

#[suppress_derive_case_warnings]
#[derive(Copy, Clone, Debug, Serialize, Deserialize, Tsify)]
#[tsify(into_wasm_abi, from_wasm_abi)]
#[serde(tag = "type")]
#[serde(rename_all = "camelCase")]
pub enum Importer {
    Csv(Csv),
    Code(Code),
    MySql(MySql),
}

#[derive(Clone, Debug)]
pub struct ImportColumn {
    pub name: String,
    pub values: Vec<DeciResult>,
}
pub type ImportResult = Result<Vec<ImportColumn>, ComputeErrors>;

impl Import for Importer {
    type From = [u8];
    fn import(&self, from: &Self::From, options: &ImportOptions) -> ImportResult {
        match self {
            Importer::Csv(inner) => inner.import(from, options),
            Importer::Code(inner) => inner.import(from, options),
            Importer::MySql(inner) => inner.import(from, options),
        }
    }
}

pub trait Import {
    type From: ?Sized;
    fn import(&self, from: &Self::From, options: &ImportOptions) -> ImportResult;
}

#[suppress_derive_case_warnings]
#[derive(Clone, Serialize, Deserialize, Tsify)]
#[tsify(into_wasm_abi, from_wasm_abi)]
pub struct ImportOptions {
    #[tsify(type = "Record<string, DeciType | undefined> | undefined")]
    pub column_types: Option<HashMap<String, DeciType>>,
}

#[wasm_bindgen]
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
pub enum Kind {
    Number,
    String,
    Boolean,
    Date,
    Error,
}

fn type_to_kind(res: &DeciResult) -> Kind {
    match res {
        DeciResult::Boolean(_) => Kind::Boolean,
        DeciResult::String(_) => Kind::String,
        DeciResult::Fraction(_, _) => Kind::Number,
        DeciResult::ArbitraryFraction(_, _) => Kind::Number,
        DeciResult::Column(item) => type_to_kind(&item[0]),
        DeciResult::Date(_, _) => Kind::Date,
        DeciResult::Table(_) => todo!(),
        DeciResult::Tree(_) => todo!(),
        DeciResult::Range(_) => todo!(),
        DeciResult::Row(_) => todo!(),
        DeciResult::TypeError => Kind::Error,
        DeciResult::Pending => todo!(),
    }
}

#[wasm_bindgen(getter_with_clone)]
pub struct ColumnRef {
    pub id: String,
    pub name: String,
    pub column_type: Kind,
}

#[wasm_bindgen]
impl ComputeBackend {
    pub fn import_external_data_from_u8_arr(
        &mut self,
        data: &[u8],
        importer: Importer,
        options: ImportOptions,
    ) -> Vec<ColumnRef> {
        let result = importer.import(data, &options).unwrap_or_else(|err| {
            log!("error importing {importer:?} - {err:?}");
            unreachable!("FIXME: error handling");
        });

        let column_refs = result.into_iter().map(|col| {
            let id = self
                .sequence
                .next()
                .expect("next random number must exist")
                .to_string();
            let column_type = col.values.get(0).map(type_to_kind).unwrap_or(Kind::String);
            self.values
                .insert(id.clone(), DeciResult::Column(col.values));
            ColumnRef {
                id,
                name: col.name,
                column_type,
            }
        });
        return column_refs.collect();

        //let csv: String = String::from_utf8(data.to_vec()).expect("valid utf8");
        //let (col_names, csv_cols) = internal_parse_csv(&csv, &options).unwrap();
        //let mut column_refs = Vec::with_capacity(col_names.len());
        //for (col, name) in csv_cols.into_iter().zip(col_names.into_iter()) {
        //    let current_key = self
        //        .sequence
        //        .next()
        //        .expect("next random number must exist")
        //        .to_string();
        //    column_refs.push(ColumnRef {
        //        id: current_key.clone(),
        //        name,
        //        column_type: type_to_kind(&col),
        //    });
        //    self.values.insert(current_key, col);
        //}
        //return column_refs;
    }

    pub fn release_external_data(&mut self, id: String) {
        self.values.remove(&id);
    }
}
