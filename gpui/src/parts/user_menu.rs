use super::base::{Then, pressable};
use crate::skin::ring;
use crate::{Avatar, AvatarSize, Icon, Menu, MenuItem, Opens, Place, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, SharedString, Window, px};
use std::rc::Rc;

/// The face that opens the menu.
#[derive(IntoElement)]
struct Face {
    id: ElementId,
    name: SharedString,
    online: Option<bool>,
    open: bool,
    then: Option<Then>,
}
impl Opens for Face {
    fn open(mut self, open: bool) -> Self {
        self.open = open;
        self
    }
    fn then(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.then = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for Face {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let label = format!("Account of {}", self.name);
        let (button, ringed) = pressable(&self.id, label, false, self.then, window, cx);
        let mut face = Avatar::new(self.name).size(AvatarSize::Small);
        if let Some(online) = self.online {
            face = face.status(online);
        }
        let over = t.colours.accent;
        button
            .relative()
            .flex_none()
            .justify_center()
            .size(t.metrics.h_md)
            .rounded_full()
            .when(self.open, |d| d.bg(over).aria_expanded(true))
            .hover(move |d| d.bg(over))
            .child(face)
            .when(ringed, |d| d.child(ring(&t, t.metrics.h_md / 2., px(0.))))
    }
}
/// Who is signed in: a face that opens a menu with the name, what can be done and the way out.
#[derive(IntoElement)]
pub struct UserMenu {
    id: ElementId,
    name: SharedString,
    email: Option<SharedString>,
    online: Option<bool>,
    items: Vec<MenuItem>,
    sign_out: Option<Then>,
    place: Place,
}
impl UserMenu {
    pub fn new(id: impl Into<ElementId>, name: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            name: name.into(),
            email: None,
            online: None,
            items: vec![],
            sign_out: None,
            place: Place::BelowEnd,
        }
    }
    pub fn email(mut self, email: impl Into<SharedString>) -> Self {
        self.email = Some(email.into());
        self
    }
    pub fn status(mut self, online: bool) -> Self {
        self.online = Some(online);
        self
    }
    pub fn item(mut self, item: MenuItem) -> Self {
        self.items.push(item);
        self
    }
    /// Puts "Sign out" at the end, under a line of its own.
    pub fn on_sign_out(mut self, then: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.sign_out = Some(Rc::new(then));
        self
    }
    pub fn place(mut self, place: Place) -> Self {
        self.place = place;
        self
    }
}
impl RenderOnce for UserMenu {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let face = Face {
            id: (self.id.clone(), "face").into(),
            name: self.name.clone(),
            online: self.online,
            open: false,
            then: None,
        };
        let who = match &self.email {
            Some(email) => format!("{}\n{email}", self.name).into(),
            None => self.name.clone(),
        };
        let mut menu = Menu::new(self.id, face).place(self.place).label(who).line();
        for item in self.items {
            menu = menu.item(item);
        }
        if let Some(out) = self.sign_out {
            menu = menu.line().item(MenuItem::new("Sign out").icon(Icon::Logout).on_click(move |w, cx| out(w, cx)));
        }
        menu
    }
}
