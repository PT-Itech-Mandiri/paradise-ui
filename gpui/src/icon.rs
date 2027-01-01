use gpui::prelude::*;
use gpui::{Animation, AnimationExt as _, App, Hsla, Pixels, Transformation, Window, percentage, px, svg};
use std::borrow::Cow;
use std::time::Duration;

/// A picture that takes the colour of the words round it. The names are icons of Tabler (MIT).
#[derive(Clone, Debug, IntoElement)]
pub struct Icon {
    svg: Cow<'static, [u8]>,
    size: Option<Pixels>,
    colour: Option<Hsla>,
    turns: bool,
    angle: f32,
}
macro_rules! icons {
    ($($name:ident = $file:literal),+ $(,)?) => {
        #[allow(non_upper_case_globals)]
        impl Icon {
            $(pub const $name: Icon = Icon::file(include_bytes!(concat!("../assets/icons/", $file, ".svg")));)+
        }
    };
}
icons! {
    Alert = "alert-triangle", ArrowRight = "arrow-right", Box = "box", Calendar = "calendar", Check = "check",
    ChevronDown = "chevron-down", ChevronLeft = "chevron-left", ChevronRight = "chevron-right", ChevronUp = "chevron-up", CircleCheck = "circle-check",
    CircleX = "xbox-x", Copy = "copy", Dots = "dots", Download = "download", File = "file", Info = "info-circle",
    Loader = "loader-2", Maximize = "maximize", Menu = "menu-2", Message = "message", Minus = "minus", Moon = "moon",
    Plus = "plus", Search = "search", Selector = "selector", Settings = "settings", Sidebar = "layout-sidebar", Square = "square",
    Sun = "sun", Trash = "trash", Truck = "truck", Users = "users", X = "x",
    AlertCircle = "alert-circle", ArrowDownRight = "arrow-down-right", ArrowUp = "arrow-up",
    ArrowUpRight = "arrow-up-right", ArrowsHorizontal = "arrows-horizontal", ArrowsSort = "arrows-sort",
    Checks = "checks", Circle = "circle", CircleFilled = "circle-filled", Clock = "clock",
    CloudUpload = "cloud-upload", DeviceDesktop = "device-desktop", ExternalLink = "external-link",
    FileSpreadsheet = "file-spreadsheet", FileText = "file-text", FileTypePdf = "file-type-pdf", FileZip = "file-zip",
    Folder = "folder", FolderOpen = "folder-open", Logout = "logout", Paperclip = "paperclip", Photo = "photo",
    PlayerPause = "player-pause", PlayerPlay = "player-play", PlayerPlayFilled = "player-play-filled",
    Refresh = "refresh", Send = "send-2", TextWrap = "text-wrap", ZoomIn = "zoom-in", ZoomOut = "zoom-out",
    Slash = "slash", GripVertical = "grip-vertical", GripHorizontal = "grip-horizontal", Star = "star",
    Heart = "heart", Smile = "mood-smile", Bell = "bell", Pencil = "pencil", Eye = "eye", Upload = "upload",
    Columns = "columns", Filter = "filter", Home = "home", ArrowBackUp = "arrow-back-up",
    ArrowDown = "arrow-down",
}
impl Icon {
    const fn file(svg: &'static [u8]) -> Self {
        Self { svg: Cow::Borrowed(svg), size: None, colour: None, turns: false, angle: 0. }
    }
    /// An SVG of your own, drawn in one colour: `Icon::svg(include_bytes!("logo.svg"))`.
    pub fn svg(svg: impl Into<Cow<'static, [u8]>>) -> Self {
        Self { svg: svg.into(), size: None, colour: None, turns: false, angle: 0. }
    }
    pub fn size(mut self, size: Pixels) -> Self {
        self.size = Some(size);
        self
    }
    pub fn colour(mut self, colour: Hsla) -> Self {
        self.colour = Some(colour);
        self
    }
    /// Turned by a part of a full round, for a mark that points somewhere else now.
    pub(crate) fn turned(mut self, angle: f32) -> Self {
        self.angle = angle;
        self
    }
    pub(crate) fn turning(mut self) -> Self {
        self.turns = true;
        self
    }
}
impl RenderOnce for Icon {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let one = svg()
            .data(&self.svg)
            .flex_none()
            .size(self.size.unwrap_or(px(18.)))
            .text_color(self.colour.unwrap_or_else(|| window.text_style().color));
        if !self.turns {
            if self.angle != 0. {
                return one.with_transformation(Transformation::rotate(percentage(self.angle))).into_any_element();
            }
            return one.into_any_element();
        }
        // Slow instead of still with less movement, as on the web: a spinner that stands still says that it hangs.
        let time = if cx.reduce_motion() { 3000 } else { 1000 };
        one.with_animation("turn", Animation::new(Duration::from_millis(time)).repeat(), |one, at| {
            one.with_transformation(Transformation::rotate(percentage(at)))
        })
        .into_any_element()
    }
}
