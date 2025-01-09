use std::{borrow::Cow, cmp::Ordering, convert::TryFrom as _};

use chrono::{FixedOffset, NaiveDate, NaiveDateTime};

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

fn combine<'a>(a: &'a [&'a str], b: &'a [&'a str]) -> impl Iterator<Item = String> + 'a {
    a.iter().flat_map(move |a| {
        b.iter()
            .flat_map(move |b| [format!("{a}-{b}"), format!("{b}-{a}")])
    })
}

use lazy_static::lazy_static;
lazy_static! {
    static ref BAKED_MINUTE_FMTS: Vec<Cow<'static, str>> = {
        combine(&DateSpecificity::DAY_FMTS, &DateSpecificity::MINUTE_FMTS)
            .map(|s| s.into())
            .collect()
    };
    static ref BAKED_SECOND_FMTS: Vec<Cow<'static, str>> = {
        combine(&DateSpecificity::DAY_FMTS, &DateSpecificity::SECOND_FMTS)
            .map(|s| s.into())
            .collect()
    };
    static ref BAKED_MILLI_FMTS: Vec<Cow<'static, str>> = {
        combine(&DateSpecificity::DAY_FMTS, &DateSpecificity::MILLI_FMTS)
            .map(|s| s.into())
            .collect()
    };
}

#[derive(Copy, Clone)]
pub enum DateMemo<'a> {
    Simple(usize),
    Complex(&'a Cow<'a, str>),
}
impl<'a> DateMemo<'a> {
    pub fn simple<S: AsRef<str> + 'static>(self, fmts: &'static [S]) -> Option<&'static str> {
        match self {
            DateMemo::Simple(idx) => fmts.get(idx).map(|f| f.as_ref()),
            DateMemo::Complex(_) => None,
        }
    }
    pub fn complex(self) -> Option<&'a Cow<'a, str>> {
        match self {
            DateMemo::Simple(_) => None,
            DateMemo::Complex(str) => Some(str),
        }
    }
}
impl<'a> From<usize> for DateMemo<'a> {
    fn from(val: usize) -> Self {
        DateMemo::Simple(val)
    }
}
impl<'a> From<&'a Cow<'a, str>> for DateMemo<'a> {
    fn from(val: &'a Cow<'a, str>) -> Self {
        DateMemo::Complex(val)
    }
}
fn parse_tz(a: &str) -> Option<i32> {
    let (sign, rest) = a.split_at_checked(1)?;
    let negative = match sign {
        "+" => false,
        "-" => true,
        "Z" if rest.is_empty() => return Some(0),
        _ => return None,
    };
    let parts = rest.split(":");
    let mut sum = 0;
    for (i, part) in parts.enumerate() {
        if i > 2 {
            return None;
        }
        let mult = 60_u32.pow(2 - i as u32);
        let amt: u32 = part.parse().ok()?;
        sum += amt * mult;
    }
    Some(match negative {
        true => -(sum as i32),
        false => sum as _,
    })
}

