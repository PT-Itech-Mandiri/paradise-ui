use super::base::{Give, figures, ring_inside};
use crate::{Icon, Theme};
use gpui::prelude::*;
use gpui::{App, ElementId, FontWeight, Role, SharedString, Window, div, px};
use gpui_base::transition;
use std::rc::Rc;

/// One line of a [`Tree`], with the ones under it.
#[derive(Clone)]
pub struct TreeNode {
    id: SharedString,
    label: SharedString,
    icon: Option<Icon>,
    note: Option<SharedString>,
    children: Vec<TreeNode>,
}
impl TreeNode {
    pub fn new(id: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self { id: id.into(), label: label.into(), icon: None, note: None, children: vec![] }
    }
    /// Instead of the folder.
    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }
    /// Quiet words at the end.
    pub fn note(mut self, note: impl Into<SharedString>) -> Self {
        self.note = Some(note.into());
        self
    }
    pub fn child(mut self, child: TreeNode) -> Self {
        self.children.push(child);
        self
    }
}
/// A line in sight: the node, how deep it stands and where its parent is among the lines.
struct Line<'a> {
    node: &'a TreeNode,
    level: usize,
    parent: Option<usize>,
}
/// The nodes in sight, from top to bottom.
fn open_lines<'a>(nodes: &'a [TreeNode], open: &[SharedString]) -> Vec<Line<'a>> {
    fn walk<'a>(nodes: &'a [TreeNode], open: &[SharedString], level: usize, parent: Option<usize>, out: &mut Vec<Line<'a>>) {
        for node in nodes {
            let at = out.len();
            out.push(Line { node, level, parent });
            if open.contains(&node.id) {
                walk(&node.children, open, level + 1, Some(at), out);
            }
        }
    }
    let mut out = vec![];
    walk(nodes, open, 0, None, &mut out);
    out
}
/// Things in things, such as folders. The arrows go up and down, open and close, and a letter jumps to the next name with it.
/// You keep what is open and what is chosen.
#[derive(IntoElement)]
pub struct Tree {
    id: ElementId,
    label: SharedString,
    nodes: Vec<TreeNode>,
    open: Vec<SharedString>,
    chosen: Option<SharedString>,
    on_open: Option<Give<Vec<SharedString>>>,
    on_choose: Option<Give<SharedString>>,
}
impl Tree {
    /// `label` says what is in the tree. It is read aloud and not shown.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            nodes: vec![],
            open: vec![],
            chosen: None,
            on_open: None,
            on_choose: None,
        }
    }
    pub fn node(mut self, node: TreeNode) -> Self {
        self.nodes.push(node);
        self
    }
    pub fn open(mut self, open: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.open = open.into_iter().map(Into::into).collect();
        self
    }
    pub fn chosen(mut self, id: impl Into<SharedString>) -> Self {
        self.chosen = Some(id.into());
        self
    }
    pub fn on_open(mut self, then: impl Fn(&Vec<SharedString>, &mut Window, &mut App) + 'static) -> Self {
        self.on_open = Some(Rc::new(then));
        self
    }
    pub fn on_choose(mut self, then: impl Fn(&SharedString, &mut Window, &mut App) + 'static) -> Self {
        self.on_choose = Some(Rc::new(then));
        self
    }
}
impl RenderOnce for Tree {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let t = Theme::of(cx);
        let (c, m, s) = (&t.colours, &t.metrics, &t.shape);
        let focus = window.use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle()).read(cx).clone();
        let keyed = focus.is_focused(window) && window.last_input_was_keyboard();
        let at = window.use_keyed_state((self.id.clone(), "at"), cx, |_, _| 0_usize);
        let lines = open_lines(&self.nodes, &self.open);
        let now = (*at.read(cx)).min(lines.len().saturating_sub(1));
        // What opens or closes a node, and what chooses one.
        let toggle = {
            let (open, then) = (self.open.clone(), self.on_open.clone());
            Rc::new(move |id: &SharedString, window: &mut Window, cx: &mut App| {
                let mut next = open.clone();
                match next.iter().position(|one| one == id) {
                    Some(i) => drop(next.remove(i)),
                    None => next.push(id.clone()),
                }
                if let Some(then) = &then {
                    then(&next, window, cx)
                }
            })
        };
        let choose = self.on_choose.clone();
        let keys = {
            let lines: Vec<(SharedString, SharedString, bool, Option<usize>)> = lines
                .iter()
                .map(|l| (l.node.id.clone(), l.node.label.clone(), !l.node.children.is_empty(), l.parent))
                .collect();
            let (open, toggle, choose, at) = (self.open.clone(), toggle.clone(), choose.clone(), at.clone());
            move |e: &gpui::KeyDownEvent, window: &mut Window, cx: &mut App| {
                if e.keystroke.modifiers.modified() || lines.is_empty() {
                    return;
                }
                let i = (*at.read(cx)).min(lines.len() - 1);
                let (id, _, folder, parent) = &lines[i];
                let is_open = open.contains(id);
                let to = match e.keystroke.key.as_str() {
                    "down" => (i + 1).min(lines.len() - 1),
                    "up" => i.saturating_sub(1),
                    "home" => 0,
                    "end" => lines.len() - 1,
                    "right" if *folder && !is_open => {
                        toggle(id, window, cx);
                        i
                    }
                    "right" if *folder => (i + 1).min(lines.len() - 1),
                    "left" if *folder && is_open => {
                        toggle(id, window, cx);
                        i
                    }
                    "left" => parent.unwrap_or(i),
                    "enter" | "space" => {
                        if *folder {
                            toggle(id, window, cx);
                        }
                        if let Some(then) = &choose {
                            then(id, window, cx)
                        }
                        i
                    }
                    key if key.chars().count() == 1 => (1..lines.len())
                        .map(|n| (i + n) % lines.len())
                        .find(|n| lines[*n].1.to_lowercase().starts_with(key))
                        .unwrap_or(i),
                    _ => return,
                };
                cx.stop_propagation();
                at.update(cx, |a, cx| {
                    *a = to;
                    cx.notify();
                });
            }
        };
        let rows: Vec<_> = lines
            .into_iter()
            .enumerate()
            .map(|(i, line)| {
                let node = line.node;
                let folder = !node.children.is_empty();
                let is_open = self.open.contains(&node.id);
                let on = self.chosen.as_ref() == Some(&node.id);
                let key: ElementId = (self.id.clone(), node.id.clone()).into();
                let turn = transition((key.clone(), "turn"), if is_open { 0.25_f32 } else { 0. }, t.glide(), window, cx);
                let mark = if folder {
                    Icon::ChevronRight.size(px(16.)).colour(c.muted_foreground).turned(turn).into_any_element()
                } else {
                    div().w(px(16.)).flex_none().into_any_element()
                };
                let icon = node
                    .icon
                    .clone()
                    .or_else(|| folder.then_some(if is_open { Icon::FolderOpen } else { Icon::Folder }));
                let (toggle, choose, focus, at) = (toggle.clone(), choose.clone(), focus.clone(), at.clone());
                let id = node.id.clone();
                let over = c.accent;
                div()
                    .id(key)
                    .role(Role::TreeItem)
                    .aria_label(node.label.clone())
                    .aria_level(line.level + 1)
                    .aria_selected(on)
                    .when(folder, |d| d.aria_expanded(is_open))
                    .relative()
                    .flex()
                    .flex_none()
                    .items_center()
                    .gap(px(8.))
                    .min_h(m.h_item)
                    .pl(px(6.4 + line.level as f32 * 18.4))
                    .pr(px(10.))
                    .rounded(s.r_item)
                    .cursor_pointer()
                    .hover(move |d| d.bg(over))
                    .when(on, |d| d.bg(c.accent).font_weight(FontWeight::SEMIBOLD).text_color(c.link))
                    .on_click(move |_, window, cx| {
                        focus.focus(window, cx);
                        at.update(cx, |a, _| *a = i);
                        if folder {
                            toggle(&id, window, cx);
                        }
                        if let Some(then) = &choose {
                            then(&id, window, cx)
                        }
                    })
                    .child(mark)
                    .children(icon.map(|i| i.size(px(18.)).colour(if on { c.link } else { c.muted_foreground })))
                    .child(div().flex_1().min_w_0().truncate().child(node.label.clone()))
                    .children(node.note.clone().map(|note| {
                        figures(div().text_size(m.fs_small).font_weight(FontWeight::NORMAL).text_color(c.muted_foreground))
                            .child(note)
                    }))
                    .when(keyed && now == i, |d| d.child(ring_inside(&t, s.r_item)))
            })
            .collect();
        div()
            .id(self.id)
            .role(Role::Tree)
            .aria_label(self.label)
            .track_focus(&focus.tab_stop(true))
            .on_key_down(keys)
            .flex()
            .flex_col()
            .w_full()
            .text_size(m.fs_control)
            .children(rows)
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn only_what_is_open_is_in_sight() {
        let nodes = [TreeNode::new("a", "A").child(TreeNode::new("b", "B").child(TreeNode::new("c", "C"))), TreeNode::new("d", "D")];
        let seen = |open: &[SharedString]| open_lines(&nodes, open).iter().map(|l| (l.node.id.to_string(), l.level, l.parent)).collect::<Vec<_>>();
        assert_eq!(seen(&[]), [("a".into(), 0, None), ("d".into(), 0, None)]);
        assert_eq!(seen(&["b".into()]).len(), 2, "a closed parent hides an open child");
        assert_eq!(seen(&["a".into(), "b".into()])[2], ("c".into(), 2, Some(1)));
    }
}
