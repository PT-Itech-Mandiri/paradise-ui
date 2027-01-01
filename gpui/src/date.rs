//! A day of the calendar, without a clock and without a time zone.
use std::time::{SystemTime, UNIX_EPOCH};

/// A day: year, month from 1 and day from 1.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub struct Date {
    pub year: i32,
    pub month: u8,
    pub day: u8,
}
pub const MONTHS: [&str; 12] = [
    "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December",
];
/// Monday first, as the calendars show them.
pub const WEEKDAYS: [&str; 7] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

impl Date {
    /// A day that does not exist goes to the last one of its month.
    pub fn new(year: i32, month: u8, day: u8) -> Self {
        let month = month.clamp(1, 12);
        Self { year, month, day: day.clamp(1, days_in(year, month)) }
    }
    /// The day it is now where the clocks say UTC. Give the calendars your own when your users are elsewhere.
    pub fn today() -> Self {
        let seconds = SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |d| d.as_secs());
        Self::from_number((seconds / 86_400) as i64)
    }
    /// Days since 1 January 1970.
    pub fn number(self) -> i64 {
        let (y, m, d) = (i64::from(self.year), i64::from(self.month), i64::from(self.day));
        let y = if m <= 2 { y - 1 } else { y };
        let era = y.div_euclid(400);
        let year = y - era * 400;
        let day_of_year = (153 * (if m > 2 { m - 3 } else { m + 9 }) + 2) / 5 + d - 1;
        era * 146_097 + year * 365 + year / 4 - year / 100 + day_of_year - 719_468
    }
    pub fn from_number(number: i64) -> Self {
        let z = number + 719_468;
        let era = z.div_euclid(146_097);
        let day = z - era * 146_097;
        let year = (day - day / 1460 + day / 36_524 - day / 146_096) / 365;
        let day_of_year = day - (365 * year + year / 4 - year / 100);
        let m = (5 * day_of_year + 2) / 153;
        let d = (day_of_year - (153 * m + 2) / 5 + 1) as u8;
        let m = if m < 10 { m + 3 } else { m - 9 } as u8;
        Self { year: (year + era * 400 + i64::from(m <= 2)) as i32, month: m, day: d }
    }
    pub fn add_days(self, days: i64) -> Self {
        Self::from_number(self.number() + days)
    }
    /// The same day of another month, or its last one when it is shorter.
    pub fn add_months(self, months: i32) -> Self {
        let all = self.year * 12 + i32::from(self.month) - 1 + months;
        Self::new(all.div_euclid(12), all.rem_euclid(12) as u8 + 1, self.day)
    }
    /// Monday is 0.
    pub fn weekday(self) -> usize {
        (self.number() + 3).rem_euclid(7) as usize
    }
    /// "28 Dec 2026".
    pub fn short(self) -> String {
        format!("{} {} {}", self.day, &MONTHS[usize::from(self.month) - 1][..3], self.year)
    }
    /// "Monday, 28 December 2026".
    pub fn long(self) -> String {
        format!("{}, {} {} {}", WEEKDAYS[self.weekday()], self.day, MONTHS[usize::from(self.month) - 1], self.year)
    }
    pub fn month_name(self) -> &'static str {
        MONTHS[usize::from(self.month) - 1]
    }
}
/// How many days a month has.
pub fn days_in(year: i32, month: u8) -> u8 {
    match month {
        4 | 6 | 9 | 11 => 30,
        2 if year % 4 == 0 && (year % 100 != 0 || year % 400 == 0) => 29,
        2 => 28,
        _ => 31,
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn days_and_months() {
        assert_eq!(Date::new(1970, 1, 1).number(), 0);
        assert_eq!(Date::new(1970, 1, 1).weekday(), 3);
        assert_eq!(Date::new(2026, 12, 28).long(), "Monday, 28 December 2026");
        assert_eq!(Date::new(2027, 2, 30), Date::new(2027, 2, 28));
        assert_eq!(Date::new(2028, 1, 31).add_months(1), Date::new(2028, 2, 29));
        assert_eq!(Date::new(2027, 1, 1).add_days(-1), Date::new(2026, 12, 31));
        for n in [-800_000, -1, 0, 1, 20_000, 800_000] {
            assert_eq!(Date::from_number(n).number(), n);
        }
    }
}
