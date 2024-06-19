use std::time::SystemTime;

pub fn parse_csv(csv_string: &str) {
    let mut reader = csv::ReaderBuilder::new()
        .has_headers(false)
        .from_path(in_file_path)
        .unwrap();

    //
    // Let's assume that the first row is a header.
    //

    let start_time = SystemTime::now();

    let mut record_iter = reader.records();

    let header_row = record_iter.next().expect("no header row").unwrap();
    let mut data: Vec<Vec<String>> = vec![Vec::new(); header_row.len()];

    // for (index, header) in header_row.iter().enumerate() {
    //     data[index].push(value)
    // }

    for record in record_iter {
        let record = record.unwrap();

        for (index, item) in record.iter().enumerate() {
            data[index].push(item.to_owned());
        }
    }

    let end_time = SystemTime::now().duration_since(start_time).unwrap();

    println!("Time taken: {:?}", end_time);
}

fn main() {
    read_and_write("./src/customers-1000000.csv");
}
