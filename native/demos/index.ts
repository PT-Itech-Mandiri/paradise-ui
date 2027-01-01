import type { ComponentType } from "react";
import accordionDemo from "./accordion";
import alertDemo from "./alert";
import alertDialogDemo from "./alert-dialog";
import autocompleteDemo from "./autocomplete";
import avatarDemo from "./avatar";
import badgeDemo from "./badge";
import bentoDemo from "./bento";
import bottomBarDemo from "./bottom-bar";
import breadcrumbDemo from "./breadcrumb";
import buttonDemo from "./button";
import buttonGroupDemo from "./button-group";
import calendarDemo from "./calendar";
import cardDemo from "./card";
import carouselDemo from "./carousel";
import chartDemo from "./chart";
import chatBubbleDemo from "./chat-bubble";
import chatComposerDemo from "./chat-composer";
import checkboxDemo from "./checkbox";
import codeBlockDemo from "./code-block";
import collapsibleDemo from "./collapsible";
import colorPickerDemo from "./color-picker";
import columnChooserDemo from "./column-chooser";
import comboboxDemo from "./combobox";
import commandDemo from "./command";
import commentDemo from "./comment";
import contextMenuDemo from "./context-menu";
import copyButtonDemo from "./copy-button";
import dataTableDemo from "./data-table";
import datePickerDemo from "./date-picker";
import descriptionListDemo from "./description-list";
import dialogDemo from "./dialog";
import diffViewDemo from "./diff-view";
import drawerDemo from "./drawer";
import drumPickerDemo from "./drum-picker";
import editableTableDemo from "./editable-table";
import emptyDemo from "./empty";
import fieldDemo from "./field";
import fileItemDemo from "./file-item";
import filePreviewDemo from "./file-preview";
import fileUploadDemo from "./file-upload";
import filterBarDemo from "./filter-bar";
import formDemo from "./form";
import galleryDemo from "./gallery";
import ganttDemo from "./gantt";
import heatmapDemo from "./heatmap";
import holdButtonDemo from "./hold-button";
import iconButtonDemo from "./icon-button";
import imageCompareDemo from "./image-compare";
import inputDemo from "./input";
import inputGroupDemo from "./input-group";
import kanbanDemo from "./kanban";
import kbdDemo from "./kbd";
import lightboxDemo from "./lightbox";
import linkDemo from "./link";
import listRowDemo from "./list-row";
import loaderBarDemo from "./loader-bar";
import loaderDotsDemo from "./loader-dots";
import loaderFittingDemo from "./loader-fitting";
import loaderFlangeDemo from "./loader-flange";
import loaderGaugeDemo from "./loader-gauge";
import loaderKawungDemo from "./loader-kawung";
import loaderLoopDemo from "./loader-loop";
import loaderNutDemo from "./loader-nut";
import loaderRingDemo from "./loader-ring";
import loaderWheelDemo from "./loader-wheel";
import loadingBarDemo from "./loading-bar";
import loadingStepsDemo from "./loading-steps";
import menuDemo from "./menu";
import menubarDemo from "./menubar";
import meterDemo from "./meter";
import monthCalendarDemo from "./month-calendar";
import navigationMenuDemo from "./navigation-menu";
import notificationListDemo from "./notification-list";
import numberFieldDemo from "./number-field";
import otpFieldDemo from "./otp-field";
import paginationDemo from "./pagination";
import popoverDemo from "./popover";
import previewCardDemo from "./preview-card";
import progressDemo from "./progress";
import pushButtonDemo from "./push-button";
import radioGroupDemo from "./radio-group";
import ratchetDialDemo from "./ratchet-dial";
import reactionsDemo from "./reactions";
import resizableDemo from "./resizable";
import rockerSwitchDemo from "./rocker-switch";
import rollStepperDemo from "./roll-stepper";
import saveBarDemo from "./save-bar";
import scrollAreaDemo from "./scroll-area";
import segmentedControlDemo from "./segmented-control";
import selectDemo from "./select";
import separatorDemo from "./separator";
import sidebarDemo from "./sidebar";
import skeletonDemo from "./skeleton";
import slideUnlockDemo from "./slide-unlock";
import sliderDemo from "./slider";
import sortableListDemo from "./sortable-list";
import spinnerDemo from "./spinner";
import stampPadDemo from "./stamp-pad";
import statDemo from "./stat";
import switchDemo from "./switch";
import tabBarDemo from "./tab-bar";
import tableDemo from "./table";
import tabsDemo from "./tabs";
import tagDemo from "./tag";
import textDemo from "./text";
import textareaDemo from "./textarea";
import themeSwitcherDemo from "./theme-switcher";
import timeFieldDemo from "./time-field";
import timelineDemo from "./timeline";
import toastDemo from "./toast";
import toggleDemo from "./toggle";
import toggleGroupDemo from "./toggle-group";
import toggleSwitch3dDemo from "./toggle-switch-3d";
import toolbarDemo from "./toolbar";
import tooltipDemo from "./tooltip";
import topBarDemo from "./top-bar";
import treeDemo from "./tree";
import uploadDockDemo from "./upload-dock";
import userMenuDemo from "./user-menu";

