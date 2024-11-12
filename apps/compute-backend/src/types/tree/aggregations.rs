use crate::DeciResult;
use compute_backend_derive::suppress_derive_case_warnings;
use serde::{Deserialize, Serialize};
use tsify_next::Tsify;

use super::FlatNode;

#[suppress_derive_case_warnings]
#[derive(PartialEq, Eq, Debug, Clone, Copy, Hash, Serialize, Deserialize, Tsify)]
#[tsify(into_wasm_abi, from_wasm_abi)]
#[serde(rename_all = "camelCase")]
pub enum Aggregations {
    #[serde(rename = "string:count")]
    #[serde(alias = "number:count-entries")]
    Count,
    #[serde(rename = "string:count-unique")]
    #[serde(alias = "number:count-unique")]
    CountUnique,

    #[serde(rename = "number:sum")]
    Sum,
    #[serde(rename = "number:max")]
    Max,
    #[serde(rename = "number:min")]
    Min,
    #[serde(rename = "number:average")]
    Average,
    #[serde(rename = "number:median")]
    Median,
    #[serde(rename = "number:stddev")]
    StdDev,
    #[serde(rename = "number:span")]
    Span,
    #[serde(rename = "number:percent-of-total")]
    PercentOfTotal,

    #[serde(rename = "boolean:count-true")]
    CountTrue,
    #[serde(rename = "boolean:count-false")]
    CountFalse,
    #[serde(rename = "boolean:percent-true")]
    PercentTrue,
    #[serde(rename = "boolean:percent-false")]
    PercentFalse,

    #[serde(other)]
    Unknown,
}

impl Aggregations {
    pub fn aggregate<'a, I>(&self, nodes: I) -> DeciResult
    where
        I: IntoIterator<
            Item = &'a FlatNode<'a>,
            IntoIter: Iterator<Item = I::Item> + ExactSizeIterator + Clone,
        >,
    {
        let n = nodes.into_iter();

        let values = |nodes: I::IntoIter| nodes.filter_map(|n| n.value);
        let count = |nodes: I::IntoIter| nodes.map(|v| v.size).sum::<usize>();

        //let value_len = values.len();
        match self {
            Aggregations::Unknown => DeciResult::TypeError,

            // string/number aggregations
            // TODO: nicer Into impl here
            Aggregations::Count => (count(n) as f64).into(),
            Aggregations::CountUnique => (n.len() as f64).into(),

            // number aggregations
            Aggregations::Sum => n.filter_map(|child| Some(child.value? * child.size)).sum(),
            Aggregations::Max => values(n).max().cloned().unwrap_or(DeciResult::TypeError),
            Aggregations::Min => values(n).min().cloned().unwrap_or(DeciResult::TypeError),
            Aggregations::Average => n
                .clone()
                .filter_map(|child| Some(child.value? * child.size))
                .sum::<DeciResult>()
                .as_f64()
                .map(|sum| (sum / (n.map(|v| v.size).sum::<usize>() as f64)).into())
                .unwrap_or(DeciResult::TypeError),
            Aggregations::Median => {
                let count = count(n.clone());
                let is_even = count % 2 == 0;
                let mid = count / 2;
                let (median_a, median_b) = match is_even {
                    true => (mid - 1, mid),
                    false => (mid, mid),
                };

                let mut effective_idx = 0;
                let mut sum = None;

                for node in n {
                    effective_idx += node.size;
                    match sum {
                        None => {
                            if effective_idx > median_a && sum.is_none() {
                                sum.replace(
                                    node.value
                                        .cloned()
                                        .unwrap_or_else(|| DeciResult::new_frac(0, 1)),
                                );
                            }
                        }
                        Some(ref mut sum) => {
                            if effective_idx > median_b {
                                if let Some(value) = node.value {
                                    *sum += value.clone();
                                }
                            }
                        }
                    }
                }

                todo!()
            }
            Aggregations::StdDev => todo!(),
            Aggregations::Span => {
                let max = values(n.clone())
                    .max()
                    .cloned()
                    .unwrap_or(DeciResult::TypeError);
                let min = values(n).min().cloned().unwrap_or(DeciResult::TypeError);
                max - min
            }
            Aggregations::PercentOfTotal => todo!(),

            // boolean aggregations
            Aggregations::CountTrue => todo!(),
            Aggregations::CountFalse => todo!(),
            Aggregations::PercentTrue => todo!(),
            Aggregations::PercentFalse => todo!(),
        }
    }
}
