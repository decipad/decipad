#[derive(PartialEq, Debug)]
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
pub enum DeciValue {
    NumberColumn(Vec<f64>),
    Boolean(bool),
}
