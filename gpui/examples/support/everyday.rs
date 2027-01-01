//! Every view of the everyday parts.
use super::demo::Demo;

pub fn demos() -> Vec<Demo> {
    let mut all = vec![];
    all.extend(super::basics::demos());
    all.extend(super::controls::demos());
    all.extend(super::records::demos());
    all.extend(super::flows::demos());
    all.extend(super::data::demos());
    all.extend(super::texts::demos());
    all.extend(super::boards::demos());
    all
}
