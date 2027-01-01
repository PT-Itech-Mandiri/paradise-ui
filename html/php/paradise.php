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

/** A link in text. Nothing but words: a link that looks like a button is button(..., href: ...). */
function link(mixed $text, string $href, bool $quiet = false, bool $external = false, mixed ...$attrs): Html
{
    return tag('a', with_class('pd-link', $attrs) + [
        'href' => $href,
        'data-quiet' => $quiet,
        'target' => $external ? '_blank' : null,
        'rel' => $external ? 'noreferrer' : null,
    ], $text);
}

/** Several lines to type in. It grows with what is typed. */
function textarea(
    string $name,
    ?string $label = null,
    ?string $value = null,
    ?string $error = null,
    ?string $help = null,
    bool $optional = false,
    bool $reserve = false,
    int $rows = 3,
    ?string $id = null,
    ?string $wrong = null,
    mixed ...$attrs,
): Html {
    $id ??= id_of($name);
    // A browser leaves out the first line break after the tag, so one that was typed needs another before it.
    $text = $value !== null && str_starts_with($value, "\n") ? "\n$value" : $value;
    $control = tag('textarea', control('pd-textarea', $name, $id, $help, $error, $attrs) + ['rows' => $rows], $text);
    return $label === null ? $control : field($id, $label, $control, $help, $error, $optional, $reserve, $wrong);
}

/** A checkbox, a radio or a switch with its words. checkbox(), radio() and toggle() make it. @param array<int|string, mixed> $attrs */
function item(string $class, string $name, string $label, string|int $value, bool $checked, ?string $help, ?string $error, string $id, array $attrs): Html
{
    $type = $class === 'pd-radio' ? 'radio' : 'checkbox';
    $box = new Html('<input' . attrs(control($class, $name, $id, $help, $error, $attrs) + [
        'type' => $type,
        'role' => $class === 'pd-switch' ? 'switch' : null,
        'value' => $value,
        'checked' => $checked,
    ]) . '>');
    return tag('div', ['class' => 'pd-item'], [
        $box,
        tag('label', ['class' => 'pd-label', 'for' => $id], $label),
        $help === null ? null : tag('p', ['class' => 'pd-help', 'id' => "$id-help"], $help),
    ]);
}

/** Puts an error under something that has no label of its own over it. */
function with_error(Html $item, string $id, ?string $error, ?string $wrong): Html
{
    return $error === null && $wrong === null
        ? $item
        : tag('div', ['class' => 'pd-field'], [$item, tag('p', ['class' => 'pd-error', 'id' => "$id-error"], $error ?? $wrong)]);
}

/** Yes or no. Several that belong together: checkboxes(). all: 'papers[]' makes one that stands for all of that name. */
function checkbox(string $name, string $label, string|int $value = '1', bool $checked = false, ?string $help = null, ?string $error = null, ?string $wrong = null, ?string $all = null, ?string $id = null, mixed ...$attrs): Html
{
    $id ??= id_of($name) . ((string) $value === '1' ? '' : '-' . id_of((string) $value));
    return with_error(item('pd-checkbox', $name, $label, $value, $checked, $help, $error, $id, $attrs + ['data-all' => $all] + ($all === null ? [] : ['name' => null])), $id, $error, $wrong);
}

/** On or off at once. PHP has a word `switch` already, so here it is a toggle. */
function toggle(string $name, string $label, string|int $value = '1', bool $checked = false, ?string $help = null, ?string $error = null, ?string $wrong = null, ?string $id = null, mixed ...$attrs): Html
{
    $id ??= id_of($name);
    return with_error(item('pd-switch', $name, $label, $value, $checked, $help, $error, $id, $attrs), $id, $error, $wrong);
}

/**
 * Checkboxes or radios that answer one question. $options is value => label, or value => [label, help, disabled].
 *
 * @param array<int|string, string|array{label: string, help?: string, disabled?: bool}> $options
 * @param list<string|int> $chosen
 * @param array<int|string, mixed> $attrs
 */
function items(string $class, string $name, string $legend, array $options, array $chosen, ?string $error, ?string $wrong, array $attrs): Html
{
    $chosen = array_map(strval(...), $chosen);
    $id = id_of($name);
    $all = [];
    foreach ($options as $value => $o) {
        $o = is_array($o) ? $o : ['label' => $o];
        $own = ['disabled' => $o['disabled'] ?? false, 'aria-describedby' => $error === null ? null : "$id-error"];
        if (isset($o['help'])) {
            unset($own['aria-describedby']);
        }
        $one = item($class, $name, $o['label'], $value, in_array((string) $value, $chosen, true), $o['help'] ?? null, null, "$id-" . id_of((string) $value), $own + $attrs + ['aria-invalid' => $error === null ? null : 'true']);
        $all[] = $one;
    }
    return group($legend, tag('div', ['class' => 'pd-items'], $all), $id, $error, $wrong);
}

function group(string $legend, Html $inside, string $id, ?string $error, ?string $wrong): Html
{
    return tag('fieldset', ['class' => 'pd-field'], [
        tag('legend', ['class' => 'pd-legend'], tag('span', [], $legend)),
        $inside,
        tag('p', ['class' => 'pd-error', 'id' => "$id-error"], $error ?? $wrong),
    ]);
}

/** Any number of several. Write the name with [], so PHP gets a list. @param array<int|string, string|array{label: string, help?: string, disabled?: bool}> $options @param list<string|int> $values */
function checkboxes(string $name, string $legend, array $options, array $values = [], ?string $error = null, ?string $wrong = null, mixed ...$attrs): Html
{
    return items('pd-checkbox', $name, $legend, $options, $values, $error, $wrong, $attrs);
}

/** One of several, all in sight. @param array<int|string, string|array{label: string, help?: string, disabled?: bool}> $options */
function radios(string $name, string $legend, array $options, string|int|null $value = null, ?string $error = null, ?string $wrong = null, mixed ...$attrs): Html
{
    return items('pd-radio', $name, $legend, $options, $value === null ? [] : [$value], $error, $wrong, $attrs);
}

/**
 * One of two to four that need a line of explanation, each as a card.
 *
 * @param array<int|string, array{title: string, text?: string, icon?: string, disabled?: bool}> $options
 */
function choices(string $name, string $legend, array $options, string|int|null $value = null, ?string $error = null, ?string $wrong = null, mixed ...$attrs): Html
{
    $all = [];
    foreach ($options as $v => $o) {
        $all[] = tag('label', ['class' => 'pd-choice'], [
            isset($o['icon']) ? icon($o['icon']) : null,
            tag('span', ['class' => 'pd-choice-text'], [tag('span', ['class' => 'pd-choice-title'], $o['title']), $o['text'] ?? null]),
            new Html('<input' . attrs(with_class('pd-radio', $attrs) + [
                'type' => 'radio',
                'name' => $name,
                'value' => $v,
                'checked' => $value !== null && (string) $v === (string) $value,
                'disabled' => $o['disabled'] ?? false,
                'aria-invalid' => $error === null ? null : 'true',
            ]) . '>'),
        ]);
    }
    return group($legend, tag('div', ['class' => 'pd-choices'], $all), id_of($name), $error, $wrong);
}

/** Files, dropped or chosen. The form needs enctype="multipart/form-data". $max is in bytes; the server has to check it as well. */
function file(
    string $name,
    ?string $label = null,
    string $title = 'Drop files here, or choose them',
    ?string $note = null,
    ?string $accept = null,
    bool $multiple = false,
    ?int $max = null,
    ?string $error = null,
    ?string $wrong = null,
    ?string $id = null,
    mixed ...$attrs,
): Html {
    $id ??= id_of($name);
    return tag('div', ['class' => 'pd-field'], [
        $label === null ? null : tag('label', ['class' => 'pd-label', 'for' => $id], $label),
        tag('label', ['class' => 'pd-file'], [
            new Html('<input' . attrs($attrs + [
                'type' => 'file',
                'id' => $id,
                'name' => $name,
                'accept' => $accept,
                'multiple' => $multiple,
                'data-max-size' => $max,
                'aria-invalid' => $error === null ? null : 'true',
                'aria-describedby' => $error === null ? null : "$id-error",
            ]) . '>'),
            new Html('<span class="pd-icon" aria-hidden="true"></span>'),
            tag('span', ['class' => 'pd-file-title'], $title),
            $note === null ? null : tag('span', ['class' => 'pd-file-note'], $note),
        ]),
        tag('p', ['class' => 'pd-error', 'id' => "$id-error"], $error ?? $wrong),
    ]);
}

