use crate::types::types::{DeciFloat, DeciFrac, DeciValue, NCol};

pub enum FilteredColumnErrors {
    IncompatibleColumns,
}

pub struct FilteredColumn {
    column: DeciValue,
    mask: Vec<bool>,
    filtered_column: Option<DeciValue>,
}

impl FilteredColumn {
    pub fn get_filtered(self) -> DeciValue {
        match self.column {
            DeciValue::NumberColumn(col) => match col {
                NCol::FracCol(ncol) => {
                    let mut frac_col: Vec<DeciFrac> = Vec::new();
                    for i in 0..self.mask.len() {
                        if self.mask[i] {
                            frac_col.push(ncol[i])
                        }
                    }
                    DeciValue::NumberColumn(NCol::FracCol(frac_col))
                }
                NCol::FloatCol(ncol) => {
                    let mut float_col: Vec<DeciFloat> = Vec::new();
                    for i in 0..self.mask.len() {
                        if self.mask[i] {
                            float_col.push(ncol[i])
                        }
                    }
                    DeciValue::NumberColumn(NCol::FloatCol(float_col))
                }
            },
            DeciValue::BooleanColumn(col) => {
                let mut boolean_col: Vec<bool> = Vec::new();
                for i in 0..self.mask.len() {
                    if self.mask[i] {
                        boolean_col.push(col[i])
                    }
                }
                DeciValue::BooleanColumn(boolean_col)
            }
            DeciValue::StringColumn(col) => {
                let mut string_col: Vec<String> = Vec::new();
                for i in 0..self.mask.len() {
                    if self.mask[i] {
                        string_col.push(col[i].clone())
                    }
                }
                DeciValue::StringColumn(string_col)
            }
        }
    }

    pub fn new(column: DeciValue, mask: Vec<bool>) -> Result<FilteredColumn, FilteredColumnErrors> {
        if column.len() != mask.len() {
            Err(FilteredColumnErrors::IncompatibleColumns)
        } else {
            Ok(FilteredColumn {
                column,
                mask,
                filtered_column: None,
            })
        }
    }
}
