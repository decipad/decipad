pub mod date;
pub mod datetime;
pub mod timezone;

#[derive(Debug)]
pub struct ParsedColumn {
    pub name: String,
    pub value: Vec<String>,
}