/**
 * News about the page itself. $dismiss gives it a cross. $banner runs from edge to edge.
 *
 * @param 'info'|'success'|'warning'|'destructive' $variant
 */
function alert(string $title, mixed $text = null, string $variant = 'info', mixed $action = null, bool $dismiss = false, bool $banner = false, string $dismissLabel = 'Dismiss', mixed ...$attrs): Html
{
    return tag('div', with_class('pd-alert', $attrs) + [
        'role' => $variant === 'destructive' ? 'alert' : 'status',
        'data-variant' => $variant === 'info' ? null : $variant,
        'data-banner' => $banner,
        'data-long' => $action !== null && length($title) > 28,
    ], [
        tag('div', ['class' => 'pd-alert-text'], [
            tag('p', ['class' => 'pd-alert-title'], $title),
            $text === null ? null : ($text instanceof Html ? $text : tag('p', [], $text)),
        ]),
        $action === null ? null : tag('div', ['class' => 'pd-actions'], $action),
        $dismiss ? icon_button($dismissLabel, 'x', ...['size' => 'icon-sm', 'data-pd-dismiss' => true]) : null,
    ]);
}

/** News that leaves by itself, for the page that comes after a form. Put it anywhere in the page. */
function toast(string $title, ?string $text = null, string $variant = 'success', ?int $time = null): Html
{
    return tag('div', ['data-pd-toast' => true, 'data-variant' => $variant, 'data-text' => $text, 'data-time' => $time, 'hidden' => true], $title);
}

/**
 * A panel from the side. Open it as a dialog: button('...', commandfor: $id, command: 'show-modal').
 *
 * @param 'right'|'left'|'bottom' $side
 * @param array<int|string, mixed>|null $form
 */
function drawer(
    string $id,
    string $title,
    mixed $body = null,
    ?string $text = null,
    mixed $footer = null,
    ?array $form = null,
    bool $open = false,
    string $side = 'right',
    string $closeLabel = 'Close',
    mixed ...$attrs,
): Html {
    $inside = [
        tag('div', ['class' => 'pd-drawer-header'], [
            tag('h2', ['class' => 'pd-dialog-title', 'id' => "$id-title"], $title),
            $text === null ? null : tag('p', ['class' => 'pd-drawer-text', 'id' => "$id-text"], $text),
        ]),
        $body === null ? null : tag('div', ['class' => 'pd-drawer-body'], $body),
        $footer === null ? null : tag('div', ['class' => 'pd-drawer-footer'], $footer),
    ];
    return tag('dialog', with_class('pd-drawer', $attrs) + [
        'id' => $id,
        'closedby' => 'any',
        'aria-labelledby' => "$id-title",
        'aria-describedby' => $text === null ? null : "$id-text",
        'data-side' => $side,
        'data-open' => $open,
    ], [
        $form === null ? $inside : tag('form', $form, $inside),
        icon_button($closeLabel, 'x', size: 'icon-sm', class: 'pd-dialog-close', commandfor: $id, command: 'close'),
    ]);
}

/**
 * A button and a small box beside it.
 *
 * @param 'start'|'center'|'end' $align
 * @param 'bottom'|'top' $side
 */
function popover(string $id, mixed $label, mixed $body, ?string $title = null, string $align = 'center', string $side = 'bottom', string $variant = 'outline', mixed ...$attrs): Html
{
    return new Html(
        button($label, $variant, ...$attrs + ['popovertarget' => $id, 'aria-haspopup' => 'dialog', 'aria-expanded' => 'false'])
        . tag('div', [
            'class' => 'pd-popover',
            'id' => $id,
            'popover' => true,
            'role' => 'dialog',
            'tabindex' => '-1',
            'aria-labelledby' => $title === null ? null : "$id-title",
            'data-align' => $align === 'end' ? null : $align,
            'data-side' => $side === 'bottom' ? null : $side,
        ], [
            $title === null ? null : tag('h3', ['class' => 'pd-popover-title', 'id' => "$id-title"], $title),
            $body instanceof Html ? $body : tag('div', ['class' => 'pd-popover-text'], $body),
        ]),
    );
}

/**
 * Questions that open. $one lets one be open at a time: give it a name that no other accordion on the page has.
 *
 * @param array<string, mixed> $items question => answer
 */
function accordion(array $items, ?string $one = null, ?string $open = null, mixed ...$attrs): Html
{
    $all = [];
    foreach ($items as $title => $body) {
        $all[] = tag('details', ['class' => 'pd-accordion-item', 'name' => $one, 'open' => (string) $title === $open], [
            tag('summary', ['class' => 'pd-accordion-trigger'], (string) $title),
            tag('div', ['class' => 'pd-accordion-content'], $body),
        ]);
    }
    return tag('div', with_class('pd-accordion', $attrs), $all);
}

/** Where this page is: breadcrumb(['Stock' => '/stock', 'Pipe' => '/stock/pipe', 'Seamless pipe 6 in' => null]). @param array<string, string|null> $steps */
function breadcrumb(array $steps, string $label = 'Breadcrumb', mixed ...$attrs): Html
{
    $last = array_key_last($steps);
    $all = [];
    foreach ($steps as $name => $href) {
        $name = (string) $name;
        $all[] = tag('li', ['data-short' => length($name) < 15], $name === (string) $last || $href === null
            ? tag('span', ['aria-current' => $name === (string) $last ? 'page' : null], $name)
            : link($name, $href, quiet: true));
    }
    return tag('nav', with_class('pd-breadcrumb', $attrs) + ['aria-label' => $label], tag('ol', [], $all));
}

/** First, last, and those beside the current page. null is a gap. Always as many places. @return list<int|null> */
function page_list(int $page, int $pages): array
{
    return match (true) {
        $pages <= 7 => range(1, max(1, $pages)),
        $page <= 4 => [1, 2, 3, 4, 5, null, $pages],
        $page >= $pages - 3 => [1, null, ...range($pages - 4, $pages)],
        default => [1, null, $page - 1, $page, $page + 1, null, $pages],
    };
}

/**
 * The numbers of the pages, and which rows this one shows.
 *
 * @param callable(int): string $link the address of a page, such as fn($p) => "?page=$p"
 */
function pagination(int $page, int $total, callable $link, int $size = 25, string $noun = 'rows', string $label = 'Pages', mixed ...$attrs): Html
{
    $pages = max(1, (int) ceil($total / $size));
    $page = max(1, min($page, $pages));
    $count = $total === 0
        ? "No $noun"
        : number_format(($page - 1) * $size + 1) . "\u{2013}" . number_format(min($page * $size, $total)) . ' of ' . number_format($total) . ' ' . ($total === 1 ? preg_replace('/s$/', '', $noun) : $noun);
    $arrow = static fn(string $name, string $icon, string $rel, int $to, bool $goes): Html => icon_button(
        $name,
        $icon,
        ...['size' => 'icon-sm', 'href' => $goes ? $link($to) : null, 'rel' => $goes ? $rel : null] + ($goes ? [] : ['aria-disabled' => 'true', 'type' => 'button']),
    );
    $numbers = array_map(static fn(?int $p) => $p === null
        ? new Html('<span class="pd-page-gap" aria-hidden="true">…</span>')
        : button((string) $p, 'ghost', 'sm', ...['class' => 'pd-page', 'href' => $link($p), 'aria-label' => "Page $p", 'aria-current' => $p === $page ? 'page' : null]), page_list($page, $pages));
    return tag('div', with_class('pd-pagination', $attrs), [
        tag('span', ['class' => 'pd-pagination-count'], $count),
        tag('nav', ['class' => 'pd-pages', 'aria-label' => $label], [
            $arrow('Previous page', 'chevron-left', 'prev', $page - 1, $page > 1),
            $numbers,
            tag('span', ['class' => 'pd-page-count'], "of $pages"),
            $arrow('Next page', 'chevron-right', 'next', $page + 1, $page < $pages),
        ]),
    ]);
}