/** The example of each part, by the name of its file. Written by tools/demos.mts. */
export const DEMOS: Record<string, ComponentType> = {
  button: buttonDemo,
  "icon-button": iconButtonDemo,
  text: textDemo,
  input: inputDemo,
  textarea: textareaDemo,
  field: fieldDemo,
  select: selectDemo,
  checkbox: checkboxDemo,
  "radio-group": radioGroupDemo,
  switch: switchDemo,
  "segmented-control": segmentedControlDemo,
  card: cardDemo,
  "list-row": listRowDemo,
  accordion: accordionDemo,
  avatar: avatarDemo,
  badge: badgeDemo,
  alert: alertDemo,
  toast: toastDemo,
  progress: progressDemo,
  spinner: spinnerDemo,
  "loader-ring": loaderRingDemo,
  "loader-bar": loaderBarDemo,
  "loader-flange": loaderFlangeDemo,
  "loading-bar": loadingBarDemo,
  "loading-steps": loadingStepsDemo,
  skeleton: skeletonDemo,
  empty: emptyDemo,
  tabs: tabsDemo,
  pagination: paginationDemo,
  "top-bar": topBarDemo,
  "tab-bar": tabBarDemo,
  dialog: dialogDemo,
  drawer: drawerDemo,
  menu: menuDemo,
  "push-button": pushButtonDemo,
  "hold-button": holdButtonDemo,
  "slide-unlock": slideUnlockDemo,
  "rocker-switch": rockerSwitchDemo,
  "toggle-switch-3d": toggleSwitch3dDemo,
  "roll-stepper": rollStepperDemo,
  "ratchet-dial": ratchetDialDemo,
  "drum-picker": drumPickerDemo,
  "stamp-pad": stampPadDemo,
  "input-group": inputGroupDemo,
  "number-field": numberFieldDemo,
  "otp-field": otpFieldDemo,
  slider: sliderDemo,
  toggle: toggleDemo,
  "toggle-group": toggleGroupDemo,
  "button-group": buttonGroupDemo,
  toolbar: toolbarDemo,
  combobox: comboboxDemo,
  autocomplete: autocompleteDemo,
  "time-field": timeFieldDemo,
  form: formDemo,
  tag: tagDemo,
  "alert-dialog": alertDialogDemo,
  popover: popoverDemo,
  tooltip: tooltipDemo,
  "preview-card": previewCardDemo,
  "context-menu": contextMenuDemo,
  menubar: menubarDemo,
  "navigation-menu": navigationMenuDemo,
  command: commandDemo,
  "user-menu": userMenuDemo,
  "theme-switcher": themeSwitcherDemo,
  kbd: kbdDemo,
  "copy-button": copyButtonDemo,
  "code-block": codeBlockDemo,
  "diff-view": diffViewDemo,
  calendar: calendarDemo,
  "date-picker": datePickerDemo,
  "month-calendar": monthCalendarDemo,
  gantt: ganttDemo,
  heatmap: heatmapDemo,
  "file-item": fileItemDemo,
  "file-upload": fileUploadDemo,
  "upload-dock": uploadDockDemo,
  "file-preview": filePreviewDemo,
  "color-picker": colorPickerDemo,
  table: tableDemo,
  "data-table": dataTableDemo,
  "description-list": descriptionListDemo,
  stat: statDemo,
  timeline: timelineDemo,
  tree: treeDemo,
  chart: chartDemo,
  meter: meterDemo,
  "filter-bar": filterBarDemo,
  "column-chooser": columnChooserDemo,
  "editable-table": editableTableDemo,
  carousel: carouselDemo,
  gallery: galleryDemo,
  lightbox: lightboxDemo,
  "image-compare": imageCompareDemo,
  "chat-bubble": chatBubbleDemo,
  "chat-composer": chatComposerDemo,
  comment: commentDemo,
  reactions: reactionsDemo,
  "notification-list": notificationListDemo,
  "sortable-list": sortableListDemo,
  kanban: kanbanDemo,
  bento: bentoDemo,
  collapsible: collapsibleDemo,
  breadcrumb: breadcrumbDemo,
  link: linkDemo,
  sidebar: sidebarDemo,
  "scroll-area": scrollAreaDemo,
  separator: separatorDemo,
  "save-bar": saveBarDemo,
  "bottom-bar": bottomBarDemo,
  resizable: resizableDemo,
  "loader-dots": loaderDotsDemo,
  "loader-fitting": loaderFittingDemo,
  "loader-gauge": loaderGaugeDemo,
  "loader-kawung": loaderKawungDemo,
  "loader-loop": loaderLoopDemo,
  "loader-nut": loaderNutDemo,
  "loader-wheel": loaderWheelDemo,
};
