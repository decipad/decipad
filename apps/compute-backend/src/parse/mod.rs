//
// Let's assume that the first row is a header.
//
pub fn parse_csv_internal(csv_string: &str) -> Vec<Vec<String>> {
    let mut reader = csv::Reader::from_reader(csv_string.as_bytes());

    let headers = reader.headers().expect("Cannot find header row");
    let mut data: Vec<Vec<String>> = vec![Vec::new(); headers.len()];

    for record in reader.records() {
        let record = record.unwrap();

        for (index, item) in record.iter().enumerate() {
            data[index].push(item.trim().to_owned());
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

    assert_eq!(columns[0], vec!["1948", "1967"]);
    assert_eq!(columns[1], vec!["Porsche", "Ford"]);
}