/**
 * The first row of a site. An item is a name with its address, or a name with a list of nav_card().
 *
 * @param array<string, string|list<Html>> $items
 * @param string|null $current the address of this page
 */
function nav(array $items, ?string $current = null, string $label = 'Main', mixed ...$attrs): Html
{
    $all = [];
    foreach ($items as $name => $to) {
        $id = 'nav-' . id_of((string) $name);
        $all[] = tag('li', [], is_array($to)
            ? [
                tag('button', ['class' => 'pd-nav-link', 'type' => 'button', 'popovertarget' => $id, 'aria-expanded' => 'false'], (string) $name),
                tag('div', ['class' => 'pd-popover pd-nav-panel', 'id' => $id, 'popover' => true, 'data-align' => 'center'], tag('ul', ['class' => 'pd-nav-grid'], $to)),
            ]
            : tag('a', ['class' => 'pd-nav-link', 'href' => $to, 'aria-current' => $to === $current ? 'page' : null], (string) $name));
    }
    return tag('nav', with_class('pd-nav', $attrs) + ['aria-label' => $label], tag('ul', ['class' => 'pd-nav-list'], $all));
}

/** One link in the panel of a nav(). */
function nav_card(string $title, string $href, ?string $text = null, ?string $icon = null, mixed ...$attrs): Html
{
    return tag('li', [], tag('a', with_class('pd-nav-card', $attrs) + ['href' => $href], [
        $icon === null ? null : icon($icon),
        tag('span', [], [tag('span', ['class' => 'pd-nav-title'], $title), $text === null ? null : tag('span', ['class' => 'pd-nav-text'], $text)]),
    ]));
}

/** A page with its sidebar. In $page goes a top_bar() with a sidebar_button(), and the rest. */
function shell(Html $sidebar, mixed $page, mixed ...$attrs): Html
{
    return tag('div', with_class('pd-shell', $attrs), [$sidebar, tag('div', ['class' => 'pd-shell-page'], $page)]);
}

/**
 * The sidebar. $groups is name => list of sidebar_item(); without a name it has no line above it.
 *
 * @param array<int|string, list<Html>> $groups
 */
function sidebar(array $groups, mixed $header = null, mixed $footer = null, string $label = 'Main', string $id = 'side', mixed ...$attrs): Html
{
    $all = [];
    foreach ($groups as $name => $items) {
        $all[] = tag('div', ['class' => 'pd-sidebar-group'], [is_string($name) && $name !== '' ? tag('p', ['class' => 'pd-sidebar-label'], $name) : null, $items]);
    }
    return tag('nav', with_class('pd-sidebar', $attrs) + ['id' => $id, 'popover' => true, 'aria-label' => $label], [
        $header === null ? null : tag('div', ['class' => 'pd-sidebar-header'], $header),
        $all,
        $footer === null ? null : tag('div', ['class' => 'pd-sidebar-footer'], $footer),
    ]);
}

function sidebar_item(string $text, string $href, string $icon, bool $current = false, mixed $badge = null, mixed ...$attrs): Html
{
    return tag('a', with_class('pd-sidebar-item', $attrs) + ['href' => $href, 'aria-current' => $current ? 'page' : null], [
        icon($icon),
        tag('span', [], $text),
        $badge === null ? null : ($badge instanceof Html ? $badge : badge((string) $badge, 'destructive')),
    ]);
}

/** Folds the sidebar, and opens it on a phone. */
function sidebar_button(string $label = 'Menu', string $sidebar = 'side', mixed ...$attrs): Html
{
    return tag('button', with_class('pd-button', $attrs) + [
        'type' => 'button',
        'data-variant' => 'ghost',
        'data-size' => 'icon',
        'data-pd-sidebar' => true,
        'popovertarget' => $sidebar,
        'aria-label' => $label,
    ], new Html('<span class="pd-icon" aria-hidden="true"></span>'));
}

/** The bar over a page. space() pushes what follows to the other end. */
function top_bar(mixed ...$inside): Html
{
    return tag('header', ['class' => 'pd-top-bar'], array_values($inside));
}

function space(): Html
{
    return new Html('<span class="pd-space"></span>');
}

/** Nothing here yet: why, and the one thing to do about it. $picture is the name of a drawing, HTML of your own, or null. */
function empty_state(string $title, mixed $text = null, mixed $action = null, string|Html|null $picture = 'crate', mixed ...$attrs): Html
{
    return tag('div', with_class('pd-empty', $attrs), [
        is_string($picture) ? drawing($picture) : $picture,
        tag('p', ['class' => 'pd-empty-title'], $title),
        $text === null ? null : tag('p', ['class' => 'pd-empty-text'], $text),
        $action === null ? null : tag('div', ['class' => 'pd-empty-action'], $action),
    ]);
}

/** A line drawing in the colours of the theme, from the folder that came with the stylesheet: crate, rack, joint, packed, wheel, line. */
function drawing(string $name = 'crate', string $from = __DIR__ . '/paradise/drawings'): Html
{
    $file = "$from/$name.svg";
    if (!preg_match('/^[a-z]+$/D', $name) || !is_file($file)) {
        throw new InvalidArgumentException("There is no drawing \"$name\" in $from.");
    }
    return new Html(trim((string) file_get_contents($file)));
}

/** Holds the place of what is loading. Sizes as in CSS: skeleton('66%'), skeleton('2.75rem', '2.75rem', round: true). */
function skeleton(?string $width = null, ?string $height = null, bool $round = false, mixed ...$attrs): Html
{
    foreach ([$width, $height] as $size) {
        if ($size !== null && !preg_match('/^[\d.]+(px|r?em|%|ch|v[wh])$/D', $size)) {
            throw new InvalidArgumentException("\"$size\" is not a size such as 66% or 2rem.");
        }
    }
    $style = ($width === null ? '' : "width:$width;") . ($height === null ? '' : "height:$height");
    return tag('span', with_class('pd-skeleton', $attrs) + ['data-shape' => $round ? 'round' : null, 'style' => $style ?: null, 'aria-hidden' => 'true']);
}

/** For a button, a field or a line of text. A larger place takes a loader(). */
function spinner(string $label = 'Loading', mixed ...$attrs): Html
{
    return tag('span', with_class('pd-spinner', $attrs) + ['role' => 'status', 'aria-label' => $label]);
}

/** How far a task is, from 0 to $max. null when nobody knows. */
function progress(string $label, int|float|null $value, int|float $max = 100, bool $show = true, mixed ...$attrs): Html
{
    $part = $value === null ? null : max(0, min(100, $value / $max * 100));
    return tag('div', with_class('pd-progress', $attrs) + [
        'role' => 'progressbar',
        'aria-label' => $label,
        'aria-valuemin' => '0',
        'aria-valuemax' => (string) $max,
        'aria-valuenow' => $value === null ? null : (string) $value,
        'style' => $part === null ? null : "--pd-value:$part",
    ], [
        $show ? tag('span', ['class' => 'pd-progress-label', 'aria-hidden' => 'true'], $label) : null,
        $show && $part !== null ? tag('span', ['class' => 'pd-progress-value', 'aria-hidden' => 'true'], round($part) . '%') : null,
        new Html('<div class="pd-progress-track"></div>'),
    ]);
}

/**
 * A face, or the first letters of a name in a colour that stays with that name.
 *
 * @param 'sm'|'md'|'lg'|'xl' $size
 * @param 'online'|'away'|null $status
 */
