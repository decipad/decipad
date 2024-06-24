#[derive(Debug)]
pub struct ParsedColumn {
    pub name: String,
    pub value: Vec<String>,
}

//
// Let's assume that the first row is a header.
//
pub fn parse_csv_internal(csv_string: &str) -> Vec<ParsedColumn> {
    let mut reader = csv::Reader::from_reader(csv_string.as_bytes());

    let headers = reader.headers().expect("Cannot find header row");
    let mut data: Vec<ParsedColumn> = vec![];

    for header in headers {
        data.push(ParsedColumn {
            name: header.to_string(),
            value: vec![],
        });
    }

    for record in reader.records() {
        let record = record.unwrap();

        for (index, item) in record.iter().enumerate() {
            data[index].value.push(item.trim().to_owned());
        }
    }

    data
}

#[test]
fn test_simple_csv() {
    let csv = "year,make,model,description
        1948,Porsche,356,Luxury sports car
        1967,Ford,Mustang fastback 1967,American car";

    let columns = parse_csv_internal(&csv);

    assert_eq!(columns[0].name, "year");
    assert_eq!(columns[1].name, "make");

    assert_eq!(columns[0].value, vec!["1948", "1967"]);
    assert_eq!(columns[1].value, vec!["Porsche", "Ford"]);
}
