use serde::{Deserialize, Serialize};
use tsify_next::Tsify;

use super::{Import, ImportOptions, ImportResult};

#[derive(Copy, Clone, Debug, Serialize, Deserialize, Tsify)]
#[tsify(into_wasm_abi, from_wasm_abi)]
#[serde(rename_all = "camelCase")]
pub struct MySql;

impl Import for MySql {
    type From = [u8];

    fn import(&self, from: &Self::From, options: &ImportOptions) -> ImportResult {
        todo!()
    }
}
