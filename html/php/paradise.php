<?php
/**
 * Paradise UI for plain PHP 8.2 and up. One file, no packages:
 *
 *     require 'paradise.php';
 *     echo pd\button('Save', type: 'submit');
 *
 * Every text is escaped. Only what these functions made themselves, pd\html() and the output of a function you pass go in as
 * they are. More attributes are more arguments: pd\button('Save', id: 'save', name: 'go'), or ...['data-id' => 5].
 */
declare(strict_types=1);

namespace pd;

use InvalidArgumentException;
use Stringable;

/** HTML that is safe already. */
final class Html implements Stringable
{
    public function __construct(private readonly string $text) {}

    public function __toString(): string
    {
        return $this->text;
    }
}

/** Says that this text is HTML and safe. Never give it something a person typed. */
function html(string $text): Html
{
    return new Html($text);
}

/** What goes between two tags: text is escaped, a list is joined, a function may print or return. */
function text(mixed $what): string
{
    if ($what === null || $what === false) {
        return '';
    }
    if ($what instanceof Html) {
        return (string) $what;
    }
    if (is_array($what)) {
        return implode('', array_map(text(...), $what));
    }
    if ($what instanceof \Closure) {
        ob_start();
        try {
            $back = $what();
        } finally {
            $printed = (string) ob_get_clean();
        }
        return $printed . text($back);
    }
    return htmlspecialchars((string) $what, ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML5, 'UTF-8');
}

/** An address that can't run a script: http, https, mail, phone, or a place on this site. Anything else becomes "#". */
function address(string $to): string
{
    // A browser leaves out spaces and control characters before it reads what kind of address it is.
    $bare = (string) preg_replace('/[\x00-\x20\x7f]+/', '', $to);
    if (preg_match('~^([^/?#:]*):~', $bare, $m) && !preg_match('/^(https?|mailto|tel|sms)$/i', $m[1])) {
        return '#';
    }
    return $to;
}

/**
 * Attributes of a tag. null and false leave one out, true writes only its name, a list is joined with spaces.
 *
 * @param array<int|string, mixed> $all
 */
function attrs(array $all): string
{
    $out = '';
    foreach ($all as $name => $value) {
        if ($value === null || $value === false) {
            continue;
        }
        $name = (string) $name;
        if (!preg_match('/^[a-z_:@][\w:.@-]*$/iD', $name) || preg_match('/^(on|srcdoc$)/i', $name)) {
            throw new InvalidArgumentException("\"$name\" can't be an attribute here. Scripts belong in a file of their own.");
        }
        if ($value === true) {
            $out .= " $name";
            continue;
        }
        $value = is_array($value) ? implode(' ', array_filter($value)) : (string) $value;
        if (preg_match('/^(href|src|action|formaction|poster|cite|data|xlink:href)$/i', $name)) {
            $value = address($value);
        }
        $out .= " $name=\"" . text($value) . '"';
    }
    return $out;
}

/** A tag with what is in it. @param array<int|string, mixed> $attrs */
function tag(string $name, array $attrs, mixed $inside = null): Html
{
    return new Html("<$name" . attrs($attrs) . '>' . text($inside) . "</$name>");
}

/** Puts the class of a part before a class of yours. @param array<int|string, mixed> $attrs @return array<int|string, mixed> */
function with_class(string $class, array $attrs): array
{
    $attrs['class'] = trim($class . ' ' . (is_array($attrs['class'] ?? '') ? implode(' ', $attrs['class']) : $attrs['class'] ?? ''));
    return $attrs;
}

/** An id that is the same on every load. */
function id_of(string $name): string
{
    return trim((string) preg_replace('/[^a-z0-9]+/i', '-', $name), '-') ?: 'field';
}

/** The lines for <head>. $path is where paradise.css and paradise.js lie, as the browser asks for them. */
function head(string $path = 'paradise'): Html
{
    return new Html(
        '<link' . attrs(['rel' => 'stylesheet', 'href' => "$path/paradise.css"]) . '><script' . attrs(['src' => "$path/paradise.js"]) . '></script>',
    );
}

/** A picture from the list that comes with the stylesheet. Words beside it say what it means, so it is silent. */
function icon(string $name, mixed ...$attrs): Html
{
    return tag('span', ['data-icon' => $name, 'aria-hidden' => 'true'] + with_class('pd-icon', $attrs));
}

