<?php
// php.php: what paradise.php does with text that wants to be a script. Run it with PHP 8.2 and the newest one.
declare(strict_types=1);
error_reporting(E_ALL);
set_error_handler(static function (int $no, string $text, string $file, int $line) {
    throw new ErrorException($text, 0, $no, $file, $line);
});
require __DIR__ . '/../php/paradise-play.php';

$bad = 0;
$ok = static function (bool $yes, string $what, string $more = '') use (&$bad): void {
    $bad += $yes ? 0 : 1;
    echo $yes ? 'ok   ' : 'FAIL ', $what, $yes ? '' : "\n     $more", "\n";
};
/** Tags and attributes as a parser sees them, so a trick that only looks harmless is found. */
$seen = static function (string $html): array {
    $d = Dom::parse($html);
    $out = ['tags' => [], 'attrs' => []];
    foreach ($d->getElementsByTagName('*') as $e) {
        $out['tags'][] = strtolower($e->nodeName);
        foreach ($e->attributes as $a) {
            $out['attrs'][] = strtolower($a->nodeName);
        }
    }
    return $out;
};
final class Dom
{
    public static function parse(string $html): DOMDocument
    {
        $d = new DOMDocument();
        libxml_use_internal_errors(true);
        $d->loadHTML('<?xml encoding="utf-8"?><!doctype html><html><body>' . $html . '</body></html>');
        return $d;
    }
}
const LOADERS = __DIR__ . '/../../docs/loaders';
/** Made by html/build.ts. */
const LOADING = __DIR__ . '/../../dist/html/loading';
$ATTACKS = [
    '<script>alert(1)</script>',
    '"><img src=x onerror=alert(1)>',
    "' autofocus onfocus='alert(1)",
    '" onmouseover="alert(1)',
    '</option></select><script>alert(1)</script>',
    '</textarea><svg onload=alert(1)>',
    '`onclick=alert(1)',
    "\x80\"><script>alert(1)</script>",
    "&lt;script&gt;",
];
$parts = [
    'chat_bubble' => static fn(string $x) => pd\chat_bubble($x, $x, $x, false, true, $x, title: $x) . pd\chat_bubble($x, $x, $x, true, false, title: $x) . pd\chat_typing($x),
    'chat_composer' => static fn(string $x) => pd\chat_composer($x, $x, $x, $x, $x, $x, true, $x, title: $x),
    'comment' => static fn(string $x) => pd\comment($x, $x, $x, $x, $x, pd\comment($x, $x, $x)),
    'reactions' => static fn(string $x) => pd\reactions($x, [['emoji' => $x, 'count' => 2, 'mine' => true]], [$x => $x], $x, false, $x),
    'notification_list' => static fn(string $x) => pd\notification_list([['id' => $x, 'title' => $x, 'text' => $x, 'at' => $x, 'href' => $x], ['id' => $x, 'title' => $x, 'at' => '2026-01-02T03:04:05', 'icon' => $x]], 10, $x, $x, noun: $x),
    'upload_dock' => static fn(string $x) => pd\upload_dock($x, [['id' => $x, 'name' => $x, 'status' => 'running', 'note' => $x, 'progress' => 4], ['id' => $x, 'name' => $x, 'status' => 'error', 'error' => $x], ['id' => $x, 'name' => $x, 'status' => $x]], [$x, 'cancel', 'retry', 'remove'], $x),
    'copy_button' => static fn(string $x) => pd\copy_button($x, $x, $x, from: $x, copiedLabel: $x, failedLabel: $x, id: $x) . pd\copy_button($x, label: $x),
    'theme_switcher' => static fn(string $x) => pd\theme_switcher($x, $x, $x, ['light' => $x], true, $x, true, title: $x),
    'user_menu' => static fn(string $x) => pd\user_menu($x, $x, [pd\menu_item($x), pd\user_menu_sign_out($x, form: $x)], $x, $x, $x, $x, $x),
    'save_bar' => static fn(string $x) => pd\save_bar($x, $x, true, [$x => $x, 'failed' => $x], $x, $x, $x) . pd\save_bar('failed', messages: ['failed' => $x]),
    'bottom_bar' => static fn(string $x) => pd\bottom_bar([pd\bottom_bar_item($x, $x, true, 3, $x, href: $x), pd\bottom_bar_item($x, $x)], $x, false),
    'filter_bar' => static fn(string $x) => pd\filter_bar([pd\filter_chip($x, $x, $x), pd\filter_chip($x, $x, href: $x)], pd\filter_add($x, [pd\filter_choice($x, $x)], $x), pd\filter_clear($x), $x, $x),
    'month_calendar' => static fn(string $x) => pd\month_calendar([['id' => $x, 'title' => $x, 'date' => '2027-01-02', 'end' => $x, 'tone' => $x]], '2027-01', $x, $x, 2, $x, title: $x),
    'gantt' => static fn(string $x) => pd\gantt($x, [['id' => $x, 'name' => $x, 'start' => '2027-01-02', 'end' => '2027-01-03', 'tone' => $x]], today: '2027-01-01', name: $x, title: $x),
    'sortable_list' => static fn(string $x) => pd\sortable_list($x, [['id' => $x, 'name' => $x], ['id' => 'b', 'name' => $x, 'body' => $x]], 1, $x, title: $x),
    'kanban' => static fn(string $x) => pd\kanban($x, [['id' => $x, 'title' => $x, 'limit' => 1, 'cards' => [['id' => $x, 'name' => $x]]]], $x, empty: $x, title: $x),
    'bento' => static fn(string $x) => pd\bento($x, [['id' => $x, 'name' => $x, 'body' => $x]], true, $x, title: $x),
    'editable_table' => static fn(string $x) => pd\editable_table($x, ['a' => $x, 'b' => ['head' => $x, 'edit' => true, 'align' => $x, 'cell' => static fn() => $x]], [['id' => $x, 'a' => $x, 'b' => $x, 'group' => $x]], groups: [$x => $x], name: $x, title: $x) . pd\editable_table($x, ['a' => $x, 'b' => ['head' => $x, 'edit' => true]], [['id' => $x, 'a' => $x, 'b' => $x]], name: $x),
    'resizable' => static fn(string $x) => pd\resizable([['body' => $x, 'class' => $x, 'min' => $x], ['body' => $x]], $x, $x, title: $x),
    'column_chooser' => static fn(string $x) => pd\column_chooser($x, [['id' => $x, 'label' => $x, 'locked' => true]], $x, $x, $x),
    'button' => static fn(string $x) => pd\button($x, $x, $x, $x, false, id: $x, title: $x),
    'button with an address' => static fn(string $x) => pd\button($x, href: $x),
    'icon_button' => static fn(string $x) => pd\icon_button($x, $x),
    'input' => static fn(string $x) => pd\input($x, $x, $x, $x, $x, placeholder: $x),
    'input, found by the browser' => static fn(string $x) => pd\input('a', 'A', wrong: $x),
    'input, other type' => static fn(string $x) => pd\input('a', $x, $x, type: $x, id: $x),
    'select' => static fn(string $x) => pd\select($x, [$x => $x, 'b' => ['label' => $x, 'note' => $x], $x . 'g' => ['c' => $x]], $x, $x, $x, $x, $x),
    'badge' => static fn(string $x) => pd\badge($x, $x, true),
    'card' => static fn(string $x) => pd\card($x, $x, $x, $x, $x),
    'dialog' => static fn(string $x) => pd\dialog($x, $x, $x, $x, $x, ['action' => $x], true, $x, $x),
    'alert_dialog' => static fn(string $x) => pd\alert_dialog($x, $x, $x, $x, true, $x, $x, ['action' => $x], $x, true),
    'context_menu' => static fn(string $x) => pd\context_menu($x, $x, [pd\menu_item($x)], $x, true),
    'collapsible' => static fn(string $x) => pd\collapsible($x, $x, true, true, lang: $x),
    'kbd' => static fn(string $x) => pd\kbd($x) . pd\kbd($x, $x),
    'separator' => static fn(string $x) => pd\separator($x, title: $x) . pd\separator(vertical: true, title: $x),
    'toolbar' => static fn(string $x) => pd\toolbar($x, [pd\toolbar_button($x, $x, $x, true), pd\toolbar_button($x, href: $x), pd\toolbar_group([$x], $x), pd\toolbar_separator()]),
    'scroll_area' => static fn(string $x) => pd\scroll_area($x, $x, title: $x),
    'menubar' => static fn(string $x) => pd\menubar($x, [pd\menubar_menu($x, $x, [pd\menu_item($x)])]),
    'command' => static fn(string $x) => pd\command($x, [$x => [pd\command_item($x, $x, $x, $x, null, $x), pd\command_item($x, href: $x, value: $x)]], $x, false, $x, $x),
    'preview_card' => static fn(string $x) => pd\preview_card($x, $x, $x, pd\preview_row($x, $x, $x), $x),
    'menu' => static fn(string $x) => pd\menu($x, $x, [$x, pd\menu_item($x, $x, $x), pd\menu_item($x, href: $x)], $x),
    'tabs' => static fn(string $x) => pd\tabs($x, $x, [$x => [$x, $x]], $x),
    'table' => static fn(string $x) => pd\table($x, ['a' => $x, 'b' => ['head' => $x, 'align' => $x, 'cell' => static fn() => $x]], [['a' => $x], (object) ['a' => $x]]),
    'field' => static fn(string $x) => pd\field($x, $x, pd\html('<i></i>'), $x, $x),
    'head' => static fn(string $x) => pd\head($x),
    'link' => static fn(string $x) => pd\link($x, $x, external: true),
    'textarea' => static fn(string $x) => pd\textarea($x, $x, $x, $x, $x, placeholder: $x),
    'checkbox' => static fn(string $x) => pd\checkbox($x, $x, $x, true, $x, $x, $x, $x, $x),
    'toggle' => static fn(string $x) => pd\toggle($x, $x, $x, true, $x, $x),
    'checkboxes' => static fn(string $x) => pd\checkboxes($x, $x, [$x => $x, 'b' => ['label' => $x, 'help' => $x]], [$x], $x, $x),
    'radios' => static fn(string $x) => pd\radios($x, $x, [$x => $x], $x, $x),
    'choices' => static fn(string $x) => pd\choices($x, $x, [$x => ['title' => $x, 'text' => $x, 'icon' => $x]], $x, $x),
    'file' => static fn(string $x) => pd\file($x, $x, $x, $x, $x, error: $x),
    'alert' => static fn(string $x) => pd\alert($x, $x, $x, $x, true, true, $x),
    'toast' => static fn(string $x) => pd\toast($x, $x, $x),
    'drawer' => static fn(string $x) => pd\drawer($x, $x, $x, $x, $x, form: ['action' => $x]),
    'popover' => static fn(string $x) => pd\popover($x, $x, $x, $x, $x, $x, $x),
    'accordion' => static fn(string $x) => pd\accordion([$x => $x], $x, $x),
    'breadcrumb' => static fn(string $x) => pd\breadcrumb([$x => $x, "$x." => null], $x),
    'pagination' => static fn(string $x) => pd\pagination(5, 400, static fn(int $p) => "$x$p", noun: $x, label: $x),
    'nav' => static fn(string $x) => pd\nav([$x => $x, "$x." => [pd\nav_card($x, $x, $x, $x)]], $x, $x),
    'sidebar' => static fn(string $x) => pd\shell(pd\sidebar([$x => [pd\sidebar_item($x, $x, $x, true, $x)]], $x, $x, $x, $x), [pd\top_bar(pd\sidebar_button($x, $x), $x), $x]),
    'empty_state' => static fn(string $x) => pd\empty_state($x, $x, $x, null),
    'skeleton and spinner' => static fn(string $x) => pd\text([pd\skeleton(...['title' => $x]), pd\spinner($x)]),
    'progress' => static fn(string $x) => pd\progress($x, 40, title: $x),
    'avatar' => static fn(string $x) => pd\avatar($x, $x, $x, $x),
    'avatars' => static fn(string $x) => pd\avatars([$x, $x, $x], 2, $x),
    'loader' => static fn(string $x) => pd\loader('ring', $x, 40, $x, true, LOADERS),
    'loading_screen' => static fn(string $x) => pd\loading_screen('bar', $x, $x, LOADING),
    'input_group' => static fn(string $x) => pd\input_group($x, $x, $x, $x, $x, pd\button($x), $x, $x, placeholder: $x),
    'number_field' => static fn(string $x) => pd\number_field($x, $x, $x, 1, 9, 1, $x, $x, $x, decrease: $x, increase: $x, title: $x, class: $x),
    'otp_field' => static fn(string $x) => pd\otp_field($x, $x, $x, 6, 3, $x, $x, $x, title: $x, class: $x),
    'slider' => static fn(string $x) => pd\slider($x, [$x, $x], $x, thumbLabels: [$x, $x], title: $x, class: $x),
    'toggle_button' => static fn(string $x) => pd\toggle_button($x, true, $x, $x, $x, $x, title: $x),
    'toggle_group' => static fn(string $x) => pd\toggle_group($x, [pd\toggle_button($x)], true, $x, title: $x),
    'button_group' => static fn(string $x) => pd\button_group($x, [pd\button($x)], $x, title: $x),
    'combobox' => static fn(string $x) => pd\combobox($x, [$x, ['label' => $x, 'note' => $x]], $x, $x, $x, server: true, status: $x, empty: $x, error: $x, help: $x),
    'combobox with chips' => static fn(string $x) => pd\combobox($x, [$x => $x, 'b' => ['label' => $x, 'note' => $x]], $x, [$x], $x, true, help: $x),
    'autocomplete' => static fn(string $x) => pd\autocomplete($x, [$x], $x, $x, $x, true, $x, $x),
    'calendar' => static fn(string $x) => pd\calendar($x, ['from' => $x, 'to' => $x], 'range', $x, $x, $x, [$x], label: $x, title: $x),
    'date_picker' => static fn(string $x) => pd\date_picker($x, $x, $x, $x, $x, $x, error: $x, help: $x),
    'date_range_picker' => static fn(string $x) => pd\date_range_picker($x, $x, ['from' => $x], $x, error: $x, help: $x),
    'time_field' => static fn(string $x) => pd\time_field($x, $x, $x, $x, $x, $x),
    'form' => static fn(string $x) => pd\form([$x, pd\form_actions($x)], $x, title: $x),
    'file_item' => static fn(string $x) => pd\file_item('a.pdf', 10, $x, null, null, true, $x, class: $x),
    'file_item, on its way' => static fn(string $x) => pd\file_item($x === "\x80\"><script>alert(1)</script>" ? str_repeat('b', 30) : $x . str_repeat('a', 30), 10, $x, 40, null, true),
    'color_picker' => static fn(string $x) => pd\color_picker($x, $x, ['#fff' => $x, $x => $x], $x, false, $x),
    'carousel' => static fn(string $x) => pd\carousel($x, [['src' => $x, 'alt' => $x], $x], true, 5, 0, true, title: $x),
    'gallery' => static fn(string $x) => pd\gallery($x, [['src' => $x, 'alt' => $x, 'caption' => $x, 'name' => $x], ['src' => $x, 'alt' => $x, 'type' => 'video', 'poster' => $x]], 1, $x, $x),
    'lightbox' => static fn(string $x) => pd\lightbox($x, [['src' => $x, 'alt' => $x, 'caption' => $x, 'name' => $x, 'poster' => $x]], $x, true),
    'file_preview' => static fn(string $x) => pd\text([pd\file_preview($x, $x, null, 10), pd\file_preview("$x.txt", $x, text: $x), pd\file_preview("$x.md", $x), pd\file_preview("$x.png", $x), pd\file_preview("$x.pdf", $x)]),
    'image_compare' => static fn(string $x) => pd\image_compare(['src' => $x, 'alt' => $x, 'label' => $x], ['src' => $x, 'alt' => $x, 'label' => $x], 50, $x, $x, title: $x),
    'code_block' => static fn(string $x) => pd\code_block($x, "$x\n$x", tones: static fn() => $x, title: $x),
    'diff_view' => static fn(string $x) => pd\diff_view($x, $x, $x, $x, title: $x),
    'description_list' => static fn(string $x) => pd\description_list([$x => $x, 'b' => ''], 2, title: $x),
    'stat' => static fn(string $x) => pd\stat($x, $x, $x, -3, false, $x, $x, $x, title: $x),
    'tag_item' => static fn(string $x) => pd\tag_list([pd\tag_item($x, true, $x, $x, $x, $x, title: $x)], title: $x),
    'timeline' => static fn(string $x) => pd\timeline([pd\timeline_item($x, $x, $x, $x, $x, class: $x)]),
    'tree' => static fn(string $x) => pd\tree($x, [['id' => $x, 'label' => $x, 'note' => $x, 'icon' => $x, 'children' => [['id' => 'b', 'label' => $x]]]], $x, [$x]),
    'chart' => static fn(string $x) => pd\chart($x, $x, [['x' => $x, 'a' => 1]], 'x', ['a' => $x], suffix: $x, title: $x),
    'donut_chart' => static fn(string $x) => pd\donut_chart($x, [$x => 1, 'b' => 2], $x, $x, title: $x),
    'rank_bars' => static fn(string $x) => pd\rank_bars($x, [$x => 2, 'b' => 1], 1, $x, title: $x),
    'sparkline' => static fn(string $x) => pd\sparkline($x, [1, 2], title: $x),
    'meter' => static fn(string $x) => pd\meter($x, 5, tone: $x, valueText: $x, title: $x),
    'heatmap' => static fn(string $x) => pd\heatmap($x, [$x => 2], $x, unit: [$x, $x], locale: $x, title: $x),
    'data_table' => static fn(string $x) => pd\data_table($x, ['id' => $x, 'b' => ['head' => $x, 'align' => $x, 'sort' => static fn() => $x, 'cell' => static fn() => $x], 'c' => ['head' => $x, 'href' => $x, 'sorted' => $x]], [['id' => $x]], name: $x, chosen: [$x], detail: static fn() => $x, noun: $x, empty: $x, title: $x),
];
foreach (glob(__DIR__ . '/play/*.php') ?: [] as $file) {
    $parts += require $file;
}
foreach ($parts as $name => $make) {
    $clean = $seen((string) $make('plain'));
    $wrong = [];
    foreach ($ATTACKS as $x) {
        $now = $seen((string) $make($x));
        if ($now['tags'] !== $clean['tags']) {
            $wrong[] = "$x made other tags";
        }
        foreach ($now['attrs'] as $a) {
            if (str_starts_with($a, 'on') || $a === 'autofocus') {
                $wrong[] = "$x made the attribute $a";
            }
        }
    }
    $ok(!$wrong, "$name keeps text as text", implode('; ', $wrong));
}
foreach (['javascript:alert(1)', "java\nscript:alert(1)", " \x01javascript:alert(1)", 'JaVaScRiPt:alert(1)', 'data:text/html,<script>alert(1)</script>', 'vbscript:x', "javascript\t:alert(1)", 'blob:x', 'javascript&colon;alert(1)'] as $x) {
    $href = Dom::parse((string) pd\button('Go', href: $x))->getElementsByTagName('a')->item(0)->getAttribute('href');
    $bare = strtolower(preg_replace('/[\x00-\x20]+/', '', $href));
    $ok(!preg_match('/^(javascript|data|vbscript|blob):/', $bare), 'an address is not a script: ' . json_encode($x), $href);
}
foreach (['/orders?page=2#x', 'https://example.com/a?b=c&d=e', 'mailto:ana@example.com', '#top', '?q=a:b', 'a/b:c', '//example.com', 'tel:+62215550100', './', ''] as $x) {
    $href = Dom::parse((string) pd\button('Go', href: $x))->getElementsByTagName('a')->item(0)->getAttribute('href');
    $ok($href === $x, 'a good address stays: ' . json_encode($x), $href);
}
foreach (['onclick', 'ONCLICK', 'srcdoc', 'a b', 'x"y', 'a>b', '', '0', "a\n"] as $name) {
    try {
        $made = pd\attrs([$name => 'x']);
        $ok(false, 'this is no attribute: ' . json_encode($name), $made);
    } catch (InvalidArgumentException) {
        $ok(true, 'this is no attribute: ' . json_encode($name));
    }
}
$ok(!str_contains((string) pd\input('p', 'Password', 'secret', type: 'password'), 'secret'), 'a password does not go back to the page');
$ok((string) pd\text([1, null, false, 'a', pd\html('<b>')]) === '1a<b>', 'null and false are nothing, a list is joined');
$ok((string) pd\text(function () { ?><i>x</i><?php return '<'; }) === '<i>x</i>&lt;', 'what a function prints is HTML, what it gives back is text');
$level = ob_get_level();
try {
    pd\text(static function () { echo 'half'; throw new RuntimeException('stop'); });
} catch (RuntimeException) {
}
$ok(ob_get_level() === $level, 'an error in a body leaves no open buffer');
$ok(str_contains((string) pd\button('Go', class: 'mine'), 'class="pd-button mine"'), 'your class comes after ours');
$ok(str_contains((string) pd\input('a', 'A', error: 'No', help: 'H'), 'aria-describedby="a-help a-error"'), 'help and error are tied to the field');
$ok(!str_contains((string) pd\input('a', 'A', wrong: 'No'), 'aria-'), 'words for later do not make a field wrong');
$ok((string) pd\select('n', ['0' => 'None', '1' => 'One'], value: null) === '<select class="pd-select" id="n" name="n"><option value="0">None</option><option value="1">One</option></select>', '0 is not chosen when nothing is', (string) pd\select('n', ['0' => 'None', '1' => 'One'], value: null));
$ok(str_contains((string) pd\select('n', ['0' => 'None'], value: 0), 'value="0" selected'), '0 can be chosen');
foreach (['../../cli/package', 'ring/../ring', "ring\n", 'RING', ''] as $x) {
    foreach (['loading screen' => static fn() => pd\loading_screen($x, from: LOADING), 'loader' => static fn() => pd\loader($x, from: LOADERS), 'drawing' => static fn() => pd\drawing($x, LOADERS)] as $name => $make) {
        try {
            $made = (string) $make();
            $ok(false, "$name takes only a name: " . json_encode($x), $made);
        } catch (InvalidArgumentException) {
            $ok(true, "$name takes only a name: " . json_encode($x));
        }
    }
}
foreach (['1px;background:url(//x)', 'calc(1px)', '', "1px\n"] as $x) {
    try {
        $ok(false, 'this is no size: ' . json_encode($x), (string) pd\skeleton($x));
    } catch (InvalidArgumentException) {
        $ok(true, 'this is no size: ' . json_encode($x));
    }
}
$list = static fn(int $p, int $n) => implode(' ', array_map(static fn($x) => $x ?? '.', pd\page_list($p, $n)));
$ok($list(1, 1) === '1' && $list(4, 12) === '1 2 3 4 5 . 12' && $list(6, 12) === '1 . 5 6 7 . 12' && $list(9, 12) === '1 . 8 9 10 11 12', 'pages are the first, the last and those beside this one', $list(4, 12));
$pages = static fn(int $p, int $n) => Dom::parse((string) pd\pagination($p, $n, static fn($p) => "?page=$p", noun: 'orders'));
$ok(str_contains($pages(99, 30)->textContent, "26\u{2013}30 of 30 orders"), 'a page past the end is the last one', $pages(99, 30)->textContent);
$ok(str_contains($pages(1, 0)->textContent, 'No orders') && str_contains($pages(1, 1)->textContent, 'of 1 order'), 'none and one have their own words');
$ok($pages(1, 30)->getElementsByTagName('button')->length === 1, 'the arrow back leads nowhere on the first page');
$ok(str_contains((string) pd\textarea('a', 'A', "\nx"), ">\n\nx</textarea>"), 'a first empty line stays');
$box = (string) pd\checkbox('papers', 'All', all: 'papers[]');
$ok(!str_contains($box, ' name=') && str_contains($box, 'data-all="papers[]"'), 'the box for all of them is not sent itself', $box);
$ok(str_contains((string) pd\avatar("\u{200b}<'Élodie ünal"), '>ÉÜ<'), 'initials are whole letters', (string) pd\avatar("\u{200b}<'Élodie ünal"));
$two = (string) pd\slider('Weight', [4, 18], 'weight', max: 30);
$ok(substr_count($two, 'name="weight[]"') === 2 && str_contains($two, '--pd-lo: 0.1333; --pd-hi: 0.6') && str_contains($two, "4 \u{2013} 18"), 'a pair is sent as a list and drawn from one to the other', $two);
$ok(str_contains((string) pd\number_field('n', 'N', 6, style: 'width: 1rem'), '<div class="pd-field" style="width: 1rem">'), 'a style goes to the field of a number');
$ok(str_contains((string) pd\alert_dialog('a', 'A', 'B', 'Go'), 'closedby="closerequest"') && str_contains((string) pd\alert_dialog('a', 'A', 'B', 'Go'), 'method="dialog"'), 'an alert dialog is not closed by a press beside it');
$ok((string) pd\kbd('Esc') === '<kbd class="pd-kbd">Esc</kbd>', 'one key needs no group', (string) pd\kbd('Esc'));
$ok(pd\hex_colour(' ABC ') === '#aabbcc' && pd\hex_colour('12345') === null && pd\hex_colour('#fff;x:y') === null, 'a colour is three or six digits');
$ok(pd\file_size(999) === '999 B' && pd\file_size(96_000) === '96 KB' && pd\file_size(2_410_000) === '2.4 MB', 'bytes as people read them');
$ok(!str_contains((string) pd\date_picker('d', 'D', 'tomorrow'), 'value='), 'what is not a day does not stand in a date field');
$ok(str_contains((string) pd\combobox('p', ['A', 'B'], multiple: true, value: ['B']), '<option value="B" selected>B</option>'), 'a list of texts sends the texts');
$saving = (string) pd\save_bar('saving');
$ok(str_contains($saving, 'aria-busy="true"') && str_contains($saving, ' disabled') && str_contains((string) pd\save_bar(), 'data-state="clean"') && !str_contains((string) pd\save_bar(watch: true), 'data-state'), 'a save bar waits, and one that watches a form shows without script', $saving);
$columns = (string) pd\column_chooser('c', [['id' => 'a', 'label' => 'A', 'locked' => true], ['id' => 'b', 'label' => 'B', 'hidden' => true]], name: 'columns[]');
$ok(substr_count($columns, 'type="hidden" name="columns[]" value="a"') === 1 && substr_count($columns, 'checked') === 1, 'a locked column is still sent', $columns);
foreach (['javascript:alert(1)', 'data:text/html,x', "java\nscript:x", 'vbscript:x'] as $x) {
    $ok(pd\source($x) === '#', 'a source is not a page that runs: ' . json_encode($x), pd\source($x));
}
$ok(pd\source('data:image/svg+xml,%3Csvg%3E') !== '#' && pd\source('/a.pdf') === '/a.pdf', 'a picture may be written into its address');
$ok(pd\file_kind('a.PDF') === 'pdf' && pd\file_kind('a.bin', 'text/html') === 'text' && pd\file_kind('a.txt', 'application/zip') === 'other', 'the media type wins over the name');
foreach (['red;background:url(//x)', 'url(x)', "red\n"] as $x) {
    try {
        $ok(false, 'this is no colour of a chart: ' . json_encode($x), (string) pd\sparkline('a', [1, 2], $x));
    } catch (InvalidArgumentException) {
        $ok(true, 'this is no colour of a chart: ' . json_encode($x));
    }
}
$ranks = (string) pd\rank_bars('r', ['a' => 1, 'b' => 9, 'c' => 5, 'd' => 2], 2);
$ok(str_contains($ranks, '<li data-other><span class="pd-rank-head"><span>Other</span><b>3</b>') && strpos($ranks, '>b<') < strpos($ranks, '>c<'), 'the largest come first and the rest is one line', $ranks);
$ok(str_contains((string) pd\meter('m', 1240, max: 2000), '--pd-value:62') && str_contains((string) pd\meter('m', 5, 0, 0), '--pd-value:100'), 'a meter counts from its ends');
$ok(str_contains((string) pd\description_list(['a' => null]), '<dd></dd>'), 'an empty value leaves the place for the dash');
$table = (string) pd\data_table('t', ['id' => ['head' => 'Id', 'sort' => true]], [['id' => 'A1']], name: 'rows', chosen: ['A1'], size: 0);
$ok(str_contains($table, 'name="rows[]" value="A1" checked') && !str_contains($table, 'pd-pagination') && !str_contains($table, 'data-size="0"'), 'what is chosen is checked, and size 0 makes no pages', $table);
$notices = (string) pd\notification_list([['id' => 1, 'title' => 'Old', 'at' => '2026-11-01T09:00:00'], ['id' => 2, 'title' => 'New', 'at' => '2026-11-18T09:00:00', 'read' => true]], now: '2026-11-19T10:00:00');
$ok(strpos($notices, '>New<') < strpos($notices, '>Old<') && str_contains($notices, '>Yesterday<') && str_contains($notices, '>Sunday 1 November<') && str_contains($notices, '>1 unread<') && str_contains($notices, 'datetime="2026-11-18T09:00:00"'), 'notices stand newest first under their day', $notices);
$dock = (string) pd\upload_dock('d', [['id' => 'a', 'name' => 'a', 'status' => 'done']], ['cancel', 'remove']);
$ok(str_contains($dock, '>1 done<') && str_contains($dock, 'data-act="remove"') && !str_contains($dock, 'data-act="cancel"'), 'a finished job has no key to stop it', $dock);
$ok(str_contains((string) pd\chat_composer(value: "\nhi"), ">\n\nhi</textarea>"), 'a first new line in a message stays');
$plan = (string) pd\gantt('p', [['id' => 'a', 'name' => 'A', 'start' => '2027-01-08', 'end' => '2027-01-09']], today: '2027-01-08');
$ok(str_contains($plan, '--pd-at:7;--pd-len:2') && str_contains($plan, '--pd-days:16') && substr_count($plan, 'class="pd-gantt-day"') === 16, 'a bar lies by its days, with a week before and after', $plan);
$split = (string) pd\resizable([['body' => 'a', 'size' => 35], ['body' => 'b'], ['body' => 'c']]);
$ok(substr_count($split, '--pd-size:32.5') === 2 && substr_count($split, 'role="separator"') === 2, 'panels without a size share what is left', $split);
$lines = (string) pd\editable_table('t', ['a' => 'A'], [['id' => 1, 'a' => 'x', 'group' => 'gone']], groups: ['yard' => 'Yard']);
$ok(str_contains($lines, 'data-lane-name="Other"') && str_contains($lines, 'No rows'), 'a row of an unknown group is not left out', $lines);
echo PHP_VERSION, $bad ? " $bad FAILED" : ' everything holds', "\n";
exit($bad ? 1 : 0);
