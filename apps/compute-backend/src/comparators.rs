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
