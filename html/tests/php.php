<?php
// php.php: what paradise.php does with text that wants to be a script. Run it with PHP 8.2 and the newest one.
declare(strict_types=1);
error_reporting(E_ALL);
set_error_handler(static function (int $no, string $text, string $file, int $line) {
    throw new ErrorException($text, 0, $no, $file, $line);
});
require __DIR__ . '/../php/paradise.php';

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
];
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
    foreach (['loader' => static fn() => pd\loader($x, from: LOADERS), 'drawing' => static fn() => pd\drawing($x, LOADERS)] as $name => $make) {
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
echo PHP_VERSION, $bad ? " $bad FAILED" : ' everything holds', "\n";
exit($bad ? 1 : 0);
