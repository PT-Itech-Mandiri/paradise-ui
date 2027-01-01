use crate::Theme;
use gpui::prelude::*;
use gpui::{App, Div, FontWeight, Hsla, ImageSource, ObjectFit, Pixels, Role, SharedString, Window, div, img, px};

/// The first letters of the first two words that have one.
pub fn initials(name: &str) -> String {
    let two: String = name
        .split_whitespace()
        .filter_map(|word| word.chars().find(|c| c.is_alphanumeric()))
        .take(2)
        .flat_map(char::to_uppercase)
        .collect();
    if two.is_empty() { "?".into() } else { two }
}
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum AvatarSize {
    Small,
    #[default]
    Usual,
    Large,
    Huge,
}
impl AvatarSize {
    fn measures(self) -> (Pixels, Pixels) {
        match self {
            Self::Small => (px(28.), px(11.)),
            Self::Usual => (px(36.), px(12.)),
            Self::Large => (px(48.), px(16.)),
            Self::Huge => (px(72.), px(20.)),
        }
    }
}
/// A face, or the first letters of the name in a colour that stays with that name.
#[derive(IntoElement)]
pub struct Avatar {
    name: SharedString,
    picture: Option<ImageSource>,
    size: AvatarSize,
    online: Option<bool>,
    ringed: bool,
}
impl Avatar {
    pub fn new(name: impl Into<SharedString>) -> Self {
        Self { name: name.into(), picture: None, size: AvatarSize::default(), online: None, ringed: false }
    }
    pub fn picture(mut self, picture: impl Into<ImageSource>) -> Self {
        self.picture = Some(picture.into());
        self
    }
    pub fn size(mut self, size: AvatarSize) -> Self {
        self.size = size;
        self
    }
    /// A green dot when they are here, a yellow one when they are away.
    pub fn status(mut self, online: bool) -> Self {
        self.online = Some(online);
        self
    }
}
/// The ring in the colour of the card that keeps faces over each other apart.
fn apart(t: &Theme, one: Div, size: Pixels) -> Div {
    div()
        .flex_none()
        .rounded_full()
        .size(size + px(4.))
        .m(px(-2.))
        .p(px(2.))
        .bg(t.colours.card)
        .child(one)
}
fn tone(name: &str, t: &Theme) -> (Hsla, Hsla) {
    let c = &t.colours;
    let tones = [(c.info_soft, c.info), (c.success_soft, c.success), (c.warning_soft, c.warning), (c.destructive_soft, c.destructive)];
    tones[name.chars().map(|c| c as usize).sum::<usize>() % tones.len()]
}
impl RenderOnce for Avatar {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (size, letters) = self.size.measures();
        let (ground, ink) = tone(&self.name, &t);
        let label: SharedString = match self.online {
            Some(true) => format!("{}, online", self.name).into(),
            Some(false) => format!("{}, away", self.name).into(),
            None => self.name.clone(),
        };
        let face = match self.picture {
            Some(picture) => img(picture).size_full().rounded_full().object_fit(ObjectFit::Cover).into_any_element(),
            None => div()
                .size_full()
                .flex()
                .items_center()
                .justify_center()
                .rounded_full()
                .border_1()
                .border_color(t.shape.fill_line)
                .bg(ground)
                .text_color(ink)
                .text_size(letters)
                .line_height(letters * 1.2)
                .font_weight(FontWeight::BOLD)
                .child(initials(&self.name))
                .into_any_element(),
        };
        let dot = size * 0.28;
        let one = div().relative().flex_none().size(size).child(face).children(self.online.map(|on| {
            let colour = if on { t.colours.success } else { t.colours.warning };
            div()
                .absolute()
                .right(px(-2.))
                .bottom(px(-2.))
                .size(dot + px(4.))
                .rounded_full()
                .border_2()
                .border_color(t.colours.card)
                .bg(colour)
        }));
        let one = if self.ringed { apart(&t, one, size) } else { one };
        div().id(label.clone()).role(Role::Image).aria_label(label).flex_none().child(one)
    }
}
/// Faces over each other, and how many more there are.
#[derive(IntoElement)]
pub struct AvatarGroup {
    names: Vec<SharedString>,
    max: usize,
    size: AvatarSize,
}
impl AvatarGroup {
    pub fn new(names: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        Self { names: names.into_iter().map(Into::into).collect(), max: 4, size: AvatarSize::default() }
    }
    pub fn max(mut self, max: usize) -> Self {
        self.max = max;
        self
    }
    pub fn size(mut self, size: AvatarSize) -> Self {
        self.size = size;
        self
    }
}
impl RenderOnce for AvatarGroup {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (size, letters) = self.size.measures();
        let more = self.names.len().saturating_sub(self.max);
        let faces = self.names.into_iter().take(self.max).enumerate().map(|(i, name)| {
            let mut one = Avatar::new(name).size(self.size);
            one.ringed = true;
            div().when(i > 0, |d| d.ml(px(-8.))).child(one)
        });
        div().flex().items_center().children(faces).when(more > 0, |d| {
            let count = div()
                .h(size)
                .min_w(size)
                .px(px(6.))
                .flex()
                .items_center()
                .justify_center()
                .rounded_full()
                .bg(t.colours.muted)
                .text_size(letters)
                .font_weight(FontWeight::BOLD)
                .child(format!("+{}", short(more)));
            d.child(super::base::figures(div().ml(px(-8.)).p(px(2.)).rounded_full().bg(t.colours.card).child(count)))
        })
    }
}
/// 1,300 as 1.3K.
fn short(n: usize) -> String {
    let one = |n: usize, unit: usize, mark: &str| {
        let tenths = (n * 10 + unit / 2) / unit;
        if tenths < 100 && tenths % 10 != 0 {
            format!("{}.{}{mark}", tenths / 10, tenths % 10)
        } else {
            format!("{}{mark}", (n + unit / 2) / unit)
        }
    };
    match n {
        0..1000 => n.to_string(),
        1000..1_000_000 => one(n, 1000, "K"),
        _ => one(n, 1_000_000, "M"),
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn letters_and_counts() {
        assert_eq!(initials("acme refinery works"), "AR");
        assert_eq!(initials("  (Northwind)  "), "N");
        assert_eq!(initials("— !"), "?");
        assert_eq!((short(7), short(1300), short(25_000), short(2_000_000)), ("7".into(), "1.3K".into(), "25K".into(), "2M".into()));
    }
}
