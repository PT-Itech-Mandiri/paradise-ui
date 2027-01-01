<?php
// _app.php: what every screen shares: the head of the page, and the frame of an app with its sidebar, its bar and the
// palette of Ctrl K. Rename the pages and the news to those of your app.
declare(strict_types=1);

namespace screen;

use function pd\{avatar, breadcrumb, button, command, command_item, html, icon, menu_item, popover, shell, sidebar, sidebar_button, sidebar_item, space, tag, timeline, timeline_item, top_bar, user_menu, user_menu_sign_out};

require_once __DIR__ . '/../paradise.php';

/** The ending of the pages, so one list of addresses serves the PHP and the plain HTML made from it. */
function to(string $page): string
{
    return $page . '.' . (getenv('PD_EXT') ?: 'php');
}

/** A whole page. $name is that of its own .css and .js; $play adds the showpieces and moving controls. */
function page(string $name, string $title, mixed $body, bool $js = true, bool $play = false): string
{
    $head = '<link rel="stylesheet" href="../paradise/paradise.css"><script src="../paradise/paradise.js"></script>';
    if ($play) {
        $head .= '<link rel="stylesheet" href="../paradise/paradise-play.css"><script src="../paradise/paradise-play.js"></script>';
    }
    $head .= '<link rel="stylesheet" href="app.css">';
    if (is_file(__DIR__ . "/$name.css")) {
        $head .= "<link rel=\"stylesheet\" href=\"$name.css\">";
    }
    if ($js && is_file(__DIR__ . "/$name.js")) {
        $head .= "<script src=\"$name.js\" defer></script>";
    }
    return '<!doctype html><html lang="en" data-style="lobby" data-accent="red"><head><meta charset="utf-8">'
        . '<meta name="viewport" content="width=device-width, initial-scale=1">'
        . '<title>' . \pd\text($title) . '</title>' . $head . '</head><body>' . \pd\text($body) . '</body></html>';
}

const PAGES = [
    'dashboard' => ['Home', 'home', 0],
    'orders' => ['Orders', 'truck-delivery', 12],
    'product' => ['Products', 'box', 0],
    'quotation' => ['Quotations', 'file-invoice', 0],
    'inbox' => ['Inbox', 'message-2', 3],
    'library' => ['Library', 'photo', 0],
    'workspace' => ['Workspace', 'users', 0],
];

const NEWS = [
    ['SO-1042 left the warehouse', '8 minutes ago', 'success'],
    ['Acme Refinery asked for a new price', '1 hour ago', 'primary'],
    ['Gasket 6 inch is below its least stock', 'Yesterday, 16:20', 'warning'],
];

/**
 * The frame of an app. $crumbs is name => page or null, the last one is this page. $fill makes the page as tall as the
 * window, and its parts scroll.
 *
 * @param array<string, ?string> $crumbs
 */
function frame(string $current, array $crumbs, mixed $main, bool $fill = false): \pd\Html
{
    $items = [];
    foreach (PAGES as $id => [$label, $picture, $count]) {
        $items[] = sidebar_item($label, to($id), $picture, $id === $current, $count ? html('<span class="pd-badge sc-count" data-variant="destructive">' . $count . '<span class="pd-sr-only"> open</span></span>') : null);
    }
    $side = sidebar(
        [$items],
        header: html('<svg class="sc-logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="12" cy="7" r="4"/><circle cx="7" cy="16.5" r="4"/><circle cx="17" cy="16.5" r="4"/></svg><b class="sc-name">Example Pipe Co.</b>'),
        footer: sidebar_item('Settings', to('settings'), 'settings', $current === 'settings'),
    );
    $steps = [];
    foreach ($crumbs as $name => $page) {
        $steps[$name] = $page === null ? null : to($page);
    }
    $news = [];
    foreach (NEWS as [$title, $time, $tone]) {
        $news[] = timeline_item($title, $time, tone: $tone);
    }
    $bar = top_bar(
        sidebar_button(),
        $steps ? breadcrumb($steps) : null,
        space(),
        button([icon('search'), 'Search', html('<span class="pd-kbd-group"><kbd class="pd-kbd">Ctrl</kbd><kbd class="pd-kbd">K</kbd></span>')], 'outline', commandfor: 'palette', command: 'show-modal', class: 'sc-find'),
        button(icon('search'), 'ghost', 'icon', ...['commandfor' => 'palette', 'command' => 'show-modal', 'class' => 'sc-find-small', 'aria-label' => 'Search']),
        popover('news', [icon('bell'), html('<span class="sc-dot" aria-hidden="true"></span>')], timeline($news), 'News', 'end', 'bottom', 'ghost', ...['class' => 'sc-news', 'data-size' => 'icon', 'aria-label' => 'News, 3 unread']),
        user_menu('account', 'Mira Gasket', [
            menu_item('Profile', 'user', href: to('settings')),
            menu_item('Settings', 'settings', href: to('settings')),
            user_menu_sign_out(href: to('sign-in')),
        ], 'mira@example.com'),
    );
    $pages = [];
    foreach (PAGES + ['settings' => ['Settings', 'settings', 0]] as $id => [$label, $picture]) {
        $pages[] = command_item($label, $picture, href: to($id));
    }
    $palette = command('palette', [
        'Pages' => $pages,
        'Actions' => [
            command_item('New quotation', 'plus', 'N', 'offer price', to('quotation')),
            command_item('Sales of this month', 'chart-bar', words: 'report chart', href: to('dashboard')),
        ],
    ]);
    return new \pd\Html(
        shell($side, [$bar, tag('main', ['class' => $fill ? 'sc-fill' : 'sc-main'], $main)], class: $fill ? 'sc-shell-fill' : '') . $palette,
    );
}

/** The head of a page: its title, what is under it, and its buttons. */
function heading(string $title, mixed $actions = null, mixed $note = null): \pd\Html
{
    return tag('div', ['class' => 'pd-page-header'], [
        tag('div', [], [tag('h1', ['class' => 'pd-page-title'], $title), $note === null ? null : tag('div', ['class' => 'pd-page-note'], $note)]),
        $actions === null ? null : tag('div', ['class' => 'pd-actions'], $actions),
    ]);
}
