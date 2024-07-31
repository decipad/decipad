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

        let mut top_level_nodes: Vec<TreeNode> = sorted_column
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

        if result.as_column().len() == 1 {
            self.top_level_nodes = top_level_nodes;
            return;
        }

        let next_column = &result.as_column()[1];
        for index in 0..top_level_nodes.len() {
            top_level_nodes[index].children.push(TreeNode {
                value: next_column.as_column()[index].clone(),
                children: vec![],
            });
        }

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

    // Tests for sortedness
    assert!(column.as_column()[0].eq(&tree.top_level_nodes[1].value));
    assert!(column.as_column()[1].eq(&tree.top_level_nodes[0].value));
}

#[test]
fn tree_multiple_columns() {
    let column1 = DeciResult::from_float(vec![1.0, 2.0]);
    let column2 = DeciResult::from_float(vec![3.0, 4.0]);

    let column_of_columns = DeciResult::Column(vec![column1.clone(), column2.clone()]);

    let tree = Tree::new(column_of_columns);
    assert!(tree.top_level_nodes.len() == 2);

    assert!(column1.as_column()[0].eq(&tree.top_level_nodes[0].value));
    assert!(column1.as_column()[1].eq(&tree.top_level_nodes[1].value));

    let child1 = &tree.top_level_nodes[0].children;
    let child2 = &tree.top_level_nodes[1].children;

    assert!(child1.len() == 1);
    assert!(child2.len() == 1);

    assert!(child1[0].value == DeciResult::new_float(3.0));
    assert!(child2[0].value == DeciResult::new_float(4.0));
}

#[test]
fn tree_repeat_values() {
    let column1 = DeciResult::from_float(vec![1.0, 1.0, 2.0]);
    let column2 = DeciResult::from_float(vec![3.0, 4.0, 5.0]);

    let column_of_columns = DeciResult::Column(vec![column1.clone(), column2.clone()]);

    let tree = Tree::new(column_of_columns);
    assert!(tree.top_level_nodes.len() == 2);
}