/**
 * A button, or a link that looks like one when it has an href. One default button on a screen; the others step back.
 *
 * @param 'default'|'secondary'|'outline'|'ghost'|'destructive'|'link' $variant
 * @param 'sm'|'default'|'lg'|'icon-sm'|'icon'|'icon-lg' $size
 */
function button(
    mixed $text,
    string $variant = 'default',
    string $size = 'default',
    ?string $icon = null,
    bool $loading = false,
    mixed ...$attrs,
): Html {
    $attrs = with_class('pd-button', $attrs) + [
        'data-variant' => $variant === 'default' ? null : $variant,
        'data-size' => $size === 'default' ? null : $size,
        'aria-busy' => $loading ? 'true' : null,
    ];
    $inside = [$icon === null ? null : icon($icon), $text];
    return isset($attrs['href']) ? tag('a', $attrs, $inside) : tag('button', $attrs + ['type' => 'button'], $inside);
}

/** A button that is only a picture. $label is what a screen reader says. */
function icon_button(string $label, string $icon, string $variant = 'ghost', string $size = 'icon', mixed ...$attrs): Html
{
    return button(null, $variant, $size, $icon, false, ...$attrs + ['aria-label' => $label]);
}

/** Label, control, help and error of one question. input() and select() make it when they get a label. */
function field(string $id, string $label, Html $control, ?string $help = null, ?string $error = null, bool $optional = false, bool $reserve = false, ?string $wrong = null): Html
{
    return tag('div', ['class' => 'pd-field'], [
        tag('label', ['class' => 'pd-label', 'for' => $id], [$label, $optional ? new Html(' <span class="pd-optional">(optional)</span>') : null]),
        $control,
        $help === null ? null : tag('p', ['class' => 'pd-help', 'id' => "$id-help"], $help),
        tag('p', ['class' => 'pd-error', 'id' => "$id-error", 'data-reserve' => $reserve], $error ?? $wrong),
    ]);
}

/** What input() and select() share. @param array<int|string, mixed> $attrs @return array<int|string, mixed> */
function control(string $class, string $name, string $id, ?string $help, ?string $error, array $attrs): array
{
    $tied = array_filter([$help === null ? null : "$id-help", $error === null ? null : "$id-error"]);
    return with_class($class, $attrs) + [
        'id' => $id,
        'name' => $name,
        'aria-invalid' => $error === null ? null : 'true',
        'aria-describedby' => $tied ?: null,
    ];
}

/**
 * A line to type in. With $error it is marked as wrong and says why. $wrong is what it says when the browser finds the mistake
 * before anything is sent; without it the browser's own words stand there.
 */
function input(
    string $name,
    ?string $label = null,
    string|int|float|null $value = null,
    ?string $error = null,
    ?string $help = null,
    bool $optional = false,
    bool $reserve = false,
    string $type = 'text',
    ?string $id = null,
    ?string $wrong = null,
    mixed ...$attrs,
): Html {
    $id ??= id_of($name);
    // A password never goes back to the page.
    $value = in_array($type, ['password', 'file'], true) ? null : $value;
    $control = new Html('<input' . attrs(control('pd-input', $name, $id, $help, $error, $attrs) + ['type' => $type, 'value' => $value]) . '>');
    return $label === null ? $control : field($id, $label, $control, $help, $error, $optional, $reserve, $wrong);
}

/**
 * One of several.
 *
 * @param array<int|string, string|array{label: string, note?: string, disabled?: bool}|array<int|string, string>> $options
 *        value => label, value => [label, note, disabled], or name of a group => [value => label]
 */
function select(
    string $name,
    array $options,
    ?string $label = null,
    string|int|null $value = null,
    ?string $placeholder = null,
    ?string $error = null,
    ?string $help = null,
    bool $optional = false,
    bool $reserve = false,
    string $size = 'default',
    ?string $id = null,
    ?string $wrong = null,
    mixed ...$attrs,
): Html {
    $id ??= id_of($name);
    $chosen = $value === null ? null : (string) $value;
    $lines = static function (array $options) use (&$lines, $chosen): array {
        $out = [];
        foreach ($options as $v => $o) {
            if (is_array($o) && !isset($o['label'])) {
                $out[] = tag('optgroup', ['label' => (string) $v], $lines($o));
                continue;
            }
            $o = is_array($o) ? $o : ['label' => $o];
            $out[] = tag('option', [
                'value' => (string) $v,
                'selected' => (string) $v === $chosen,
                'disabled' => $o['disabled'] ?? false,
                'data-note' => $o['note'] ?? null,
            ], $o['label']);
        }
        return $out;
    };
    $first = $placeholder === null
        ? null
        : tag('option', ['value' => '', 'disabled' => true, 'selected' => $chosen === null || $chosen === '', 'hidden' => true], $placeholder);
    $control = tag(
        'select',
        control('pd-select', $name, $id, $help, $error, $attrs) + ['data-size' => $size === 'default' ? null : $size],
        [$first, ...$lines($options)],
    );
    return $label === null ? $control : field($id, $label, $control, $help, $error, $optional, $reserve, $wrong);
}

