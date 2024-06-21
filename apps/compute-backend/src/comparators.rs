use crate::types::{DeciCommon, DeciFloat, DeciFrac, DeciValue, NCol};

use std::cmp::{PartialEq, PartialOrd};

impl PartialEq for DeciFloat {
  fn eq(&self, other: &DeciFloat) -> bool {
    self.val == other.val && self.inf == other.inf && self.und == other.und
  }
}

impl PartialEq for DeciFrac {
  fn eq(&self, other: &DeciFrac) -> bool {
    self.n as f64 * other.d as f64 / self.d as f64 == other.n as f64 && self.inf == other.inf && self.und == other.und
  }
}

impl PartialEq<DeciFrac> for DeciFloat {
  fn eq(&self, other: &DeciFrac) -> bool {
    *self == other.to_float()
  }
}

impl PartialEq<DeciFloat> for DeciFrac {
  fn eq(&self, other: &DeciFloat) -> bool {
    self.to_float() == *other
  }
}

impl PartialEq for NCol {
  fn eq(&self, other: &NCol) -> bool {
    match (self, other) {
      (NCol::FloatCol(a), NCol::FloatCol(b)) => {
        a.iter().zip(b.iter()).map(|(a, b)| *a == *b).all(|x| x)
      },
      (NCol::FracCol(a), NCol::FracCol(b)) => {
        a.iter().zip(b.iter()).map(|(a, b)| *a == *b).all(|x| x)
      },
      (NCol::FloatCol(a), NCol::FracCol(b)) => {
        a.iter().zip(b.iter()).map(|(a, b)| *a == *b).all(|x| x)
      },
      (NCol::FracCol(a), NCol::FloatCol(b)) => {
        a.iter().zip(b.iter()).map(|(a, b)| *a == *b).all(|x| x)
      }
    }
  }
}

impl PartialEq for DeciValue {
  fn eq(&self, other: &DeciValue) -> bool {
    match (self, other) {
        (DeciValue::NumberColumn(a), DeciValue::NumberColumn(b)) => a == b,
        (DeciValue::NumberColumn(a), DeciValue::BooleanColumn(b)) => *a == NCol::from_float(b.iter().map(|x| if *x {1.0} else {0.0}).collect()),
        (DeciValue::NumberColumn(a), DeciValue::StringColumn(b)) => todo!(),
        (DeciValue::BooleanColumn(a), DeciValue::NumberColumn(b)) => *b == NCol::from_float(a.iter().map(|x| if *x {1.0} else {0.0}).collect()),
        (DeciValue::BooleanColumn(a), DeciValue::BooleanColumn(b)) => a.iter().zip(b.iter()).map(|(a, b)| *a == *b).all(|x| x),
        (DeciValue::BooleanColumn(a), DeciValue::StringColumn(b)) => todo!(),
        (DeciValue::StringColumn(a), DeciValue::NumberColumn(b)) => todo!(),
        (DeciValue::StringColumn(a), DeciValue::BooleanColumn(b)) => todo!(),
        (DeciValue::StringColumn(a), DeciValue::StringColumn(b)) => todo!(),
    }
  }
}
