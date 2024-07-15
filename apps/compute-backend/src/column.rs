use crate::types::{DeciValue, NCol};

pub struct SortedColumn {
    column: DeciValue,
    sorted_column: Option<DeciValue>,
}

impl SortedColumn {
    fn sort_and_save(&mut self) {
        let mut cloned_column = self.column.clone();

        match &mut cloned_column {
            DeciValue::BooleanColumn(col) => col.sort(),
            DeciValue::NumberColumn(col) => match col {
                NCol::FracCol(ncol) => ncol.sort(),
                NCol::FloatCol(ncol) => ncol.sort(),
            },
            DeciValue::StringColumn(col) => col.sort(),
        };

        self.sorted_column = Some(cloned_column);
    }

    pub fn get_sorted(mut self) -> DeciValue {
        if let Some(existing_sorted_column) = self.sorted_column {
            existing_sorted_column
        } else {
            self.sort_and_save();
            self.sorted_column
                .expect("Should not be None after `sort_and_save` call.")
        }
    }

    pub fn new(column: DeciValue) -> SortedColumn {
        SortedColumn {
            column,
            sorted_column: None,
        }
    }
}