/** A short state. $dot puts the colour in a point, so the word is not alone in telling. */
function badge(mixed $text, string $variant = 'neutral', bool $dot = false, mixed ...$attrs): Html
{
    return tag('span', with_class('pd-badge', $attrs) + ['data-variant' => $variant === 'neutral' ? null : $variant, 'data-dot' => $dot], $text);
}

/** One subject on its own ground. $flush lets a table run from edge to edge. $as is "form" when the card is one. */
function card(
    ?string $title = null,
    mixed $body = null,
    ?string $text = null,
    mixed $actions = null,
    mixed $footer = null,
    bool $flush = false,
    string $as = 'section',
    mixed ...$attrs,
): Html {
    if (!in_array($as, ['section', 'form', 'div', 'article', 'aside'], true)) {
        throw new InvalidArgumentException("A card can't be a <$as>.");
    }
    return tag($as, with_class('pd-card', $attrs), [
        $title === null ? null : tag('header', ['class' => 'pd-card-header'], [
            tag('h2', ['class' => 'pd-card-title'], $title),
            $text === null ? null : tag('p', ['class' => 'pd-card-text'], $text),
            $actions === null ? null : tag('div', ['class' => 'pd-card-action'], $actions),
        ]),
        $body === null ? null : ($flush ? $body : tag('div', ['class' => 'pd-card-body'], $body)),
        $footer === null ? null : tag('footer', ['class' => 'pd-card-footer'], $footer),
    ]);
}

/**
 * A dialog. Open it with button('...', commandfor: $id, command: 'show-modal'). $form makes a form round it: its attributes,
 * such as ['method' => 'post']. $open shows it at once, for a form that comes back with errors.
 *
 * @param array<int|string, mixed>|null $form
 */
function dialog(
    string $id,
    string $title,
    mixed $body = null,
    ?string $text = null,
    mixed $footer = null,
    ?array $form = null,
    bool $open = false,
    string $size = 'default',
    string $closeLabel = 'Close',
    mixed ...$attrs,
): Html {
    $inside = [
        tag('div', ['class' => 'pd-dialog-header'], [
            tag('h2', ['class' => 'pd-dialog-title', 'id' => "$id-title"], $title),
            $text === null ? null : tag('p', ['class' => 'pd-dialog-text', 'id' => "$id-text"], $text),
        ]),
        $body === null ? null : tag('div', ['class' => 'pd-dialog-body'], $body),
        $footer === null ? null : tag('div', ['class' => 'pd-dialog-footer'], $footer),
    ];
    return tag('dialog', with_class('pd-dialog', $attrs) + [
        'id' => $id,
        'closedby' => 'any',
        'aria-labelledby' => "$id-title",
        'aria-describedby' => $text === null ? null : "$id-text",
        'data-size' => $size === 'default' ? null : $size,
        'data-open' => $open,
    ], [
        $form === null ? $inside : tag('form', $form, $inside),
        icon_button($closeLabel, 'x', size: 'icon-sm', class: 'pd-dialog-close', commandfor: $id, command: 'close'),
    ]);
}

/** Closes the dialog it is in. */
function dialog_close(string $id, string $text = 'Cancel', string $variant = 'outline', mixed ...$attrs): Html
{
    return button($text, $variant, 'default', null, false, ...$attrs + ['commandfor' => $id, 'command' => 'close']);
}

/**
 * A button and its menu. $items is a list of menu_item() and menu_line().
 *
 * @param 'start'|'center'|'end' $align
 */