function avatar(string $name, ?string $src = null, string $size = 'md', ?string $status = null, mixed ...$attrs): Html
{
    return tag('span', with_class('pd-avatar', $attrs) + [
        'role' => 'img',
        'aria-label' => $status === null ? $name : "$name, $status",
        'data-tone' => (string) (array_sum(code_points($name)) % 4 + 1),
        'data-size' => $size === 'md' ? null : $size,
        'data-status' => $status,
    ], $src === null
        ? tag('span', ['class' => 'pd-avatar-letters', 'aria-hidden' => 'true'], initials($name))
        : new Html('<img' . attrs(['src' => $src, 'alt' => '']) . '>'));
}

/** Faces over each other, and how many more there are. @param list<string> $names */
function avatars(array $names, int $max = 4, string $size = 'md', mixed ...$attrs): Html
{
    $more = count($names) - $max;
    return tag('div', with_class('pd-avatar-group', $attrs), [
        array_map(static fn(string $n) => avatar($n, size: $size), array_slice($names, 0, $max)),
        $more > 0 ? tag('span', ['class' => 'pd-avatar pd-avatar-more', 'role' => 'img', 'aria-label' => "and $more more", 'data-size' => $size === 'md' ? null : $size], "+$more") : null,
    ]);
}

/** Letters and figures only, whole ones: a name may begin with a sign or an accent of its own. */
function initials(string $name): string
{
    $all = [];
    foreach (preg_split('/\s+/u', $name) ?: [$name] as $word) {
        if (preg_match('/[\p{L}\p{N}]\p{M}*/u', $word, $m)) {
            $all[] = $m[0];
        }
    }
    $text = implode('', array_slice($all, 0, 2));
    return (function_exists('mb_strtoupper') ? mb_strtoupper($text, 'UTF-8') : strtoupper($text)) ?: '?';
}

/** How many signs a text has. Works without the extension mbstring. */
function length(string $text): int
{
    return preg_match_all('/./us', $text) ?: strlen($text);
}

/** @return list<int> */
function code_points(string $text): array
{
    return array_map(static function (string $c): int {
        $b = array_values((array) unpack('C*', $c));
        return match (count($b)) {
            1 => $b[0],
            2 => ($b[0] & 31) << 6 | $b[1] & 63,
            3 => ($b[0] & 15) << 12 | ($b[1] & 63) << 6 | $b[2] & 63,
            default => ($b[0] & 7) << 18 | ($b[1] & 63) << 12 | ($b[2] & 63) << 6 | $b[3] & 63,
        };
    }, preg_split('//u', $text, -1, PREG_SPLIT_NO_EMPTY) ?: []);
}

/**
 * A loader of ours, read from the folder that came with the stylesheet: ring, flange, dots, bar, loop, nut, wheel, gauge, fitting, kawung.
 * $value from 0 to 100 shows how far it is, in ring, bar, gauge and a few others. $theme gives it the colours of the theme.
 */
function loader(string $name = 'ring', ?string $label = 'Loading', ?float $value = null, string $size = 'default', bool $theme = false, string $from = __DIR__ . '/paradise/loaders', mixed ...$attrs): Html
{
    $file = "$from/$name.html";
    if (!preg_match('/^[a-z]+$/D', $name) || !is_file($file)) {
        throw new InvalidArgumentException("There is no loader \"$name\" in $from.");
    }
    $text = (string) file_get_contents($file);
    preg_match('/In colours: style="([^"]+)"/', $text, $colours);
    preg_match('/viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"/', $text, $box);
    $part = $value === null ? null : max(0, min(100, $value));
    $style = ($theme ? $colours[1] . ';' : '') . ($part === null ? '' : '--l-value:' . $part / 100);
    $svg = (string) preg_replace('/ (width|height|role|aria-label)="[^"]*"/', '', substr($text, (int) strpos($text, '<svg')), 4);
    $css = substr($text, (int) strpos($text, '<style>'), (int) strpos($text, '</style>') + 8 - (int) strpos($text, '<style>'));
    return tag('span', with_class('pd-loader', $attrs) + [
        'role' => $part === null ? 'status' : 'progressbar',
        'aria-label' => $label,
        'aria-valuenow' => $part === null ? null : (string) round($part),
        'aria-valuemin' => $part === null ? null : '0',
        'aria-valuemax' => $part === null ? null : '100',
        'data-size' => $size === 'default' ? null : $size,
        'data-wide' => (float) $box[1] > (float) $box[2] * 1.3,
        'style' => $style ?: null,
    ], new Html($css . preg_replace('/^<svg/', '<svg aria-hidden="true"' . ($part === null ? '' : ' data-value'), $svg)));
}

/**
 * Asks before something that cannot be undone; a click beside it does not close it. Open it with
 * button('...', commandfor: $id, command: 'show-modal'). The action sends the form: method "dialog" only closes it, and the
 * dialog's returnValue is then "ok". $fields are hidden inputs of yours, such as a token.
 *
 * @param array<int|string, mixed>|null $form
 */
function alert_dialog(
    string $id,
    string $title,
    mixed $text,
    string $action,
    bool $danger = false,
    ?string $icon = null,
    string $cancel = 'Cancel',
    ?array $form = null,
    mixed $fields = null,
    bool $open = false,
    mixed ...$attrs,
): Html {
    return tag('dialog', with_class('pd-dialog pd-alert-dialog', $attrs) + [
        'id' => $id,
        'role' => 'alertdialog',
        'closedby' => 'closerequest',
        'aria-labelledby' => "$id-title",
        'aria-describedby' => "$id-text",
        'data-danger' => $danger,
        'data-open' => $open,
    ], [
        tag('div', ['class' => 'pd-alert-dialog-head'], [
            $icon === null ? null : tag('span', ['class' => 'pd-alert-dialog-icon', 'aria-hidden' => 'true'], icon($icon)),
            tag('div', ['class' => 'pd-alert-dialog-words'], [
                tag('h2', ['class' => 'pd-dialog-title', 'id' => "$id-title"], $title),
                tag('div', ['class' => 'pd-dialog-text', 'id' => "$id-text"], $text),
            ]),
        ]),
        tag('form', $form ?? ['method' => 'dialog'], [
            $fields,
            tag('div', ['class' => 'pd-dialog-footer'], [
                dialog_close($id, $cancel),
                button($action, $danger ? 'destructive' : 'default', type: 'submit', value: 'ok'),
            ]),
        ]),
    ]);
}

/**
 * The menu of the right mouse button, or of a long press, on $target. $items is a list of menu_item() and menu_line().
 * More attributes go to the target. $box draws the dashed place of the demo.
 */
function context_menu(string $id, mixed $target, array $items, ?string $label = null, bool $box = false, mixed ...$attrs): Html
{
    return new Html(
        tag('div', with_class('pd-context-menu-trigger', $attrs) + ['data-context-menu' => $id, 'data-box' => $box, 'tabindex' => '0'], $target)
        . tag('div', [
            'class' => 'pd-menu',
            'id' => $id,
            'popover' => 'manual',
            'data-context' => true,
            'data-align' => 'start',
            'role' => 'menu',
            'tabindex' => '-1',
            'aria-label' => $label,
        ], $items),
    );
}

/** One part that most people do not need. $indent sets it under the words, in a quieter colour. */
function collapsible(mixed $title, mixed $body, bool $open = false, bool $indent = false, mixed ...$attrs): Html
{
    return tag('details', with_class('pd-collapsible', $attrs) + ['open' => $open], [
        tag('summary', ['class' => 'pd-collapsible-trigger'], $title),
        tag('div', ['class' => 'pd-collapsible-content', 'data-indent' => $indent], $body),
    ]);
}

/** A key, or keys that are pressed together: kbd('Esc'), kbd('Ctrl', 'K'). */
function kbd(string ...$keys): Html
{
    $all = array_map(static fn(string $k) => tag('kbd', ['class' => 'pd-kbd'], $k), array_values($keys));
    return count($all) === 1 ? $all[0] : tag('span', ['class' => 'pd-kbd-group'], $all);
}

