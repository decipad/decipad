use crate::types::DeciType;

#[inline]
pub fn infer_single(value: &str) -> DeciType {
    match value {
        "True" | "true" | "False" | "false" => DeciType::Boolean,
        s if s.parse::<f64>().is_ok() => DeciType::Number,
        _ => DeciType::String,
    }
}

pub fn infer_column(column: &Vec<&str>) -> Result<DeciType, String> {
    if column.len() == 0 {
        return Err("Need length".to_string());
    }

    let mut rows_iter = column.iter();

    let inferred_type = infer_single(&rows_iter.next().expect("Checked length above").to_string());

    for i in rows_iter {
        let value_type = infer_single(i);
        if value_type != inferred_type {
            return Ok(DeciType::String);
        }
    }

    return Ok(inferred_type);
}

pub fn infer_columns(columns: Vec<Vec<&str>>) -> Result<Vec<DeciType>, String> {
    let mut column_types: Vec<DeciType> = Vec::new();

    for col in columns {
        let col_type = infer_column(&col)?;

        column_types.push(col_type);
    }

    return Ok(column_types);
}

#[test]
fn boolean_infer() {
    let boolean_vec = vec!["True", "True"];
    assert_eq!(infer_column(&boolean_vec).unwrap(), DeciType::Boolean);

    let boolean_vec = vec!["True", "False", "false", "true"];
    assert_eq!(infer_column(&boolean_vec).unwrap(), DeciType::Boolean);

    let boolean_vec = vec!["false"];
    assert_eq!(infer_column(&boolean_vec).unwrap(), DeciType::Boolean);

    let boolean_vec = vec!["true", "True", "False"];
    assert_eq!(infer_column(&boolean_vec).unwrap(), DeciType::Boolean);
}

#[test]
fn number_infer() {
    let number_vec = vec!["123", "32"];
    assert_eq!(infer_column(&number_vec).unwrap(), DeciType::Number);

    let number_vec = vec!["2312", "321312321", "9019202"];
    assert_eq!(infer_column(&number_vec).unwrap(), DeciType::Number);

    let number_vec = vec!["-0.12", "322", "22.1"];
    assert_eq!(infer_column(&number_vec).unwrap(), DeciType::Number);

    let number_vec = vec!["-.12", ".3", "22.1"];
    assert_eq!(infer_column(&number_vec).unwrap(), DeciType::Number);
}

#[test]
fn columns_infer() {
    let boolean_vec = vec!["True", "False", "false", "true"];
    assert_eq!(infer_column(&boolean_vec).unwrap(), DeciType::Boolean);

    let number_vec = vec!["-.12", ".3", "22.1", "0239813971"];
    assert_eq!(infer_column(&number_vec).unwrap(), DeciType::Number);

    let string_vec = vec!["hello", "world", "true", "321321"];
    assert_eq!(infer_column(&string_vec).unwrap(), DeciType::String);

    let column_types = infer_columns(vec![boolean_vec, number_vec, string_vec]).unwrap();
    assert_eq!(column_types[0], DeciType::Boolean);
    assert_eq!(column_types[1], DeciType::Number);
    assert_eq!(column_types[2], DeciType::String);
}