function menu(string $id, mixed $label, array $items, string $align = 'end', string $variant = 'outline', mixed ...$attrs): Html
{
    return new Html(
        button($label, $variant, ...$attrs + ['id' => "$id-button", 'popovertarget' => $id, 'aria-haspopup' => 'menu', 'aria-expanded' => 'false'])
        . tag('div', [
            'class' => 'pd-menu',
            'id' => $id,
            'popover' => true,
            'role' => 'menu',
            'tabindex' => '-1',
            'aria-labelledby' => "$id-button",
            'data-align' => $align === 'end' ? null : $align,
        ], $items),
    );
}

function menu_item(mixed $text, ?string $icon = null, ?string $keys = null, bool $danger = false, mixed ...$attrs): Html
{
    $attrs = with_class('pd-menu-item', $attrs) + [
        'role' => isset($attrs['aria-checked']) ? 'menuitemcheckbox' : 'menuitem',
        'tabindex' => '-1',
        'data-variant' => $danger ? 'destructive' : null,
    ];
    $inside = [$icon === null ? null : icon($icon), $text, $keys === null ? null : tag('kbd', ['class' => 'pd-menu-keys'], $keys)];
    return isset($attrs['href']) ? tag('a', $attrs, $inside) : tag('button', $attrs + ['type' => 'button'], $inside);
}

function menu_line(): Html
{
    return new Html('<hr class="pd-menu-line" role="separator">');
}

/**
 * Tabs with their panels: tabs('orders', 'Which orders', ['all' => ['All', $table], 'late' => ['Late', $other]]).
 *
 * @param array<string, array{0: mixed, 1: mixed}> $tabs
 */
function tabs(string $id, string $label, array $tabs, ?string $selected = null, mixed ...$attrs): Html
{
    $selected ??= (string) array_key_first($tabs);
    $list = $panels = [];
    foreach ($tabs as $key => [$name, $panel]) {
        $now = (string) $key === $selected;
        $list[] = tag('button', [
            'class' => 'pd-tab',
            'type' => 'button',
            'role' => 'tab',
            'id' => "$id-$key-tab",
            'aria-controls' => "$id-$key",
            'aria-selected' => $now ? 'true' : 'false',
            'tabindex' => $now ? '0' : '-1',
        ], $name);
        $panels[] = tag('div', [
            'class' => 'pd-tab-panel',
            'role' => 'tabpanel',
            'id' => "$id-$key",
            'aria-labelledby' => "$id-$key-tab",
            'tabindex' => '0',
            'hidden' => !$now,
        ], $panel);
    }
    return tag('div', with_class('pd-tabs', $attrs), [
        tag('div', ['class' => 'pd-tabs-bar'], tag('div', ['class' => 'pd-tabs-list', 'role' => 'tablist', 'aria-label' => $label], $list)),
        $panels,
    ]);
}

/**
 * A table. A column is its name, or ['head' => name, 'align' => 'end', 'cell' => fn ($row) => ...].
 *
 * @param array<string, string|array{head: string, align?: string, cell?: callable}> $columns
 * @param iterable<array<string, mixed>|object> $rows
 */
function table(string $label, array $columns, iterable $rows, mixed ...$attrs): Html
{
    $columns = array_map(static fn($c) => is_array($c) ? $c : ['head' => $c], $columns);
    $body = [];
    foreach ($rows as $row) {
        $cells = [];
        foreach ($columns as $key => $c) {
            $what = isset($c['cell']) ? $c['cell']($row) : (is_array($row) ? $row[$key] ?? null : $row->$key ?? null);
            $inside = text($what);
            $cells[] = tag('td', ['data-align' => $c['align'] ?? null, 'data-nowrap' => one_piece($inside)], new Html($inside));
        }
        $body[] = tag('tr', [], $cells);
    }
    $head = array_map(static fn($c) => tag('th', ['scope' => 'col', 'data-align' => $c['align'] ?? null], $c['head']), array_values($columns));
    return tag('div', with_class('pd-table-frame', $attrs), tag('div', ['class' => 'pd-table-box', 'role' => 'region', 'aria-label' => $label, 'tabindex' => '0'], [
        tag('table', ['class' => 'pd-table', 'aria-label' => $label], [
            tag('thead', [], tag('tr', [], $head)),
            tag('tbody', [], $body),
        ]),
    ]));
}

/** A number, a date or a code such as SO-1034 is read as one piece and stays in one line. */
function one_piece(string $html): bool
{
    $text = trim(html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
    return preg_match('/\d/', $text) === 1 && preg_match('/^.{0,' . (preg_match('/\s/', $text) ? 16 : 32) . '}$/us', $text) === 1;
}