/** A line between two things, with a word in it if you like. A vertical one stands in a row. */
function separator(?string $label = null, bool $vertical = false, mixed ...$attrs): Html
{
    $orientation = $vertical ? ['role' => 'separator', 'aria-orientation' => 'vertical', 'data-orientation' => 'vertical'] : [];
    $make = static fn(array $more): Html => $vertical
        ? tag('div', $more + $orientation)
        : new Html('<hr' . attrs($more) . '>');
    if ($label === null) {
        return $make(with_class('pd-separator', $attrs));
    }
    return tag('div', with_class('pd-separator-label', $attrs), [
        $make(['class' => 'pd-separator']),
        tag('span', [], $label),
        tag('span', ['class' => 'pd-separator', 'aria-hidden' => 'true']),
    ]);
}

/** Tools in a row that count as one stop for Tab. $inside is a list of toolbar_button() and toolbar_separator(). */
function toolbar(string $label, array $inside, mixed ...$attrs): Html
{
    return tag('div', with_class('pd-toolbar', $attrs) + ['role' => 'toolbar', 'aria-label' => $label], $inside);
}

/** One tool. Give $label when it is only a picture. $pressed makes it say that it is on or off. */
function toolbar_button(mixed $text = null, ?string $icon = null, ?string $label = null, ?bool $pressed = null, mixed ...$attrs): Html
{
    $attrs = with_class('pd-toolbar-button', $attrs) + [
        'aria-label' => $label,
        'aria-pressed' => $pressed === null ? null : ($pressed ? 'true' : 'false'),
    ];
    $inside = [$icon === null ? null : icon($icon), $text];
    return isset($attrs['href']) ? tag('a', $attrs, $inside) : tag('button', $attrs + ['type' => 'button'], $inside);
}

function toolbar_group(array $inside, ?string $label = null): Html
{
    return tag('div', ['class' => 'pd-toolbar-group', 'role' => 'group', 'aria-label' => $label], $inside);
}

function toolbar_separator(): Html
{
    return new Html('<div class="pd-toolbar-separator" role="separator" aria-orientation="vertical"></div>');
}

/** The browser's own scrolling with a thin bar. Give it its height, such as style: 'height:13rem'. $label names it. */
function scroll_area(mixed $body, ?string $label = null, mixed ...$attrs): Html
{
    return tag('div', with_class('pd-scroll-area', $attrs), tag('div', [
        'class' => 'pd-scroll-view',
        'tabindex' => '0',
        'role' => $label === null ? null : 'region',
        'aria-label' => $label,
    ], $body));
}

/** File, Edit, View. $menus is a list of menubar_menu(). */
function menubar(string $label, array $menus, mixed ...$attrs): Html
{
    return tag('div', with_class('pd-menubar', $attrs) + ['role' => 'menubar', 'aria-label' => $label], $menus);
}

/** One word of a menubar and its menu of menu_item() and menu_line(). */
function menubar_menu(string $id, mixed $label, array $items, mixed ...$attrs): Html
{
    return new Html(
        tag('button', with_class('pd-menubar-trigger', $attrs) + [
            'type' => 'button',
            'role' => 'menuitem',
            'id' => "$id-button",
            'popovertarget' => $id,
            'aria-haspopup' => 'menu',
            'aria-expanded' => 'false',
        ], $label)
        . tag('div', [
            'class' => 'pd-menu',
            'id' => $id,
            'popover' => true,
            'role' => 'menu',
            'tabindex' => '-1',
            'aria-labelledby' => "$id-button",
            'data-align' => 'start',
        ], $items),
    );
}

/**
 * Every page and action from the keyboard. Open it with button('...', commandfor: $id, command: 'show-modal') or with Ctrl K.
 * $groups is name => list of command_item().
 *
 * @param array<string, list<Html>> $groups
 */
function command(
    string $id,
    array $groups,
    string $placeholder = 'Search pages and actions',
    bool $hotkey = true,
    string $empty = 'No page or action with that name',
    string $label = 'Commands',
    mixed ...$attrs,
): Html {
    $all = [];
    $at = 0;
    foreach ($groups as $name => $items) {
        $head = "$id-group-" . $at++;
        $all[] = tag('div', ['class' => 'pd-command-group', 'role' => 'group', 'aria-labelledby' => $head], [
            tag('div', ['class' => 'pd-menu-label', 'id' => $head], (string) $name),
            $items,
        ]);
    }
    return tag('dialog', with_class('pd-dialog pd-command', $attrs) + [
        'id' => $id,
        'closedby' => 'any',
        'aria-label' => $label,
        'data-hotkey' => $hotkey ? null : 'off',
    ], [
        tag('div', ['class' => 'pd-command-head'], [
            icon('search'),
            new Html('<input' . attrs([
                'class' => 'pd-command-input',
                'type' => 'text',
                'role' => 'combobox',
                'aria-expanded' => 'true',
                'aria-controls' => "$id-list",
                'aria-autocomplete' => 'list',
                'aria-label' => $placeholder,
                'placeholder' => $placeholder,
                'autocomplete' => 'off',
                'spellcheck' => 'false',
            ]) . '>'),
            kbd('Esc'),
        ]),
        tag('p', ['class' => 'pd-command-empty', 'role' => 'status', 'hidden' => true], $empty),
        tag('div', ['class' => 'pd-command-list', 'id' => "$id-list", 'role' => 'listbox', 'aria-label' => $label], $all),
    ]);
}

/**
 * One line of a command(). With $href it is a link; else listen for pd:select, whose detail.value is $value. $words are
 * more words it is found by.
 */
function command_item(string $label, ?string $icon = null, ?string $keys = null, ?string $words = null, ?string $href = null, ?string $value = null, mixed ...$attrs): Html
{
    $attrs = with_class('pd-command-item', $attrs) + ['role' => 'option', 'tabindex' => '-1', 'data-words' => $words];
    $inside = [
        $icon === null ? null : icon($icon),
        tag('span', ['class' => 'pd-command-text'], $label),
        $keys === null ? null : kbd($keys),
    ];
    return $href === null
        ? tag('button', $attrs + ['type' => 'button', 'value' => $value], $inside)
        : tag('a', $attrs + ['href' => $href, 'data-value' => $value], $inside);
}

/**
 * A link that shows what is behind it to who rests the mouse on it. The card is a <span>, so all of it can stand in a
 * paragraph: put only spans in it, such as preview_row().
 *
 * @param 'bottom'|'top' $side
 */
function preview_card(string $id, mixed $text, string $href, mixed $card, string $side = 'bottom', mixed ...$attrs): Html
{
    return new Html(
        tag('a', with_class('pd-preview-link', $attrs) + ['href' => $href, 'data-preview' => $id], $text)
        . tag('span', [
            'class' => 'pd-preview-card',
            'id' => $id,
            'popover' => 'manual',
            'data-align' => 'center',
            'data-side' => $side === 'bottom' ? null : $side,
        ], $card),
    );
}

/** A picture with a name and a line under it, for a preview_card(). */
function preview_row(string $title, ?string $text = null, ?string $icon = null): Html
{
    return tag('span', ['class' => 'pd-preview-row'], [
        $icon === null ? null : icon($icon),
        tag('span', [], [tag('strong', [], $title), $text === null ? null : tag('small', [], $text)]),
    ]);
}

/**
 * A field with an icon, a unit or a button inside its line. $before and $after are words or an icon. Attributes go to the input.
 */
function input_group(
    string $name,
    ?string $label = null,
    string|int|float|null $value = null,
    mixed $before = null,
    mixed $after = null,
    ?Html $button = null,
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
    $value = in_array($type, ['password', 'file'], true) ? null : $value;
    $input = new Html('<input' . attrs(control('pd-input', $name, $id, $help, $error, $attrs) + ['type' => $type, 'value' => $value]) . '>');
    $addon = static fn(mixed $what): ?Html => $what === null ? null : tag('span', ['class' => 'pd-input-group-addon'], $what);
    $box = tag('div', ['class' => 'pd-input-group'], [$addon($before), $input, $addon($after), $button]);
    return $label === null ? $box : field($id, $label, $box, $help, $error, $optional, $reserve, $wrong);
}

/**
 * A number with steps. The arrows go by one step, with Shift by ten. $unit stands behind the number. Attributes go to the
 * input; class and style go to the field.
 */