impl DateSpecificity {
    // this is awful, we need notebook/csv level localization so we don't need to make assumptions
    // in ambiguous situations (01/04/1999 vs 04/01/1999)
    //
    // fmt strings also need to be in descending order of length,
    // since it will eagerly try and match fmts in order, ignoring any remainder
    const DAY_FMTS: [&'static str; 12] = [
        "%Y-%m-%d", "%Y-%m-%e", "%Y-%B-%d", "%Y-%B-%e", // y/m/d
        "%d-%m-%Y", "%e-%m-%Y", "%d-%B-%Y", "%e-%B-%Y", // d/m/y
        "%m-%d-%Y", "%m-%e-%Y", "%B-%d-%Y", "%B-%e-%Y", // m/d/y
    ];
    const MINUTE_FMTS: [&'static str; 8] = [
        "%H:%M", "%k:%m", "%H%M", "%k%m", // 24 hr
        "%I:%M-%P", "%l:%m-%P", "%I%M-%P", "%l%m-%P", // 12 hr
    ];
    const SECOND_FMTS: [&'static str; 8] = [
        "%I:%M:%S-%P",
        "%l:%m:%S-%P",
        "%I%M%S-%P",
        "%l%m%S-%P", // 12 hr
        "%H:%M:%S",
        "%k:%m:%S",
        "%H%M%S",
        "%k%m%S", // 24 hr
    ];
    const MILLI_FMTS: [&'static str; 8] = [
        "%I:%M:%S%.f-%P",
        "%l:%m:%S%.f-%P",
        "%I%M%S%.f-%P",
        "%l%m%S%.f-%P", // 12 hr
        "%H:%M:%S%.f",
        "%k:%m:%S%.f",
        "%H%M%S%.f",
        "%k%m%S%.f", // 24 hr
    ];
    pub fn parse_str<S: AsRef<str>>(
        &self,
        str: S,
        memo: &mut Option<DateMemo<'_>>,
    ) -> Result<NaiveDateTime, DateParseError> {
        let str = str.as_ref().trim();
        match self {
            DateSpecificity::Month => self.parse_month(str),
            DateSpecificity::Day => {
                let str = normalize(str).collect::<Vec<_>>().join("-");
                dbg!(&str);
                if let Some(fmt) = memo.and_then(|fmt| fmt.simple(Self::DAY_FMTS.as_slice())) {
                    if let Ok(date) = NaiveDate::parse_from_str(&str, fmt) {
                        return Ok(date.into());
                    }
                }
                Self::DAY_FMTS
                    .iter()
                    .enumerate()
                    .find_map(|(i, fmt)| {
                        NaiveDate::parse_from_str(&str, fmt).ok().map(|d| {
                            memo.replace(DateMemo::Simple(i));
                            d.into()
                        })
                    })
                    .ok_or(DateParseError::InvalidInput(*self, None))
            }
            DateSpecificity::Hour => {
                let time = str
                    .split("T")
                    .map(normalize)
                    .map(|it| it.collect::<Vec<_>>())
                    .collect::<Vec<_>>();
                match time.len() {
                    2 => {}
                    ..2 => {
                        return Err(DateParseError::InvalidInput(
                            *self,
                            Some("could not find hour! (must be preceeded by 'T')"),
                        ));
                    }
                    _ => {
                        return Err(DateParseError::InvalidInput(
                            *self,
                            Some("ambiguous time! (too many 'T's)"),
                        ));
                    }
                }

                dbg!(&time);
                let mut date_attempts = Vec::with_capacity(4);

                for (i, time) in time.iter().enumerate() {
                    let time = match i {
                        1 => &time[1..],
                        _ => time,
                    };
                    if time.len() >= 3 {
                        date_attempts.push(time[..3].join("-"));
                        date_attempts.push(time[time.len() - 3..].join("-"));
                    }
                }
                dbg!(&date_attempts);

                let is_pm = time[1].iter().any(|s| s.to_lowercase() == "pm");

                let hour = time[1]
                    .first()
                    .map(|hour| {
                        hour.parse::<u32>()
                            .map(|hour| match is_pm {
                                true => hour + 12,
                                false => hour,
                            })
                            .map_err(|_| {
                                DateParseError::InvalidInput(
                                    *self,
                                    Some("invalid hour following 'T'"),
                                )
                            })
                    })
                    .ok_or(DateParseError::InvalidInput(
                        *self,
                        Some("could not find hour"),
                    ))?;

                dbg!(&hour);

                let fmts =
                    memo.and_then(|memo| memo.simple(Self::DAY_FMTS.as_slice()).map(|f| [f]));
                let fmts = match &fmts {
                    Some(f) => f.as_slice(),
                    None => Self::DAY_FMTS.as_slice(),
                };

                let ((ts, remaining), new_memo) = fmts
                    .iter()
                    .enumerate()
                    .find_map(|(i, fmt)| {
                        dbg!(&fmt);
                        for src in date_attempts.iter().take(1) {
                            dbg!(src);
                            if let Ok(res) = NaiveDate::parse_and_remainder(src, fmt) {
                                return Some((res, Some(DateMemo::Simple(i))));
                            }
                        }
                        None
                    })
                    .ok_or(DateParseError::InvalidInput(*self, None))?;

                if let Some(new_memo) = new_memo {
                    if memo.is_none() {
                        memo.replace(new_memo);
                    }
                }

                let mut ts = ts
                    .and_hms_opt(hour?, 0, 0)
                    .ok_or(DateParseError::InvalidInput(*self, Some("invalid hour!")))?;

                if let Some(tz) = parse_tz(remaining).and_then(FixedOffset::east_opt) {
                    ts = ts
                        .checked_sub_offset(tz)
                        .ok_or(DateParseError::InvalidInput(
                            *self,
                            Some("invalid timezone offset!"),
                        ))?;
                }

                Ok(ts)
            }
            DateSpecificity::Minute => {
                let str = normalize(str).collect::<Vec<_>>().join("-");
                dbg!(&str);

                let (mut ts, remaining) =
                    match memo.and_then(|memo| memo.simple(BAKED_MINUTE_FMTS.as_slice())) {
                        Some(memo) => NaiveDateTime::parse_and_remainder(&str, memo)
                            .map_err(|_e| DateParseError::InvalidInput(*self, None)),
                        None => BAKED_MINUTE_FMTS
                            .iter()
                            .enumerate()
                            .find_map(|(i, fmt)| {
                                NaiveDateTime::parse_and_remainder(&str, fmt)
                                    .ok()
                                    .inspect(|_| {
                                        dbg!(fmt);
                                        memo.replace(DateMemo::Simple(i));
                                    })
                            })
                            .ok_or(DateParseError::InvalidInput(*self, None)),
                    }?;

                dbg!(&remaining);
                if let Some(tz) = parse_tz(remaining).and_then(FixedOffset::east_opt) {
                    ts = ts
                        .checked_sub_offset(tz)
                        .ok_or(DateParseError::InvalidInput(
                            *self,
                            Some("invalid timezone offset!"),
                        ))?;
                } else if !remaining.is_empty() {
                    return Err(DateParseError::InvalidInput(*self, Some("input too long!")));
                }

                Ok(ts)
            }
            DateSpecificity::Second => {
                let str = normalize(str).collect::<Vec<_>>().join("-");
                dbg!(&str);

                if let Some(memo) = memo.and_then(|memo| memo.simple(BAKED_SECOND_FMTS.as_slice()))
                {
                    return NaiveDateTime::parse_from_str(&str, memo)
                        .map_err(|_e| DateParseError::InvalidInput(*self, None));
                }

                let (mut ts, remaining) = BAKED_SECOND_FMTS
                    .iter()
                    .enumerate()
                    .find_map(|(i, fmt)| {
                        NaiveDateTime::parse_and_remainder(&str, fmt)
                            .ok()
                            .inspect(|_| {
                                memo.replace(DateMemo::Simple(i));
                            })
                    })
                    .ok_or(DateParseError::InvalidInput(*self, None))?;

                if let Some(tz) = parse_tz(remaining).and_then(FixedOffset::east_opt) {
                    ts = ts
                        .checked_sub_offset(tz)
                        .ok_or(DateParseError::InvalidInput(
                            *self,
                            Some("invalid timezone offset!"),
                        ))?;
                }

                Ok(ts)
            }
            DateSpecificity::Millisecond => {
                let str = normalize(str).collect::<Vec<_>>().join("-");
                dbg!(&str);

                if let Some(memo) = memo.and_then(|memo| memo.simple(BAKED_MILLI_FMTS.as_slice())) {
                    return NaiveDateTime::parse_from_str(&str, memo)
                        .map_err(|_e| DateParseError::InvalidInput(*self, None));
                }

                BAKED_MILLI_FMTS
                    .iter()
                    .enumerate()
                    .find_map(|(i, fmt)| {
                        NaiveDateTime::parse_from_str(&str, fmt).ok().inspect(|_| {
                            memo.replace(DateMemo::Simple(i));
                        })
                    })
                    .ok_or(DateParseError::InvalidInput(*self, None))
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
            let dates = [NaiveDate::from_ymd_opt(2001, 7, 1).unwrap()];
            let fmts = ["%m-%Y", "%B %Y", "%B/%Y", "%b-%Y", "%Y    %m"];
            for date in dates {
                for fmt in fmts {
                    let str = date.format(fmt).to_string();
                    dbg!(&str);
                    assert_eq!(
                        DateSpecificity::Month.parse_str(&str, &mut None)?,
                        date.into()
                    );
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
            let dates = [NaiveDate::from_ymd_opt(2001, 7, 21).unwrap()];
            let fmts = [
                "%m-%d-%Y",
                "%B %d %Y",
                "%d %B/%Y",
                "%b-%d/%Y",
                "  %Y  %m    %d",
            ];
            for date in dates {
                for fmt in fmts {
                    let str = date.format(fmt).to_string();
                    dbg!(&str);
                    assert_eq!(
                        DateSpecificity::Day.parse_str(&str, &mut None)?,
                        date.into()
                    );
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
    fn test_hour_specific_parsing() {
        let act = || {
            let dates = [NaiveDate::from_ymd_opt(2001, 7, 21)
                .unwrap()
                .and_hms_opt(15, 00, 00)
                .unwrap()];
            let fmts = [
                "%m-%d-%YT%H",
                "%B %d %Y T %I %P",
                "%d %B/%YT%H ",
                "%b-%d/%YT%k ",
                "     %Y %m   %dT%I %p  ",
            ];
            for date in dates {
                for fmt in fmts {
                    let str = date.format(fmt).to_string();
                    dbg!(&str);
                    assert_eq!(DateSpecificity::Hour.parse_str(&str, &mut None)?, date);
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
            let dates = [NaiveDate::from_ymd_opt(2001, 7, 21)
                .unwrap()
                .and_hms_opt(15, 30, 00)
                .unwrap()];
            let fmts = [
                "%m-%d-%Y %H:%M",
                "%B %d %Y %I:%M %P",
                "%H%M %d %B/%Y",
                "%k:%M %b-%d/%Y",
                "%I%M %p %Y    %m    %d",
            ];
            for date in dates {
                for fmt in fmts {
                    let str = date.format(fmt).to_string();
                    dbg!(&str);
                    assert_eq!(DateSpecificity::Minute.parse_str(&str, &mut None)?, date);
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
    fn test_minute_specific_parsing_with_timezone() {
        let act = || {
            let dates = [(
                NaiveDate::from_ymd_opt(2001, 7, 21)
                    .unwrap()
                    .and_hms_opt(15, 30, 00)
                    .unwrap(),
                FixedOffset::east_opt((60 * 60) + (60 * 5)).unwrap(), // 1 hr 5 mins
            )];
            // AM/PM currently don't work
            let fmts = [
                "%m-%d-%Y %H:%M{TZ}",
                // time before date w/ timezone also doesn't work currently
                //"%H%M{TZ} %d %B/%Y",
                //"%k:%M{TZ} %b-%d/%Y",
            ];
            for (date, tz) in dates {
                for fmt in fmts {
                    let str = date
                        .format(&fmt.replace("{TZ}", &tz.to_string()))
                        .to_string();
                    dbg!(&str);
                    assert_eq!(
                        DateSpecificity::Minute.parse_str(&str, &mut None)?,
                        date.checked_sub_offset(tz).expect("valid tz testcase")
                    );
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
            let dates = [NaiveDate::from_ymd_opt(2001, 7, 21)
                .unwrap()
                .and_hms_milli_opt(15, 30, 59, 0)
                .unwrap()];
            let fmts = [
                "%m-%d-%Y %H:%M:%S",
                "%B %d %Y %I:%M:%S %P",
                "%H%M%S  %B %d/%Y",
                "%k:%M:%S %b-%d/%Y",
                "%I%M%S %p %Y    %m    %d",
            ];
            for date in dates {
                for fmt in fmts {
                    let str = date.format(fmt).to_string();
                    dbg!(&str);
                    assert_eq!(DateSpecificity::Second.parse_str(&str, &mut None)?, date);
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
            let dates = [NaiveDate::from_ymd_opt(2001, 7, 21)
                .unwrap()
                .and_hms_milli_opt(15, 30, 59, 500)
                .unwrap()];
            let fmts = [
                "%m-%d-%Y %H:%M:%S%.f",
                "%B %d %Y %I:%M:%S%.f %P",
                "%H%M%S%.f %d %B/%Y",
                "%k:%M:%S%.f %b-%d/%Y",
                "%I%M%S%.f %p %Y    %m    %d",
            ];
            for date in dates {
                for fmt in fmts {
                    let str = date.format(fmt).to_string();
                    dbg!(&str);
                    assert_eq!(
                        DateSpecificity::Millisecond.parse_str(&str, &mut None)?,
                        date
                    );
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
    fn test_second_specific_timezones() {
        let tests = [(
            "2019-10-25 15:49:51+00:00",
            NaiveDate::from_ymd_opt(2019, 10, 25)
                .and_then(|d| d.and_hms_opt(15, 49, 51))
                .unwrap(),
        )];
        for (test, expect) in tests {
            assert_eq!(
                DateSpecificity::Second.parse_str(test, &mut None).unwrap(),
                expect
            );
        }
    }

    #[test]
    fn test_minute_specific_parsing_with_timezone_edgecases() {
        let tests = [
            ("2019-10-25 15:49:51+01:00", None),
            (
                "2019-10-25 15:49+01:00",
                NaiveDate::from_ymd_opt(2019, 10, 25).and_then(|d| d.and_hms_opt(14, 49, 0)),
            ),
        ];

        for (test, expect) in tests {
            assert_eq!(
                DateSpecificity::Minute.parse_str(test, &mut None).ok(),
                expect
            );
        }
    }
}
