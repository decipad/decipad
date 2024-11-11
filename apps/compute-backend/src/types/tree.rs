use std::collections::BTreeMap;

use anyhow::bail;
use compute_backend_derive::suppress_derive_case_warnings;
use js_sys::wasm_bindgen;

use crate::{
    deci_result::{deserialize_result, serialize_result},
    log,
};

use super::types::{DeciResult, Table, Tree, TreeColumn};
use serde::{Deserialize, Serialize};
use tsify_next::Tsify;

#[suppress_derive_case_warnings]
#[derive(PartialEq, Eq, Debug, Clone, Copy, Hash, Serialize, Deserialize, Tsify)]
#[tsify(into_wasm_abi, from_wasm_abi)]
#[serde(rename_all = "camelCase")]
pub enum Aggregations {
    #[serde(rename = "string:count")]
    Count,
    #[serde(rename = "count-unique")]
    CountUnique,

    #[serde(rename = "number:sum")]
    Sum,
    #[serde(rename = "number:max")]
    Max,
    #[serde(rename = "number:min")]
    Min,
    #[serde(rename = "number:span")]
    Span,
    #[serde(rename = "number:average")]
    Average,

    #[serde(other)]
    Unknown,
}

impl Aggregations {
    pub fn aggregate<'a, I>(&self, values: I) -> DeciResult
    where
        I: IntoIterator<
            Item = &'a FlatNode<'a>,
            IntoIter: Iterator<Item = I::Item> + ExactSizeIterator + Clone,
        >,
    {
        let values = values.into_iter();
        //let value_len = values.len();
        match self {
            Aggregations::Sum => values
                .filter_map(|child| child.value.map(|v| v * child.size))
                .sum(),
            // TODO: nicer Into impl here
            Aggregations::Count => (values.map(|v| v.size).sum::<usize>() as f64).into(),
            Aggregations::CountUnique => (values.len() as f64).into(),
            Aggregations::Max => values
                .filter_map(|v| v.value)
                .max()
                .cloned()
                .unwrap_or(DeciResult::TypeError),
            Aggregations::Min => values
                .filter_map(|v| v.value)
                .min()
                .cloned()
                .unwrap_or(DeciResult::TypeError),
            Aggregations::Average => values
                .clone()
                .filter_map(|child| child.value.map(|v| v * child.size))
                .sum::<DeciResult>()
                .as_f64()
                .map(|sum| (sum / (values.map(|v| v.size).sum::<usize>() as f64)).into())
                .unwrap_or(DeciResult::TypeError),
            Aggregations::Span => {
                let max = values
                    .clone()
                    .filter_map(|v| v.value)
                    .cloned()
                    .max()
                    .unwrap_or(DeciResult::TypeError);
                let min = values
                    .filter_map(|v| v.value)
                    .min()
                    .cloned()
                    .unwrap_or(DeciResult::TypeError);
                max - min
            }
            Aggregations::Unknown => DeciResult::TypeError,
        }
    }
}

#[derive(Default, Debug)]
struct Node<'a> {
    value: Option<&'a DeciResult>,
    size: usize,
    children: BTreeMap<String, Node<'a>>,
}

#[derive(Default, Clone, Debug)]
struct LayerTree<'a> {
    layers: Vec<Vec<FlatNode<'a>>>,
}

#[derive(Default, Clone, Debug)]
pub struct FlatNode<'a> {
    value: Option<&'a DeciResult>,
    size: usize,
    aggregations: Vec<Option<DeciResult>>,
    children: Option<(usize, usize)>,
}

impl<'a> LayerTree<'a> {
    pub fn layer(&self, height: usize) -> Option<&[FlatNode<'a>]> {
        self.layers.get(height).map(|l| l.as_slice())
    }
    pub fn layer_mut(&mut self, height: usize) -> Option<&mut Vec<FlatNode<'a>>> {
        self.layers.get_mut(height)
    }

    #[allow(unused)]
    pub fn node(&self, height: usize, idx: usize) -> Option<&FlatNode<'a>> {
        self.layer(height).and_then(|l| l.get(idx))
    }
    pub fn node_mut(&mut self, height: usize, idx: usize) -> Option<&mut FlatNode<'a>> {
        self.layer_mut(height).and_then(|l| l.get_mut(idx))
    }

    pub fn layers(&self) -> impl ExactSizeIterator<Item = &[FlatNode]> {
        self.layers.iter().map(|l| l.as_slice())
    }
    #[allow(unused)]
    pub fn layers_mut(&mut self) -> impl ExactSizeIterator<Item = &mut [FlatNode<'a>]> {
        self.layers.iter_mut().map(|l| l.as_mut_slice())
    }

    fn to_recursive_inner(layers: &[Vec<FlatNode>], node_pos: (usize, usize)) -> Tree {
        let node = &layers[node_pos.0][node_pos.1];
        Tree {
            root_aggregation: None,
            root: node.value.cloned().unwrap_or_default().into(),
            original_cardinality: node.size as _,
            children: node
                .children
                .map(|children| {
                    (children.0..=children.1)
                        .map(|i| Self::to_recursive_inner(layers, (node_pos.0 + 1, i)))
                        .collect()
                })
                .unwrap_or_default(),
            columns: node
                .aggregations
                .iter()
                .map(|agg| TreeColumn {
                    name: "fixme".into(),
                    aggregation: agg.clone(),
                })
                .collect(),
        }
    }
    pub fn as_recursive(&self, root_aggregation: Vec<TreeColumn>) -> Tree {
        let layers = &self.layers;

        let children = (0..layers[0].len())
            .map(|i| Self::to_recursive_inner(layers, (0, i)))
            .collect();

        Tree {
            root_aggregation: None,
            root: DeciResult::Pending.into(),
            original_cardinality: 1,
            children,
            columns: root_aggregation,
        }
    }

    fn recurse(&mut self, node: Node<'a>, height: usize) -> usize {
        let children = node
            .children
            .into_values()
            .map(|c| self.recurse(c, height + 1))
            .collect::<Vec<_>>();

        let mut last = None;
        for i in &children {
            if let Some(last) = last {
                if i - last != 1 {
                    panic!("non contiguous node children");
                }
            }
            last = Some(i);
        }

        if height > 0 {
            let children = match children.is_empty() {
                true => None,
                false => Some((children[0], children[children.len() - 1])),
            };

            let layer = match self.layer_mut(height - 1) {
                Some(layer) => layer,
                None => {
                    for _ in self.layers.len()..height {
                        self.layers.push(Vec::new());
                    }
                    self.layer_mut(height - 1)
                        .expect("should have pushed new layer")
                }
            };
            layer.push(FlatNode {
                value: node.value,
                size: node.size,
                aggregations: Vec::new(),
                children,
            });
            return layer.len() - 1;
        }
        0
    }

    pub fn from_recursive(root: Node<'a>) -> Self {
        let mut tree = Self { layers: vec![] };
        tree.recurse(root, 0);
        tree
    }
}