function number_field(
    string $name,
    ?string $label = null,
    int|float|string|null $value = null,
    int|float|null $min = null,
    int|float|null $max = null,
    int|float|null $step = null,
    ?string $unit = null,
    ?string $error = null,
    ?string $help = null,
    bool $optional = false,
    bool $reserve = false,
    ?string $id = null,
    ?string $wrong = null,
    string $decrease = 'Decrease',
    string $increase = 'Increase',
    mixed ...$attrs,
): Html {
    $id ??= id_of($name);
    $outer = array_intersect_key($attrs, ['class' => 1, 'style' => 1]);
    $input = new Html('<input' . attrs(control('pd-number-input', $name, $id, $help, $error, array_diff_key($attrs, $outer)) + [
        'type' => 'number',
        'inputmode' => 'decimal',
        'value' => $value,
        'min' => $min,
        'max' => $max,
        'step' => $step,
    ]) . '>');
    $button = static fn(int $way, string $words, string $picture): Html => tag('button', ['type' => 'button', 'class' => 'pd-number-step', 'data-step' => $way, 'tabindex' => '-1', 'aria-label' => $words], icon($picture));
    $bare = $label === null;
    $box = tag('div', with_class('pd-number-field', $bare ? $outer : []), [
        $button(-1, $decrease, 'minus'),
        $input,
        $unit === null ? null : tag('span', ['class' => 'pd-number-unit', 'aria-hidden' => 'true'], $unit),
        $button(1, $increase, 'plus'),
    ]);
    return $bare ? $box : own_field($id, $label, $box, $help, $error, $optional, $reserve, $wrong, $outer);
}

/** field() with a class or a style of yours on it. @param array<int|string, mixed> $attrs */
function own_field(string $id, string $label, Html $control, ?string $help, ?string $error, bool $optional, bool $reserve, ?string $wrong, array $attrs): Html
{
    $made = (string) field($id, $label, $control, $help, $error, $optional, $reserve, $wrong);
    $attrs = with_class('pd-field', $attrs);
    return new Html('<div' . attrs(['class' => $attrs['class']] + $attrs) . '>' . substr($made, strlen('<div class="pd-field">')));
}

/**
 * The code from a message. One input holds it and is sent; the script makes a box for every character.
 *
 * @param 'numeric'|'alphanumeric'|'alpha'|'text' $type
 */
function otp_field(
    string $name,
    ?string $label = null,
    ?string $value = null,
    int $length = 6,
    ?int $split = null,
    string $type = 'numeric',
    ?string $error = null,
    ?string $help = null,
    bool $optional = false,
    bool $reserve = false,
    ?string $id = null,
    ?string $wrong = null,
    mixed ...$attrs,
): Html {
    $id ??= id_of($name);
    $outer = array_intersect_key($attrs, ['class' => 1, 'style' => 1]);
    $input = new Html('<input' . attrs(control('pd-input pd-otp-value', $name, $id, $help, $error, array_diff_key($attrs, $outer)) + [
        'inputmode' => $type === 'numeric' ? 'numeric' : 'text',
        'autocomplete' => 'one-time-code',
        'maxlength' => $length,
        'value' => $value,
    ]) . '>');
    $bare = $label === null;
    $box = tag('div', with_class('pd-otp', $bare ? $outer : []) + [
        'data-split' => $split,
        'data-type' => $type === 'numeric' ? null : $type,
    ], [tag('div', ['class' => 'pd-otp-boxes']), $input]);
    return $bare ? $box : own_field($id, $label, $box, $help, $error, $optional, $reserve, $wrong, $outer);
}

/**
 * One thumb, or two when $value is a pair. With a name a pair is sent as name[]. Attributes go to the inputs; class and style
 * go to the slider.
 *
 * @param int|float|string|array{int|float|string, int|float|string} $value
 * @param array{string, string} $thumbLabels
 */
function slider(
    string $label,
    int|float|string|array $value = 0,
    ?string $name = null,
    int|float $min = 0,
    int|float $max = 100,
    int|float $step = 1,
    bool $showValue = true,
    array $thumbLabels = ['Least', 'Most'],
    ?string $id = null,
    mixed ...$attrs,
): Html {
    $range = is_array($value);
    $values = array_map(static fn($v): int|float => +(is_numeric($v) ? $v : $min), array_values((array) $value));
    $id ??= id_of($name ?? $label);
    $span = ($max - $min) ?: 1;
    $at = array_map(static fn($v) => round(max(0, min(1, ($v - $min) / $span)), 4), $values);
    $outer = array_intersect_key($attrs, ['class' => 1, 'style' => 1]);
    $inner = array_diff_key($attrs, $outer);
    $inputs = [];
    foreach ($values as $i => $v) {
        $inputs[] = new Html('<input' . attrs(with_class('pd-slider-input', $inner) + [
            'id' => $i ? null : $id,
            'name' => $name === null ? null : ($range && !str_ends_with($name, '[]') ? $name . '[]' : $name),
            'type' => 'range',
            'min' => $min,
            'max' => $max,
            'step' => $step,
            'value' => $v,
            'aria-label' => $range ? ($thumbLabels[$i] ?? null) : null,
        ]) . '>');
    }
    $outer['style'] = '--pd-lo: ' . ($range ? $at[0] : 0) . '; --pd-hi: ' . ($at[count($at) - 1] ?? 0) . (isset($outer['style']) ? '; ' . $outer['style'] : '');
    return tag('div', with_class('pd-slider', $outer) + ($range ? ['role' => 'group', 'aria-labelledby' => "$id-label"] : []), [
        tag('label', ['class' => $showValue ? 'pd-slider-label' : 'pd-slider-label pd-sr-only', 'id' => "$id-label", 'for' => $id], $label),
        $showValue ? tag('output', ['class' => 'pd-slider-value', 'for' => $id], implode(" \u{2013} ", $values)) : null,
        tag('div', ['class' => 'pd-slider-control'], $inputs),
    ]);
}

/**
 * On or off, such as bold in an editor. pd\toggle() is the switch, so this is toggle_button. $label names one that is only a
 * picture.
 *
 * @param 'default'|'sm' $size
 */
function toggle_button(mixed $text = null, bool $pressed = false, string|int|null $value = null, string $size = 'default', ?string $icon = null, ?string $label = null, mixed ...$attrs): Html
{
    return tag('button', with_class('pd-toggle', $attrs) + [
        'type' => 'button',
        'value' => $value,
        'aria-pressed' => $pressed ? 'true' : 'false',
        'aria-label' => $label,
        'data-size' => $size === 'default' ? null : $size,
    ], [$icon === null ? null : icon($icon), $text]);
}

/**
 * Toggles in a row, made with toggle_button(). $multiple lets more than one be on.
 *
 * @param list<Html> $toggles
 * @param 'horizontal'|'vertical' $orientation
 */
function toggle_group(string $label, array $toggles, bool $multiple = false, string $orientation = 'horizontal', mixed ...$attrs): Html
{
    return tag('div', with_class('pd-toggle-group', $attrs) + [
        'role' => 'group',
        'aria-label' => $label,
        'data-multiple' => $multiple,
        'data-orientation' => $orientation === 'vertical' ? 'vertical' : null,
    ], $toggles);
}

/**
 * Buttons that belong together, with one line between them.
 *
 * @param list<Html> $buttons
 * @param 'horizontal'|'vertical' $orientation
 */
function button_group(?string $label, array $buttons, string $orientation = 'horizontal', mixed ...$attrs): Html
{
    return tag('div', with_class('pd-button-group', $attrs) + [
        'role' => 'group',
        'aria-label' => $label,
        'data-orientation' => $orientation === 'vertical' ? 'vertical' : null,
    ], $buttons);
}

// ---- Combobox, autocomplete, calendar, date picker, time field, form, file item, colour picker

/** A cross, an arrow: a button inside a field. */
function field_button(string $class, string $label, string $icon): Html
{
    return tag('button', ['type' => 'button', 'tabindex' => '-1', 'class' => $class, 'aria-label' => $label], icon($icon));
}

