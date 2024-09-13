use std::convert::TryFrom as _;

use chrono::{format::Parsed, Month, NaiveDate, NaiveDateTime};

mod month;

use crate::types::types::DateSpecificity;
use thiserror::Error;
#[derive(Error, Debug)]
pub enum DateParseError<'a> {
    #[error("invalid date string for the specificity {0:?} - {1:?}")]
    InvalidInput(DateSpecificity, Option<&'a str>),

    #[error("could not parse month - {0}")]
    InvalidMonth(#[from] chrono::ParseMonthError),
    #[error("date out of range - {0}")]
    OutOfRange(#[from] chrono::OutOfRange),

    #[error(transparent)]
    Chrono(#[from] chrono::ParseError),
}

fn normalize(str: &str) -> impl Iterator<Item = &str> {
    str.split(['-', '/', ' ', 'T'])
        .map(|s| s.trim())
        .filter(|s| !s.is_empty())
}

impl DateSpecificity {
    // this is awful, we need notebook/csv level localization so we don't need to make assumptions
    // in ambiguous situations (01/04/1999 vs 04/01/1999)
    const DAY_FMTS: [&str; 16] = [
        "%Y-%m-%d", "%Y-%m-%e", "%Y-%B-%d", "%Y-%B-%e", // y/m/d
        "%d-%m-%Y", "%e-%m-%Y", "%d-%B-%Y", "%e-%B-%Y", // d/m/y
        "%m-%d-%Y", "%m-%e-%Y", "%B-%d-%Y", "%B-%e-%Y", // m/d/y
        "%Y-%m-%d", "%Y-%m-%e", "%Y-%B-%d", "%Y-%B-%e", // y/m/d
    ];
    const MINUTE_FMTS: [&str; 8] = [
        "%H:%M", "%k:%m", "%H%M", "%k%m", // 24 hr
        "%I:%M-%P", "%l:%m-%P", "%I%M-%P", "%l%m-%P", // 12 hr
    ];
    const SECOND_FMTS: [&str; 8] = [
        "%H:%M:%S",
        "%k:%m:%S",
        "%H%M%S",
        "%k%m%S", // 24 hr
        "%I:%M:%S-%P",
        "%l:%m:%S-%P",
        "%I%M%S-%P",
        "%l%m%S-%P", // 12 hr
    ];
    const MILLI_FMTS: [&str; 8] = [
        "%H:%M:%S%.f",
        "%k:%m:%S%.f",
        "%H%M%S%.f",
        "%k%m%S%.f", // 24 hr
        "%I:%M:%S%.f-%P",
        "%l:%m:%S%.f-%P",
        "%I%M%S%.f-%P",
        "%l%m%S%.f-%P", // 12 hr
    ];
    pub fn parse_str<S: AsRef<str>>(&self, str: S) -> Result<NaiveDateTime, DateParseError> {
        let str = str.as_ref().trim();
        match self {
            DateSpecificity::Month => self.parse_month(str),
            DateSpecificity::Day => {
                let str = normalize(str).collect::<Vec<_>>().join("-");
                dbg!(&str);
                Self::DAY_FMTS
                    .iter()
                    .find_map(|fmt| {
                        dbg!(fmt);
                        NaiveDate::parse_from_str(&str, fmt).ok()
                    })
                    .map(|d| d.into())
                    .ok_or_else(|| DateParseError::InvalidInput(*self, None))
            }
            DateSpecificity::Hour => Err(DateParseError::InvalidInput(*self, Some("unsupported"))),
            DateSpecificity::Minute => {
                let str = normalize(str).collect::<Vec<_>>().join("-");
                dbg!(&str);

                // FIXME: this needs urgent lazy_static'ing
                Self::DAY_FMTS
                    .iter()
                    .flat_map(|fmt| {
                        Self::MINUTE_FMTS.iter().flat_map(move |minute| {
                            [format!("{fmt}-{minute}"), format!("{minute}-{fmt}")]
                        })
                    })
                    .find_map(|fmt| NaiveDateTime::parse_from_str(&str, &fmt).ok())
                    .ok_or_else(|| DateParseError::InvalidInput(*self, None))
            }
            DateSpecificity::Second => {
                let str = normalize(str).collect::<Vec<_>>().join("-");
                dbg!(&str);

                // FIXME: this needs urgent lazy_static'ing
                Self::DAY_FMTS
                    .iter()
                    .flat_map(|fmt| {
                        Self::SECOND_FMTS.iter().flat_map(move |minute| {
                            [format!("{fmt}-{minute}"), format!("{minute}-{fmt}")]
                        })
                    })
                    .find_map(|fmt| NaiveDateTime::parse_from_str(&str, &fmt).ok())
                    .ok_or_else(|| DateParseError::InvalidInput(*self, None))
            }
            DateSpecificity::Millisecond => {
                let str = normalize(str).collect::<Vec<_>>().join("-");
                dbg!(&str);

                // FIXME: this needs urgent lazy_static'ing
                Self::DAY_FMTS
                    .iter()
                    .flat_map(|fmt| {
                        Self::MILLI_FMTS.iter().flat_map(move |minute| {
                            [format!("{fmt}-{minute}"), format!("{minute}-{fmt}")]
                        })
                    })
                    .find_map(|fmt| NaiveDateTime::parse_from_str(&str, &fmt).ok())
                    .ok_or_else(|| DateParseError::InvalidInput(*self, None))
            }
            _ => Err(DateParseError::InvalidInput(*self, Some("unsupported"))),
        }
    }
}

#[cfg(test)]
mod tests {
    use chrono::NaiveDate;

    use super::*;
    #[test]
    fn test_month_specific_parsing() {
        let act = || {
            let dates = [NaiveDate::from_ymd_opt(2001, 07, 01).unwrap()];
            let fmts = ["%m-%Y", "%B %Y", "%B/%Y", "%b-%Y", "%Y    %m"];
            for date in dates {
                for fmt in fmts {
                    let str = date.format(fmt).to_string();
                    dbg!(&str);
                    assert_eq!(DateSpecificity::Month.parse_str(&str)?, date.into());
                }
            }
            Ok::<_, DateParseError>(())
        };
        let res = act();
        if let Err(ref act) = res {
            eprintln!("{act}");
        }
        res.unwrap();
    }
    #[test]
    fn test_day_specific_parsing() {
        let act = || {
            let dates = [NaiveDate::from_ymd_opt(2001, 07, 01).unwrap()];
            let fmts = [
                "%d-%m-%Y",
                "%B %d %Y",
                "%d %B/%Y",
                "%b-%d/%Y",
                "%Y    %m    %d",
            ];
            for date in dates {
                for fmt in fmts {
                    let str = date.format(fmt).to_string();
                    dbg!(&str);
                    assert_eq!(DateSpecificity::Day.parse_str(&str)?, date.into());
                }
            }
            Ok::<_, DateParseError>(())
        };
        let res = act();
        if let Err(ref act) = res {
            eprintln!("\n{act}\n");
        }
        res.unwrap();
    }
    #[test]
    fn test_minute_specific_parsing() {
        let act = || {
            let dates = [NaiveDate::from_ymd_opt(2001, 07, 01)
                .unwrap()
                .and_hms_opt(15, 30, 00)
                .unwrap()];
            let fmts = [
                "%d-%m-%Y %H:%M",
                "%B %d %Y %I:%M %P",
                "%H%M %d %B/%Y",
                "%k:%M %b-%d/%Y",
                "%I%M %p %Y    %m    %d",
            ];
            for date in dates {
                for fmt in fmts {
                    let str = date.format(fmt).to_string();
                    dbg!(&str);
                    assert_eq!(DateSpecificity::Minute.parse_str(&str)?, date.into());
                }
            }
            Ok::<_, DateParseError>(())
        };
        let res = act();
        if let Err(ref act) = res {
            eprintln!("\n{act}\n");
        }
        res.unwrap();
    }
    #[test]
    fn test_second_specific_parsing() {
        let act = || {
            let dates = [NaiveDate::from_ymd_opt(2001, 07, 01)
                .unwrap()
                .and_hms_opt(15, 30, 59)
                .unwrap()];
            let fmts = [
                "%d-%m-%Y %H:%M:%S",
                "%B %d %Y %I:%M:%S %P",
                "%H%M%S %d %B/%Y",
                "%k:%M:%S %b-%d/%Y",
                "%I%M%S %p %Y    %m    %d",
            ];
            for date in dates {
                for fmt in fmts {
                    let str = date.format(fmt).to_string();
                    dbg!(&str);
                    assert_eq!(DateSpecificity::Second.parse_str(&str)?, date.into());
                }
            }
            Ok::<_, DateParseError>(())
        };
        let res = act();
        if let Err(ref act) = res {
            eprintln!("\n{act}\n");
        }
        res.unwrap();
    }
    #[test]
    fn test_millisecond_specific_parsing() {
        let act = || {
            let dates = [NaiveDate::from_ymd_opt(2001, 07, 01)
                .unwrap()
                .and_hms_milli_opt(15, 30, 59, 500)
                .unwrap()];
            let fmts = [
                "%d-%m-%Y %H:%M:%S%.f",
                "%B %d %Y %I:%M:%S%.f %P",
                "%H%M%S%.f %d %B/%Y",
                "%k:%M:%S%.f %b-%d/%Y",
                "%I%M%S%.f %p %Y    %m    %d",
            ];
            for date in dates {
                for fmt in fmts {
                    let str = date.format(fmt).to_string();
                    dbg!(&str);
                    assert_eq!(DateSpecificity::Millisecond.parse_str(&str)?, date.into());
                }
            }
            Ok::<_, DateParseError>(())
        };
        let res = act();
        if let Err(ref act) = res {
            eprintln!("\n{act}\n");
        }
        res.unwrap();
    }
}
