#[derive(PartialEq, Debug, Clone)]
pub enum DeciType {
    Number,
    String,
    Boolean,
    Column,
    Table,
}

#[derive(PartialEq)]
pub enum DeciNumber {
    Rational((i64, i64)),
    Float(f64),
}

#[derive(PartialEq, Debug)]
pub enum DeciColumns {
    NumberColumn(Vec<f64>),
    BooleanColumn(Vec<bool>),
    StringColumn(Vec<String>),
}

#[derive(PartialEq, Debug)]
pub enum DeciValue {
    DeciColumns,
    NumberColumn(Vec<f64>),
    Boolean(bool),
}