/** The choices of a list: texts, or value => text, or value => [label, note, disabled]. @param array<int|string, mixed> $options @return list<array{value: string, label: string, note: ?string, disabled: bool}> */
function choices_of(array $options): array
{
    $list = array_is_list($options);
    $out = [];
    foreach ($options as $v => $o) {
        $o = is_array($o) ? $o : ['label' => $o];
        $out[] = [
            'value' => (string) ($list ? $o['label'] : $v),
            'label' => (string) $o['label'],
            'note' => $o['note'] ?? null,
            'disabled' => (bool) ($o['disabled'] ?? false),
        ];
    }
    return $out;
}

/** The field with its <datalist>, as combobox() and autocomplete() make it. @param array<int|string, mixed> $attrs */
function listed(string $class, array $texts, array $attrs, array $buttons, array $box): Html
{
    $id = (string) $attrs['id'];
    return tag('div', ['class' => $class] + $box, [
        tag('div', ['class' => 'pd-combo'], [new Html('<input' . attrs($attrs + ['type' => 'text', 'list' => "$id-list", 'autocomplete' => 'off']) . '>'), ...$buttons]),
        tag('datalist', ['id' => "$id-list"], array_map(
            static fn(array $c) => tag('option', ['value' => $c['label'], 'data-note' => $c['note'], 'disabled' => $c['disabled']]),
            choices_of($texts),
        )),
    ]);
}

/**
 * A list you can type in. One choice is sent as its text. With $multiple the choices become chips and their values are sent
 * as name[]. For a list from your server set $server, change the <option> lines yourself and say $status while you wait.
 *
 * @param array<int|string, mixed> $options texts, or value => text, or value => ['label' => …, 'note' => …, 'disabled' => …]
 * @param string|list<string>|null $value
 */
function combobox(
    string $name,
    array $options,
    ?string $label = null,
    string|array|null $value = null,
    ?string $placeholder = null,
    bool $multiple = false,
    bool $server = false,
    ?string $status = null,
    ?string $empty = null,
    ?string $error = null,
    ?string $help = null,
    bool $optional = false,
    bool $reserve = false,
    ?string $id = null,
    ?string $wrong = null,
    mixed ...$attrs,
): Html {
    $id ??= id_of($name);
    $tied = control('', $name, $id, $help, $error, $attrs);
    unset($tied['class']);
    $tied['class'] = $attrs['class'] ?? null;
    $box = ['data-filter' => $server ? 'none' : null, 'data-status' => $status, 'data-empty' => $empty];
    if ($multiple) {
        $chosen = array_map('strval', (array) ($value ?? []));
        $control = tag('div', ['class' => 'pd-combobox', 'data-placeholder' => $placeholder] + $box, tag(
            'select',
            with_class('pd-input', ['name' => str_ends_with($name, '[]') ? $name : $name . '[]', 'multiple' => true] + $tied),
            array_map(static fn(array $c) => tag('option', [
                'value' => $c['value'],
                'selected' => in_array($c['value'], $chosen, true),
                'disabled' => $c['disabled'],
                'data-note' => $c['note'],
            ], $c['label']), choices_of($options)),
        ));
    } else {
        $control = listed('pd-combobox', $options, $tied + ['value' => is_array($value) ? null : $value, 'placeholder' => $placeholder], [
            field_button('pd-combo-clear', 'Clear', 'x'),
            field_button('pd-combo-open', 'Open the list', 'selector'),
        ], $box);
    }
    return $label === null ? $control : field($id, $label, $control, $help, $error, $optional, $reserve, $wrong);
}

/**
 * Free text with help: what is typed counts, the list only suggests. $onClick opens it as soon as the field is pressed.
 *
 * @param list<string|array{label: string, note?: string, disabled?: bool}> $suggestions
 */
function autocomplete(
    string $name,
    array $suggestions,
    ?string $label = null,
    ?string $value = null,
    ?string $placeholder = null,
    bool $onClick = false,
    ?string $error = null,
    ?string $help = null,
    bool $optional = false,
    bool $reserve = false,
    ?string $id = null,
    ?string $wrong = null,
    mixed ...$attrs,
): Html {
    $id ??= id_of($name);
    $tied = control('', $name, $id, $help, $error, $attrs);
    unset($tied['class']);
    $tied['class'] = $attrs['class'] ?? null;
    $control = listed('pd-autocomplete', $suggestions, $tied + ['value' => $value, 'placeholder' => $placeholder], [
        field_button('pd-combo-clear', 'Clear', 'x'),
    ], ['data-on-click' => $onClick]);
    return $label === null ? $control : field($id, $label, $control, $help, $error, $optional, $reserve, $wrong);
}

/** A day as the date field takes it, or nothing. */
function day(?string $date): ?string
{
    return $date !== null && preg_match('/^\d{4}-\d\d-\d\d$/D', $date) ? $date : null;
}

/**
 * Days as a grid. $value is a day as 2027-01-14, or for a range ['from' => …, 'to' => …], or a list of days. It is sent as
 * name, name[from] and name[to], or name[].
 *
 * @param 'single'|'multiple'|'range' $mode
 * @param string|array<int|string, string>|null $value
 * @param list<string> $disabled days that can't be chosen
 * @param list<int> $daysOff days of the week that can't be chosen, 0 is Sunday
 */
function calendar(
    string $name,
    string|array|null $value = null,
    string $mode = 'single',
    ?string $month = null,
    ?string $min = null,
    ?string $max = null,
    array $disabled = [],
    array $daysOff = [],
    string $label = 'Date',
    mixed ...$attrs,
): Html {
    $input = static fn(string $name, ?string $value, string $label) => new Html('<input' . attrs([
        'class' => 'pd-input', 'type' => 'date', 'name' => $name, 'value' => day($value), 'min' => $min, 'max' => $max, 'aria-label' => $label,
    ]) . '>');
    $inputs = match ($mode) {
        'range' => [
            $input($name . '[from]', ((array) $value)['from'] ?? null, "$label, from"),
            $input($name . '[to]', ((array) $value)['to'] ?? null, "$label, to"),
        ],
        'multiple' => array_map(static fn($v) => $input($name . '[]', $v, $label), array_values((array) $value) ?: [null]),
        default => [$input($name, is_array($value) ? null : $value, $label)],
    };
    return tag('div', with_class('pd-calendar', $attrs) + [
        'data-mode' => $mode === 'single' ? null : $mode,
        'data-name' => $mode === 'multiple' ? $name . '[]' : null,
        'data-month' => $month,
        'data-min' => $min,
        'data-max' => $max,
        'data-disabled' => $disabled ? implode(',', $disabled) : null,
        'data-disabled-weekdays' => $daysOff ? implode(',', $daysOff) : null,
    ], $inputs);
}

/**
 * One day, in a field. Without script it is the browser's own date field. More attributes go on that field.
 *
 * @param list<int> $daysOff 0 is Sunday
 */
function date_picker(
    string $name,
    ?string $label = null,
    ?string $value = null,
    ?string $placeholder = null,
    ?string $min = null,
    ?string $max = null,
    array $daysOff = [],
    ?string $error = null,
    ?string $help = null,
    bool $optional = false,
    bool $reserve = false,
    ?string $id = null,
    ?string $wrong = null,
    mixed ...$attrs,
): Html {
    $id ??= id_of($name);
    $input = new Html('<input' . attrs(control('pd-input', $name, $id, $help, $error, $attrs) + [
        'type' => 'date', 'value' => day($value), 'min' => $min, 'max' => $max, 'aria-label' => $label === null ? $placeholder ?? 'Date' : null,
    ]) . '>');
    $control = tag('div', [
        'class' => 'pd-date',
        'data-placeholder' => $placeholder,
        'data-disabled-weekdays' => $daysOff ? implode(',', $daysOff) : null,
    ], $input);
    return $label === null ? $control : field($id, $label, $control, $help, $error, $optional, $reserve, $wrong);
}

/**
 * From and to, sent as name[from] and name[to], with the usual ranges beside the days.
 *
 * @param array{from?: ?string, to?: ?string} $value
 * @param list<int> $presets how many days back; an empty list for none
 */