type AggList = Vec<Option<Aggregations>>;
impl Tree {
    pub fn new(table: Table, aggregations: AggList) -> anyhow::Result<Self> {
        if table.columns.is_empty() {
            bail!("table has no columns");
        }
        let height = table.columns[0].len();

        let mut root = Node::default();

        for y in 0..height {
            let mut cur = &mut root;
            for x in 0..table.columns.len() {
                let value = table.columns.get(x).and_then(|c| c.get(y));

                let cell = value
                    .map(|v| {
                        v.clone()
                            .try_coerce(crate::types::types::DeciType::String)
                            .unwrap()
                            .get_string()
                    })
                    .unwrap_or_else(|| "FIXME".into());
                cur = cur.children.entry(cell).or_default();
                cur.value = value;
                cur.size += 1;
            }
        }

        log!("------------");
        log!("root:\n{root:#?}");
        //let tree = Self::recurse(&agg, &root, 0);
        let mut tree = LayerTree::from_recursive(root);
        log!("flattened:\n{tree:#?}");

        for height in 0..tree.layers.len() {
            //let agg = agg.get(height).copied().flatten();
            let Some(layer_size) = tree.layer(height).map(|l| l.len()) else {
                continue;
            };

            let mut aggregated = Vec::with_capacity(aggregations.len());
            for i in 0..layer_size {
                let node = tree.node(height, i).unwrap();
                let Some(mut last_range) = node.children else {
                    continue;
                };
                log!("====== node {i}@{height}: \n- {node:#?}");
                for i in height + 1..aggregations.len() {
                    let agg = aggregations.get(i).copied().flatten();
                    log!("== aggregation {i} - {agg:?}");
                    let Some(layer) = tree.layer(i) else {
                        continue;
                    };

                    let range = last_range;

                    last_range.0 = layer
                        .get(last_range.0)
                        .and_then(|n| n.children)
                        .map(|c| c.0)
                        .unwrap_or(last_range.0);
                    last_range.1 = layer
                        .get(last_range.1)
                        .and_then(|n| n.children)
                        .map(|c| c.1)
                        .unwrap_or(last_range.1);
                    log!(" layer: {:#?}", tree.layer(i));
                    aggregated.push(agg.map(|agg| {
                        let agg = agg.aggregate(&layer[range.0..=range.1]);
                        log!("({}..{}): {agg:?}\n", range.0, range.1,);
                        agg
                    }));

                    log!(
                        "new range: ({}..{}) -> ({}..{})",
                        range.0,
                        range.1,
                        last_range.0,
                        last_range.1
                    )
                }
                let node = tree.node_mut(height, i).unwrap();
                node.aggregations.append(&mut aggregated);
            }
        }

        let root_aggregation = tree
            .layers()
            .zip(aggregations.iter())
            .map(|(layer, agg)| agg.map(|agg| agg.aggregate(layer)))
            .enumerate()
            .map(|(i, agg)| TreeColumn {
                name: table.column_names[i].clone(),
                aggregation: agg,
            })
            .collect();
        log!("layers: {}", tree.layers().len());
        log!("aggs: {}", aggregations.len());
        log!("root_agg:\n{root_aggregation:#?}");
        let final_tree = tree.as_recursive(root_aggregation);
        log!("tree:\n{final_tree:#?}");
        Ok(final_tree)
    }
}

/** Single child optimisation for aggregations
* 0  1  2  3
*          sum
* ----------
* a        |
* -> b     |
*    -> c  |
*       -> d
*       -> e
*       -> f
*
* the aggregation of col 3 from a's POV is the same as
* the aggregation of col 3 from b's POV is the same as
* etc. etc.
*
*/

#[suppress_derive_case_warnings]
#[derive(PartialEq, Eq, Debug, Clone, Hash, Serialize, Deserialize, Tsify)]
#[tsify(into_wasm_abi, from_wasm_abi)]
#[serde(rename_all = "camelCase")]
pub struct TreeInput {
    pub aggregations: AggList,
}

use wasm_bindgen::prelude::*;
#[wasm_bindgen]
pub fn build_tree(table: js_sys::Object, input: TreeInput) -> Result<js_sys::Object, JsError> {
    let DeciResult::Table(table) = deserialize_result(table).unwrap() else {
        return Err(JsError::new("input to tree is not a table!"));
    };
    Ok(serialize_result(DeciResult::Tree(
        Tree::new(table, input.aggregations).unwrap(),
    )))
}
