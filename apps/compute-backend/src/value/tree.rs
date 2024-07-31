use crate::types::types::DeciResult;

use super::sorted_column::SortedColumn;

struct TreeNode {
    value: DeciResult,

    children: Vec<TreeNode>,
}

pub struct Tree {
    top_level_nodes: Vec<TreeNode>,
}

impl Tree {
    fn construct_tree(&mut self, result: &DeciResult) {
        let column = &result.as_column()[0];
        let sorted_column = SortedColumn::new(column.clone());

        let top_level_nodes: Vec<TreeNode> = sorted_column
            .get_sorted()
            .as_column()
            .iter()
            .map(|value| match value {
                DeciResult::Column(_) => panic!("Cannot be column"),
                _ => TreeNode {
                    value: value.clone(),
                    children: vec![],
                },
            })
            .collect();

        self.top_level_nodes = top_level_nodes;
    }

    pub fn new(columns: DeciResult) -> Tree {
        if let DeciResult::Column(columns_result) = &columns {
            for column in columns_result {
                match column {
                    DeciResult::Column(inner_column) => {
                        for item in inner_column {
                            match item {
                                DeciResult::Column(_) => panic!("Cannot go further bruh"),
                                _ => {}
                            }
                        }
                    }
                    _ => panic!("Column of columns only allowed"),
                }
            }

            let mut tree = Tree {
                top_level_nodes: vec![],
            };

            tree.construct_tree(&columns);

            tree
        } else {
            panic!("Needs to be column of results");
        }
    }
}

#[test]
fn tree_single_column() {
    let column = DeciResult::from_float(vec![2.0, 1.0]);
    let column_of_columns = DeciResult::Column(vec![column.clone()]);

    let tree = Tree::new(column_of_columns);

    assert!(tree.top_level_nodes.len() == 2);

    assert!(column.as_column()[0].eq(&tree.top_level_nodes[1].value));
    assert!(column.as_column()[1].eq(&tree.top_level_nodes[0].value));
}

// #[test]
// fn tree_multiple_columns() {
//     let column1 = DeciResult::from_float(vec![1.0, 2.0]);
//     let column2 = DeciResult::from_float(vec![3.0, 4.0]);
//
//     let column_of_columns = DeciResult::Column(vec![column1, column2]);
//
//     let tree = Tree::new(column_of_columns);
//     assert!(tree.top_level_nodes.len() == 2);
// }