function date_range_picker(
    string $name,
    ?string $label = null,
    array $value = [],
    ?string $placeholder = null,
    array $presets = [7, 30, 90],
    ?string $error = null,
    ?string $help = null,
    bool $optional = false,
    ?string $id = null,
    mixed ...$attrs,
): Html {
    $id ??= id_of($name);
    $input = static fn(string $end, array $more) => new Html('<input' . attrs($more + [
        'class' => 'pd-input', 'type' => 'date', 'name' => $name . "[$end]", 'value' => day($value[$end] ?? null), 'aria-label' => ($label ?? 'Dates') . ", $end",
    ]) . '>');
    $tied = control('', $name, $id, $help, $error, []);
    unset($tied['name'], $tied['class']);
    $control = tag('div', with_class('pd-date', $attrs) + [
        'data-range' => true,
        'data-placeholder' => $placeholder,
        'data-presets' => implode(',', $presets),
    ], [$input('from', $tied), $input('to', [])]);
    return $label === null ? $control : field($id, $label, $control, $help, $error, $optional);
}

/** Hours and minutes. $zone stands behind them. class and style go on the box, the others on the field: min, max, step. */
function time_field(
    string $name,
    ?string $label = null,
    ?string $value = null,
    ?string $zone = null,
    ?string $error = null,
    ?string $help = null,
    bool $optional = false,
    bool $reserve = false,
    ?string $id = null,
    ?string $wrong = null,
    mixed ...$attrs,
): Html {
    $id ??= id_of($name);
    $input = control('pd-input', $name, $id, $help, $error, []);
    $control = tag('div', with_class('pd-input-group pd-time', array_intersect_key($attrs, ['class' => 1, 'style' => 1])), [
        tag('span', ['class' => 'pd-input-group-addon'], icon('clock')),
        new Html('<input' . attrs($input + array_diff_key($attrs, ['class' => 1, 'style' => 1]) + ['type' => 'time', 'value' => $value]) . '>'),
        $zone === null ? null : tag('span', ['class' => 'pd-input-group-addon pd-time-zone'], $zone),
    ]);
    return $label === null ? $control : field($id, $label, $control, $help, $error, $optional, $reserve, $wrong);
}

/**
 * Fields under each other. The errors of your server go to the fields themselves, with their $error argument; the script moves
 * to the first wrong one. A token against forged requests is yours to add.
 */
function form(mixed $body, ?string $action = null, string $method = 'post', mixed ...$attrs): Html
{
    return tag('form', with_class('pd-form', $attrs) + ['method' => $method, 'action' => $action], $body);
}

/** The buttons under a form, the main one last. */
function form_actions(mixed ...$inside): Html
{
    return tag('div', ['class' => 'pd-form-actions'], $inside);
}

/** Bytes as people read them. */
function file_size(int $bytes): string
{
    return match (true) {
        $bytes < 1000 => "$bytes B",
        $bytes < 1_000_000 => round($bytes / 1000) . ' KB',
        default => number_format($bytes / 1_000_000, 1, '.', '') . ' MB',
    };
}

/**
 * A file with its kind, size and how far it is. $progress below 100 shows a line. $remove draws a cross that takes the line
 * away and fires pd:dismiss; tell your server from that event.
 */
function file_item(
    string $name,
    ?int $size = null,
    ?string $note = null,
    int|float|null $progress = null,
    ?string $error = null,
    bool $remove = false,
    ?string $href = null,
    mixed $action = null,
    mixed ...$attrs,
): Html {
    [$kind, $picture] = match (true) {
        (bool) preg_match('/\.pdf$/i', $name) => ['pdf', 'file-type-pdf'],
        (bool) preg_match('/\.(xlsx?|csv)$/i', $name) => ['sheet', 'file-spreadsheet'],
        (bool) preg_match('/\.(png|jpe?g|webp|gif|svg)$/i', $name) => ['image', 'photo'],
        (bool) preg_match('/\.(zip|rar|7z)$/i', $name) => ['zip', 'file-zip'],
        (bool) preg_match('/\.(docx?|txt|md)$/i', $name) => ['text', 'file-text'],
        default => [null, 'file'],
    };
    $busy = $progress !== null && $progress < 100 && $error === null;
    $under = $busy
        ? round($progress) . '% of ' . ($size === null ? 'file' : file_size($size))
        : $error ?? implode(" \u{00b7} ", array_filter([$size === null ? null : file_size($size), $note], static fn($x) => $x !== null && $x !== ''));
    // Files often differ at the end, so a long name is cut before it.
    // Not UTF-8 gives no letters, and then it stays whole.
    $letters = preg_split('//u', $name, -1, PREG_SPLIT_NO_EMPTY) ?: [];
    $shown = count($letters) < 28 ? $name : tag('span', ['class' => 'pd-file-item-split', 'title' => $name], [
        tag('span', [], implode('', array_slice($letters, 0, -14))),
        tag('span', [], implode('', array_slice($letters, -14))),
    ]);
    return tag('div', with_class('pd-file-item', $attrs) + ['data-kind' => $kind, 'data-error' => $error !== null], [
        icon($picture),
        tag('div', ['class' => 'pd-file-item-body'], [
            $href === null
                ? tag('p', ['class' => 'pd-file-item-name'], $shown)
                : tag('a', ['class' => 'pd-file-item-name', 'href' => $href, 'download' => true], $shown),
            tag('p', ['class' => 'pd-file-item-under'], $under),
        ]),
        $action,
        $remove ? icon_button("Remove $name", 'x', 'ghost', 'icon-sm', ...['data-pd-dismiss' => '.pd-file-item']) : null,
        $busy ? tag('span', [
            'class' => 'pd-file-bar',
            'role' => 'progressbar',
            'aria-label' => "Uploading $name",
            'aria-valuenow' => (string) $progress,
            'aria-valuemin' => '0',
            'aria-valuemax' => '100',
            'style' => '--pd-value:' . max(0, min(100, $progress)),
        ]) : null,
    ]);
}

/** `#abc`, `AABBCC` and the like as `#aabbcc`, or null for what is not a colour. */
function hex_colour(string $text): ?string
{
    if (!preg_match('/^#?([\da-f]{3}|[\da-f]{6})$/iD', trim($text), $m)) {
        return null;
    }
    $raw = strtolower($m[1]);
    return '#' . (strlen($raw) === 3 ? preg_replace('/./', '$0$0', $raw) : $raw);
}

/**
 * One colour, sent as #rrggbb. Without script it is the browser's own colour field.
 *
 * @param array<string, string> $swatches colour => name
 * @param string $parts what the script adds: any of area, brightness and hex
 */
function color_picker(
    string $name,
    string $value = '#3366cc',
    array $swatches = [],
    string $label = 'Colour',
    bool $disabled = false,
    string $parts = 'area brightness hex',
    mixed ...$attrs,
): Html {
    $value = hex_colour($value) ?? '#000000';
    $ready = [];
    foreach ($swatches as $colour => $title) {
        $colour = hex_colour((string) $colour) ?? '#000000';
        $n = (int) hexdec(substr($colour, 1));
        // Black or white, whichever is read on that colour.
        $ink = ($n >> 16) * 0.299 + (($n >> 8) & 255) * 0.587 + ($n & 255) * 0.114 > 150 ? '#000' : '#fff';
        $ready[] = tag('button', [
            'type' => 'button', 'class' => 'pd-swatch', 'data-color' => $colour, 'aria-label' => $title, 'title' => $title,
            'disabled' => $disabled, 'style' => "--pd-swatch:$colour;color:$ink",
        ], icon('check'));
    }
    return tag('div', with_class('pd-color', $attrs) + [
        'role' => 'group', 'aria-label' => $label, 'data-parts' => $parts === 'area brightness hex' ? null : $parts,
    ], [
        new Html('<input' . attrs(['type' => 'color', 'name' => $name, 'value' => $value, 'disabled' => $disabled, 'aria-label' => $label]) . '>'),
        $ready ? tag('div', ['class' => 'pd-color-swatches', 'aria-label' => 'Swatches'], $ready) : null,
    ]);
}
