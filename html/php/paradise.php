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
function head(string $path = 'paradise', bool $play = false): Html
{
    $lines = '';
    foreach ($play ? ['paradise', 'paradise-play'] : ['paradise'] as $file) {
        $lines .= '<link' . attrs(['rel' => 'stylesheet', 'href' => "$path/$file.css"]) . '><script' . attrs(['src' => "$path/$file.js"]) . '></script>';
    }
    return new Html($lines);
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
 * A whole loading screen: app, bar, bolts, circle, count, fill, gauge, logo, loop, outline, steps or welcome. Put it first in
 * <body>. When the page has drawn, take it away: document.getElementById("pd-loading").dataset.done = "". $label says what is
 * being done, $name stands where the screen names the app.
 */
function loading_screen(string $screen = 'app', ?string $label = null, ?string $name = null, string $from = __DIR__ . '/paradise/loading'): Html
{
    $file = "$from/$screen.html";
    if (!preg_match('/^[a-z]+$/D', $screen) || !is_file($file)) {
        throw new InvalidArgumentException("There is no loading screen \"$screen\" in $from.");
    }
    $page = (string) file_get_contents($file);
    if ($label !== null) {
        $page = (string) preg_replace_callback('~(class="pd-says">)[^<]*~', static fn($m) => $m[1] . text($label), $page);
    }
    return new Html($name === null ? $page : str_replace('>Your app<', '>' . text($name) . '<', $page));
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

/**
 * Copies $text, shows a tick and says so. With $words it is a button with words, without them only the picture. $from is a CSS
 * selector of what to copy instead, such as "#token".
 *
 * @param 'default'|'secondary'|'outline'|'ghost'|null $variant
 */
function copy_button(
    string $text = '',
    mixed $words = null,
    string $label = 'Copy',
    string $size = 'default',
    ?string $variant = null,
    ?string $from = null,
    ?string $copiedLabel = null,
    ?string $failedLabel = null,
    ?int $rest = null,
    mixed ...$attrs,
): Html {
    $attrs = with_class('pd-copy', $attrs) + [
        'aria-label' => $words === null ? $label : null,
        'data-copy' => $from === null ? $text : null,
        'data-copy-from' => $from,
        'data-copied' => $copiedLabel,
        'data-failed' => $failedLabel,
        'data-rest' => $rest,
    ];
    return new Html(
        button($words, $variant ?? ($words === null ? 'ghost' : 'outline'), $words === null && $size === 'default' ? 'icon' : $size, 'copy', false, ...$attrs)
        . '<span class="pd-sr-only" role="status"></span>',
    );
}

/**
 * Light, dark or as the computer has it, as radios of $name. With $paint the page follows the choice and remembers it.
 *
 * @param array{light?: string, dark?: string, system?: string} $labels
 */
function theme_switcher(
    string $name = 'theme',
    string $value = 'system',
    string $label = 'Theme',
    array $labels = [],
    bool $iconOnly = false,
    string $size = 'default',
    bool $paint = false,
    bool $disabled = false,
    mixed ...$attrs,
): Html {
    $all = [];
    foreach (['light' => ['Light', 'sun'], 'dark' => ['Dark', 'moon'], 'system' => ['System', 'device-desktop']] as $theme => [$word, $picture]) {
        $word = $labels[$theme] ?? $word;
        $all[] = tag('label', ['class' => 'pd-theme'], [
            new Html('<input' . attrs([
                'type' => 'radio', 'name' => $name, 'value' => $theme, 'aria-label' => $iconOnly ? $word : null,
                'checked' => $value === $theme, 'disabled' => $disabled,
            ]) . '>'),
            icon($picture),
            $iconOnly ? tag('span', ['class' => 'pd-sr-only'], $word) : $word,
        ]);
    }
    return tag('div', with_class('pd-theme-switcher', $attrs) + [
        'role' => 'radiogroup', 'aria-label' => $label, 'data-size' => $size === 'default' ? null : $size, 'data-paint' => $paint,
    ], $all);
}

/**
 * Who is signed in: a face that opens a menu. $items are menu_item() and, last, user_menu_sign_out().
 *
 * @param 'online'|'away'|null $status
 * @param 'start'|'center'|'end' $align
 */
function user_menu(
    string $id,
    string $name,
    array $items,
    ?string $email = null,
    ?string $src = null,
    ?string $status = null,
    ?string $label = null,
    string $align = 'end',
    mixed ...$attrs,
): Html {
    $trigger = button(avatar($name, $src, 'sm', $status), 'ghost', 'icon', null, false, ...with_class('pd-user-menu', $attrs) + [
        'id' => "$id-button", 'popovertarget' => $id, 'aria-haspopup' => 'menu', 'aria-expanded' => 'false',
        'aria-label' => $label ?? "Account of $name",
    ]);
    return new Html($trigger . tag('div', [
        'class' => 'pd-menu pd-user-popup', 'id' => $id, 'popover' => true, 'role' => 'menu', 'tabindex' => '-1',
        'aria-labelledby' => "$id-button", 'data-align' => $align === 'end' ? null : $align,
    ], [
        tag('div', ['role' => 'group', 'aria-labelledby' => "$id-who"], tag('div', ['class' => 'pd-menu-label pd-user', 'id' => "$id-who"], [
            tag('span', ['class' => 'pd-user-name'], $name),
            $email === null ? null : tag('span', ['class' => 'pd-user-email'], $email),
        ])),
        menu_line(),
        $items,
    ]));
}

/** The last line of a user menu. type: 'submit', form: 'logout' posts your sign-out form. */
function user_menu_sign_out(mixed $text = 'Sign out', mixed ...$attrs): Html
{
    return new Html(menu_line() . menu_item($text, 'logout', ...$attrs));
}

/**
 * Stays at the foot of the page while there is something to save. With $watch, inside a form, it follows the fields by itself.
 *
 * @param 'clean'|'unsaved'|'saving'|'saved'|'failed'|null $state
 * @param array<string, string> $messages other words for a state
 */
function save_bar(
    ?string $state = null,
    bool|string $watch = false,
    bool $discard = true,
    array $messages = [],
    string $saveLabel = 'Save',
    string $retryLabel = 'Try again',
    string $discardLabel = 'Discard',
    mixed ...$attrs,
): Html {
    $state ??= $watch === false ? 'clean' : null;
    $words = [
        'unsaved' => 'You have unsaved changes',
        'saving' => 'Saving',
        'saved' => 'Saved',
        'failed' => 'Could not save. Your changes are still here',
    ];
    $said = $state === null || $state === 'clean' ? '' : ($messages[$state] ?? $words[$state] ?? '');
    $picture = ['failed' => 'alert-triangle', 'saved' => 'check'][$state ?? ''] ?? null;
    $busy = $state === 'saving' || $state === 'saved';
    $attrs = with_class('pd-save-bar', $attrs) + ['data-state' => $state, 'data-watch' => $watch === true ? '' : ($watch ?: null)];
    foreach (array_keys($words) as $key) {
        $attrs["data-$key"] = $messages[$key] ?? null;
    }
    return tag('div', $attrs, [
        tag('div', ['class' => 'pd-save-bar-box'], [
            tag('p', ['class' => 'pd-save-bar-text', 'aria-hidden' => 'true'], [$picture === null ? null : icon($picture), tag('span', [], $said)]),
            tag('div', ['class' => 'pd-save-bar-buttons'], [
                $discard ? button($discardLabel, 'ghost', class: 'pd-discard', type: $watch === false ? 'button' : 'reset', disabled: $busy) : null,
                button($state === 'failed' ? $retryLabel : $saveLabel, ...[
                    'class' => 'pd-save', 'type' => $watch === false ? 'button' : 'submit',
                    'data-retry' => $retryLabel, 'data-label' => $saveLabel,
                    'aria-busy' => $state === 'saving' ? 'true' : null, 'data-state' => $state === 'saved' ? 'done' : null,
                ]),
            ]),
        ]),
        tag('span', ['class' => 'pd-sr-only', 'role' => 'status'], $said),
    ]);
}

/** The places of an app at the foot of a phone: a list of bottom_bar_item(). $fixed false leaves it where you put it. */
function bottom_bar(array $items, string $label = 'Main', bool $fixed = true, mixed ...$attrs): Html
{
    return tag('nav', with_class('pd-bottom-bar', $attrs) + ['aria-label' => $label, 'data-fixed' => $fixed ? null : 'false'],
        tag('div', ['class' => 'pd-bottom-bar-row'], $items));
}

/** A place: a link when it has an href. $badge is a number waiting there. */
function bottom_bar_item(string $text, string $icon, bool $active = false, int $badge = 0, string $badgeLabel = 'new', mixed ...$attrs): Html
{
    $attrs = with_class('pd-bottom-bar-item', $attrs) + ['aria-current' => $active ? 'page' : null];
    $inside = [
        tag('span', ['class' => 'pd-bottom-bar-icon', 'aria-hidden' => 'true'], [
            icon($icon),
            $badge ? tag('span', ['class' => 'pd-bottom-bar-count'], $badge > 99 ? '99+' : $badge) : null,
        ]),
        tag('span', ['class' => 'pd-bottom-bar-name'], $text),
        $badge ? tag('span', ['class' => 'pd-sr-only'], ", $badge $badgeLabel") : null,
    ];
    return isset($attrs['href']) ? tag('a', $attrs, $inside) : tag('button', $attrs + ['type' => 'button'], $inside);
}

/** As tall as the bar, for the end of the page. */
function bottom_bar_space(): Html
{
    return new Html('<div class="pd-bottom-bar-space" aria-hidden="true"></div>');
}

/** What narrows a list. $chips are filter_chip(), then filter_add() and filter_clear(). $name is the field new chips send. */
function filter_bar(array $chips = [], ?Html $add = null, ?Html $clear = null, string $label = 'Filters', ?string $name = null, mixed ...$attrs): Html
{
    return tag('div', with_class('pd-filter-bar', $attrs) + ['role' => 'group', 'aria-label' => $label, 'data-name' => $name], [
        tag('div', ['class' => 'pd-tag-list'], $chips),
        $add,
        $clear,
    ]);
}

/** One filter that is on. $field sends it with a form; with $href the server takes it away. */
function filter_chip(string $name, string $value, ?string $field = null, ?string $href = null, mixed ...$attrs): Html
{
    $cross = ['class' => 'pd-tag-remove', 'aria-label' => "Remove filter $name: $value"];
    return tag('span', with_class('pd-tag pd-filter-chip', $attrs) + ['data-filter-name' => $name, 'data-filter-value' => $value], [
        tag('span', [], "$name: $value"),
        $href === null ? tag('button', $cross + ['type' => 'button'], icon('x')) : tag('a', $cross + ['href' => $href], icon('x')),
        $field === null ? null : new Html('<input' . attrs(['type' => 'hidden', 'name' => $field, 'value' => "$name:$value"]) . '>'),
    ]);
}

/** A button with a menu of what can still be filtered: filter_choice() or any menu items. */
function filter_add(string $id, array $items, string $label = 'Add filter', bool $disabled = false): Html
{
    return menu($id, [icon('plus'), $label], $items, 'start', 'outline', size: 'sm', class: 'pd-filter-add', disabled: $disabled);
}

/** A choice of the add menu. $on says it is a chip already. */
function filter_choice(string $name, string $value, bool $on = false): Html
{
    return menu_item("$name: $value", ...['data-filter-name' => $name, 'data-filter-value' => $value, 'hidden' => $on, 'disabled' => $on]);
}

/** Takes every filter away. The keys go on at the add button. */
function filter_clear(mixed $text = 'Clear all', mixed ...$attrs): Html
{
    return button($text, 'ghost', 'sm', null, false, ...with_class('pd-filter-clear', $attrs));
}

/**
 * Which columns a table shows, and in what order. $for is the id of a .pd-table; $name sends the shown ones, in order.
 *
 * @param list<array{id: string, label: string, hidden?: bool, locked?: bool}> $columns
 */
function column_chooser(
    string $id,
    array $columns,
    ?string $for = null,
    string $label = 'Columns',
    ?string $name = null,
    bool $disabled = false,
    mixed ...$attrs,
): Html {
    $lines = [];
    foreach ($columns as $c) {
        $locked = !empty($c['locked']);
        $key = "$id-{$c['id']}";
        $lines[] = tag('li', ['data-column' => $c['id'], 'data-locked' => $locked], [
            tag('button', ['class' => 'pd-grip', 'type' => 'button', 'aria-label' => "Move {$c['label']}", 'disabled' => $disabled], icon('grip-vertical')),
            tag('span', ['class' => 'pd-column-line'], [
                new Html('<input' . attrs([
                    'type' => 'checkbox', 'class' => 'pd-checkbox', 'id' => $key, 'name' => $name, 'value' => $c['id'],
                    'checked' => $locked || empty($c['hidden']), 'disabled' => $locked || $disabled,
                ]) . '>'),
                tag('label', ['for' => $key], $c['label']),
            ]),
            $name !== null && $locked ? new Html('<input' . attrs(['type' => 'hidden', 'name' => $name, 'value' => $c['id']]) . '>') : null,
        ]);
    }
    return tag('div', with_class('pd-column-chooser', $attrs) + ['id' => $id, 'data-for' => $for, 'data-disabled' => $disabled],
        tag('ul', ['aria-label' => $label], $lines));
}

// ---- Data: lists, numbers, trees, charts and tables

/** A colour for a chart: one of the theme such as var(--chart-2), a name or #rrggbb. Anything else could carry more style. */
function chart_colour(?string $colour, int $at): string
{
    if ($colour === null) {
        return 'var(--chart-' . ($at % 5 + 1) . ')';
    }
    if (!preg_match('/^(var\(--[\w-]+\)|#[0-9a-f]{3,8}|[a-z]+)$/iD', $colour)) {
        throw new InvalidArgumentException('A colour is var(--name), a name or #rrggbb.');
    }
    return $colour;
}

/** A number as a person writes it: 1,084 and 7.5. */
function amount(int|float $n): string
{
    $text = number_format((float) $n, 3);
    return rtrim(rtrim($text, '0'), '.');
}

/**
 * Facts with their names. $items is name => value; an empty value shows as a dash. $columns puts them beside each other.
 *
 * @param array<int|string, mixed> $items
 */
function description_list(array $items, int $columns = 1, mixed ...$attrs): Html
{
    $all = [];
    foreach ($items as $term => $value) {
        $all[] = tag('div', [], [tag('dt', [], (string) $term), tag('dd', [], $value)]);
    }
    return tag('dl', with_class('pd-description-list', $attrs) + ['data-columns' => $columns > 1 ? (string) min(3, $columns) : null], $all);
}

/** One number that matters. $change is in percent, and $good says whether it is a good one, since less is often better. */
function stat(
    string $label,
    string|int|float|Html $value,
    ?string $unit = null,
    int|float|null $change = null,
    bool $good = true,
    ?string $note = null,
    ?string $icon = null,
    mixed $body = null,
    mixed ...$attrs,
): Html {
    // A long figure gets smaller, never broken in the middle.
    $long = $value instanceof Html ? 0 : count(code_points((string) $value));
    return tag('section', with_class('pd-card pd-stat', $attrs), [
        tag('div', ['class' => 'pd-stat-head'], [tag('h3', [], $label), $icon === null ? null : icon($icon)]),
        tag('div', ['class' => 'pd-stat-figure', 'data-long' => $long > 7, 'style' => $long > 7 ? "--long:$long" : null], tag('p', ['class' => 'pd-stat-value'], [
            tag('span', ['class' => 'pd-stat-number'], $value),
            $unit === null ? null : [' ', tag('span', ['class' => 'pd-stat-unit'], $unit)],
        ])),
        $change === null && $note === null ? null : tag('p', ['class' => 'pd-stat-note'], [
            $change === null ? null : tag('span', ['class' => 'pd-stat-change', 'data-bad' => !$good], [
                icon($change < 0 ? 'arrow-down-right' : 'arrow-up-right'),
                tag('span', ['class' => 'pd-sr-only'], $change < 0 ? 'down' : 'up'),
                ' ' . amount(abs($change)) . '%',
            ]),
            $note === null ? null : tag('span', [], $note),
        ]),
        $body,
    ]);
}

/**
 * Something a person put there. $remove adds the button that takes it away. With $name it is sent with a form, and it is not
 * sent any more once it is taken away.
 */
function tag_item(
    string $text,
    bool $remove = false,
    ?string $icon = null,
    ?string $name = null,
    string|int|null $value = null,
    ?string $removeLabel = null,
    mixed ...$attrs,
): Html {
    return tag('span', with_class('pd-tag', $attrs), [
        $icon === null ? null : icon($icon),
        tag('span', [], $text),
        $name === null ? null : new Html('<input' . attrs(['type' => 'hidden', 'name' => $name, 'value' => $value ?? $text]) . '>'),
        $remove ? tag('button', ['type' => 'button', 'class' => 'pd-tag-remove', 'value' => $value ?? $text, 'aria-label' => $removeLabel ?? "Remove $text"], icon('x')) : null,
    ]);
}

/** Tags that come and go. @param list<Html> $tags from tag_item() */
function tag_list(array $tags, mixed ...$attrs): Html
{
    return tag('div', with_class('pd-tag-list', $attrs), $tags);
}

/** What happened, on one line. @param list<Html> $items from timeline_item() */
function timeline(array $items, mixed ...$attrs): Html
{
    return tag('ol', with_class('pd-timeline', $attrs), $items);
}

/** @param 'default'|'primary'|'success'|'warning'|'destructive' $tone */
function timeline_item(string $title, ?string $time = null, ?string $icon = null, string $tone = 'default', mixed $body = null, mixed ...$attrs): Html
{
    return tag('li', with_class('pd-timeline-item', $attrs) + ['data-tone' => $tone === 'default' ? null : $tone], [
        tag('span', ['class' => 'pd-timeline-mark'], $icon === null ? null : icon($icon)),
        tag('div', ['class' => 'pd-timeline-content'], [
            tag('p', ['class' => 'pd-timeline-title'], $title),
            $time === null ? null : tag('p', ['class' => 'pd-timeline-time'], $time),
            $body === null ? null : tag('div', ['class' => 'pd-timeline-body'], $body),
        ]),
    ]);
}

/**
 * Folders in folders. A node is ['id' => .., 'label' => .., 'note' => .., 'icon' => .., 'children' => [..]]; one with children
 * is a folder. $open has the ids of the folders that are open.
 *
 * @param list<array{id: string|int, label: string, note?: string, icon?: string, children?: array<mixed>}> $nodes
 * @param list<string|int> $open
 */
function tree(string $label, array $nodes, string|int|null $selected = null, array $open = [], mixed ...$attrs): Html
{
    return tag('ul', with_class('pd-tree', $attrs) + ['role' => 'tree', 'aria-label' => $label], tree_lines($nodes, (string) ($selected ?? ''), array_map(strval(...), $open)));
}

/** @param array<mixed> $nodes @param list<string> $open @return list<Html> */
function tree_lines(array $nodes, string $selected, array $open): array
{
    $all = [];
    foreach ($nodes as $node) {
        $id = (string) $node['id'];
        $folder = isset($node['children']);
        $icon = $node['icon'] ?? ($folder ? 'folder' : null);
        $all[] = tag('li', [
            'role' => 'treeitem',
            'data-value' => $id,
            'aria-expanded' => $folder ? (in_array($id, $open, true) ? 'true' : 'false') : null,
            'aria-selected' => $id === $selected ? 'true' : 'false',
        ], [
            tag('span', ['class' => 'pd-tree-row'], [
                $folder ? icon('chevron-right', class: 'pd-tree-arrow') : tag('span', ['class' => 'pd-tree-space'], null),
                $icon === null ? null : icon($icon, class: 'pd-tree-folder'),
                tag('span', ['class' => 'pd-tree-name'], (string) $node['label']),
                isset($node['note']) ? tag('span', ['class' => 'pd-tree-note'], (string) $node['note']) : null,
            ]),
            $folder ? tag('ul', ['role' => 'group'], tree_lines($node['children'], $selected, $open)) : null,
        ]);
    }
    return $all;
}

/**
 * Bars, lines or areas, drawn by the script from a table of the numbers, which is also what a screen reader reads. $data is a
 * list of rows, $x the key of the names along the bottom, and $series is key => name, or key => ['label' => .., 'color' => ..].
 * $suffix stands after the numbers of the axis; $format writes those of the table and the box under the mouse.
 *
 * @param 'bar'|'line'|'area' $kind
 * @param list<array<string, mixed>> $data
 * @param array<string, string|array{label: string, color?: string}> $series
 */
function chart(
    string $kind,
    string $label,
    array $data,
    string $x,
    array $series,
    ?callable $format = null,
    int $height = 240,
    bool $stacked = false,
    bool $legend = false,
    ?string $suffix = null,
    mixed ...$attrs,
): Html {
    $format ??= amount(...);
    $head = [tag('th', ['scope' => 'col'], $x)];
    $at = 0;
    foreach ($series as $one) {
        $one = is_array($one) ? $one : ['label' => $one];
        $head[] = tag('th', ['scope' => 'col', 'data-color' => isset($one['color']) ? chart_colour($one['color'], $at) : null], $one['label']);
        $at++;
    }
    $rows = [];
    foreach ($data as $row) {
        $cells = [tag('th', ['scope' => 'row'], (string) $row[$x])];
        foreach (array_keys($series) as $key) {
            $n = $row[$key] ?? 0;
            $cells[] = tag('td', ['data-value' => (string) $n], $format($n));
        }
        $rows[] = tag('tr', [], $cells);
    }
    return tag('figure', with_class('pd-chart', $attrs) + [
        'data-kind' => in_array($kind, ['line', 'area'], true) ? $kind : 'bar',
        'data-height' => (string) $height,
        'data-stacked' => $stacked,
        'data-legend' => $legend,
        'data-suffix' => $suffix,
    ], tag('div', ['class' => 'pd-chart-data'], tag('table', [], [
        tag('caption', [], $label),
        tag('thead', [], tag('tr', [], $head)),
        tag('tbody', [], $rows),
    ])));
}

/**
 * Parts of a whole, up to five, with the numbers beside the ring. $parts is name => value.
 *
 * @param array<int|string, int|float> $parts
 * @param list<string> $colours
 */
function donut_chart(string $label, array $parts, ?string $total = null, ?string $totalLabel = null, ?callable $format = null, array $colours = [], mixed ...$attrs): Html
{
    $format ??= amount(...);
    $sum = array_sum($parts);
    $lines = [];
    $at = 0;
    foreach ($parts as $name => $value) {
        $colour = chart_colour($colours[$at] ?? null, $at);
        $lines[] = tag('li', ['data-value' => (string) $value, 'data-color' => isset($colours[$at]) ? $colour : null], [
            tag('span', ['class' => 'pd-chart-key', 'aria-hidden' => 'true', 'style' => "--pd-colour:$colour"], null),
            tag('span', ['class' => 'pd-chart-name'], (string) $name),
            tag('b', [], $format($value)),
            tag('span', ['class' => 'pd-chart-share'], ($sum ? round($value / $sum * 100) : 0) . '%'),
        ]);
        $at++;
    }
    return tag('figure', with_class('pd-chart', $attrs) + ['data-kind' => 'donut', 'aria-label' => $label], [
        tag('div', ['class' => 'pd-chart-ring', 'aria-hidden' => 'true'], tag('span', ['class' => 'pd-chart-total'], [
            tag('b', [], $total ?? $format($sum)),
            $totalLabel === null ? null : tag('span', [], $totalLabel),
        ])),
        tag('ul', ['class' => 'pd-chart-parts'], $lines),
    ]);
}

/**
 * The largest first, with names and numbers written out. With $top the smaller ones are added up into one line at the end.
 *
 * @param array<int|string, int|float> $items name => value
 */
function rank_bars(string $label, array $items, ?int $top = null, string $rest = 'Other', ?callable $format = null, mixed ...$attrs): Html
{
    $format ??= amount(...);
    arsort($items);
    $lines = [];
    foreach ($items as $name => $value) {
        $lines[] = [(string) $name, $value, false];
    }
    if ($top !== null && count($lines) > $top + 1) {
        $left = array_sum(array_column(array_slice($lines, $top), 1));
        $lines = [...array_slice($lines, 0, $top), [$rest, $left, true]];
    }
    $most = max([0, ...array_column($lines, 1)]) ?: 1;
    return tag('ol', with_class('pd-chart', $attrs) + ['data-kind' => 'rank', 'aria-label' => $label], array_map(static fn(array $l) => tag('li', ['data-other' => $l[2]], [
        tag('span', ['class' => 'pd-rank-head'], [tag('span', [], $l[0]), tag('b', [], $format($l[1]))]),
        tag('span', ['class' => 'pd-rank-bar', 'aria-hidden' => 'true'], tag('span', ['style' => 'width:' . round(max(0, $l[1]) / $most * 100, 2) . '%'], null)),
    ]), $lines));
}

/** A small line without axes, beside a number. @param list<int|float> $values */
function sparkline(string $label, array $values, ?string $color = null, mixed ...$attrs): Html
{
    [$low, $high] = $values ? [min($values), max($values)] : [0, 0];
    $points = [];
    foreach (array_values($values) as $i => $v) {
        $points[] = round($i / max(1, count($values) - 1) * 100, 2) . ',' . round(28 - ($v - $low) / (($high - $low) ?: 1) * 24, 2);
    }
    return new Html('<svg' . attrs(with_class('pd-sparkline', $attrs) + [
        'role' => 'img',
        'aria-label' => $label,
        'viewBox' => '0 0 100 32',
        'preserveAspectRatio' => 'none',
        'style' => $color === null ? null : 'stroke:' . chart_colour($color, 0),
    ]) . '><polyline' . attrs(['points' => implode(' ', $points)]) . '/></svg>');
}

/**
 * How full something is. Without $valueText it says the part in percent.
 *
 * @param 'default'|'success'|'warning'|'destructive' $tone
 */
function meter(string $label, int|float $value, int|float $min = 0, int|float $max = 100, string $tone = 'default', ?string $valueText = null, mixed ...$attrs): Html
{
    $part = round(max(0, min(100, ($value - $min) / (($max - $min) ?: 1) * 100)), 2);
    return tag('div', with_class('pd-meter', $attrs) + [
        'role' => 'meter',
        'aria-label' => $label,
        'aria-valuemin' => (string) $min,
        'aria-valuemax' => (string) $max,
        'aria-valuenow' => (string) $value,
        'aria-valuetext' => $valueText,
        'data-tone' => $tone === 'default' ? null : $tone,
        'style' => "--pd-value:$part",
    ], [
        tag('span', ['class' => 'pd-meter-label', 'aria-hidden' => 'true'], $label),
        tag('span', ['class' => 'pd-meter-value', 'aria-hidden' => 'true'], $valueText ?? round($part) . '%'),
        new Html('<div class="pd-meter-track"></div>'),
    ]);
}

/**
 * A year of days. $days is how much on which day, by dates such as 2026-03-04, and $end is the last one shown. Without script
 * one line says how much there was. $pick makes a press on a day send pd:pick.
 *
 * @param array<string, int|float> $days
 * @param array{int, int, int, int} $steps from how many on a square gets its first to fourth size
 * @param array{string, string} $unit one and several of what is counted
 */
function heatmap(
    string $label,
    array $days,
    string $end,
    int $weeks = 53,
    array $steps = [1, 3, 6, 10],
    array $unit = ['entry', 'entries'],
    int $weekStart = 1,
    string $locale = 'en-GB',
    bool $pick = false,
    mixed ...$attrs,
): Html {
    $total = array_sum($days);
    $on = count(array_filter($days, static fn($n) => $n > 0));
    return tag('div', with_class('pd-heatmap', $attrs) + [
        'data-label' => $label,
        'data-end' => $end,
        'data-weeks' => $weeks === 53 ? null : (string) $weeks,
        'data-steps' => $steps === [1, 3, 6, 10] ? null : implode(',', $steps),
        'data-unit' => implode('|', $unit),
        'data-week-start' => $weekStart === 1 ? null : (string) $weekStart,
        'data-locale' => $locale === 'en-GB' ? null : $locale,
        'data-pick' => $pick,
        'data-days' => json_encode((object) $days, JSON_THROW_ON_ERROR | JSON_INVALID_UTF8_SUBSTITUTE),
    ], tag('p', ['class' => 'pd-heatmap-plain'], "$label: " . amount($total) . ' ' . $unit[$total == 1 ? 0 : 1] . ' on ' . amount($on) . ($on === 1 ? ' day.' : ' days.')));
}

/** A value of a row, whether it is a list or an object. @param array<mixed>|object $row */
function value_of(array|object $row, string $key): mixed
{
    return is_array($row) ? $row[$key] ?? null : $row->$key ?? null;
}

/**
 * Rows that sort, can be chosen and come in numbered pages. A column is its name, or ['head' => .., 'align' => 'end',
 * 'cell' => fn ($row), 'sort' => true or fn ($row)]. With 'href' its head is a link that asks the server, and 'sorted' says
 * 'ascending' or 'descending'. $name makes a checkbox in every row that a form sends. $detail gives what a row shows under
 * itself, or null. $size 0 makes no pages: give your own in $foot, such as pagination().
 *
 * @param array<string, string|array{head: string, align?: string, cell?: callable, sort?: bool|callable, href?: string, sorted?: string}> $columns
 * @param iterable<array<string, mixed>|object> $rows
 * @param list<string|int> $chosen
 */
function data_table(
    string $label,
    array $columns,
    iterable $rows,
    string|\Closure $id = 'id',
    ?string $name = null,
    array $chosen = [],
    ?\Closure $detail = null,
    ?\Closure $rowName = null,
    int $size = 10,
    string $noun = 'rows',
    mixed $empty = null,
    string|int|null $active = null,
    bool $loading = false,
    mixed $foot = null,
    mixed ...$attrs,
): Html {
    $columns = array_map(static fn($c) => is_array($c) ? $c : ['head' => $c], $columns);
    $rows = is_array($rows) ? array_values($rows) : iterator_to_array($rows, false);
    $chosen = array_map(strval(...), $chosen);
    $wide = count($columns) + ($name === null ? 0 : 1) + ($detail === null ? 0 : 1);
    $pick = static fn(mixed $inside) => tag('td', ['class' => 'pd-data-table-pick'], $inside);
    $body = [];
    if ($loading) {
        for ($i = 0; $i < ($size ?: 5); $i++) {
            $cells = [$name === null ? null : $pick(null), $detail === null ? null : $pick(null)];
            foreach ($columns as $c) {
                $cells[] = tag('td', ['data-align' => $c['align'] ?? null], new Html('<span class="pd-skeleton"></span>'));
            }
            $body[] = tag('tr', [], $cells);
        }
    }
    foreach ($loading ? [] : $rows as $row) {
        $key = (string) ($id instanceof \Closure ? $id($row) : value_of($row, $id));
        $called = (string) ($rowName === null ? $key : $rowName($row));
        $more = $detail === null ? null : $detail($row);
        $cells = [
            $name === null ? null : $pick(new Html('<input' . attrs([
                'type' => 'checkbox', 'class' => 'pd-checkbox', 'name' => "{$name}[]", 'value' => $key,
                'checked' => in_array($key, $chosen, true), 'aria-label' => "Choose $called",
            ]) . '>')),
            $detail === null ? null : $pick($more === null ? null : tag('button', [
                'type' => 'button', 'class' => 'pd-button pd-row-more', 'data-variant' => 'ghost', 'data-size' => 'icon-sm',
                'aria-expanded' => 'false', 'aria-label' => "More of $called",
            ], icon('chevron-right'))),
        ];
        foreach ($columns as $k => $c) {
            $inside = text(isset($c['cell']) ? $c['cell']($row) : value_of($row, $k));
            $by = $c['sort'] ?? null;
            $cells[] = tag('td', [
                'data-align' => $c['align'] ?? null,
                'data-sort' => $by instanceof \Closure ? (string) $by($row) : null,
                'data-nowrap' => one_piece($inside),
            ], new Html($inside));
        }
        $body[] = tag('tr', [
            'data-selected' => $name !== null && in_array($key, $chosen, true),
            'data-active' => $active !== null && (string) $active === $key,
            'data-value' => $name === null ? $key : null,
        ], $cells);
        if ($more !== null) {
            $body[] = tag('tr', ['class' => 'pd-row-detail'], tag('td', ['colspan' => (string) $wide], tag('div', ['class' => 'pd-row-detail-fold'], tag('div', ['class' => 'pd-row-detail-inside'], $more))));
        }
    }
    $head = [
        $name === null ? null : tag('th', ['scope' => 'col', 'class' => 'pd-data-table-pick'], new Html('<input type="checkbox" class="pd-checkbox pd-row-all" aria-label="Choose all rows on this page">')),
        $detail === null ? null : tag('th', ['scope' => 'col', 'class' => 'pd-data-table-pick'], tag('span', ['class' => 'pd-sr-only'], 'More')),
    ];
    foreach ($columns as $c) {
        $link = $c['href'] ?? null;
        $sorts = $link !== null || ($c['sort'] ?? false);
        $inside = [$c['head'], $sorts ? icon('arrows-sort') : null];
        $head[] = tag('th', [
            'scope' => 'col',
            'data-align' => $c['align'] ?? null,
            'aria-sort' => $sorts ? $c['sorted'] ?? 'none' : null,
        ], !$sorts ? $c['head'] : ($link !== null
            ? tag('a', ['class' => 'pd-sort', 'href' => $link], $inside)
            : tag('button', ['type' => 'button', 'class' => 'pd-sort'], $inside)));
    }
    return tag('div', with_class('pd-data-table', $attrs) + [
        'data-size' => $size && !$loading ? (string) $size : null,
        'data-noun' => $noun === 'rows' ? null : $noun,
    ], [
        tag('div', ['class' => 'pd-table-frame'], tag('div', ['class' => 'pd-table-box', 'role' => 'region', 'aria-label' => $label, 'tabindex' => '0'], tag('table', [
            'class' => 'pd-table',
            'aria-label' => $label,
            'aria-rowcount' => (string) (count($rows) + 1),
            'aria-busy' => $loading ? 'true' : null,
        ], [tag('thead', [], tag('tr', [], $head)), tag('tbody', [], $body)]))),
        $empty === null ? null : tag('div', ['class' => 'pd-data-table-empty', 'hidden' => $loading || count($rows) > 0], $empty),
        $foot ?? ($size && !$loading ? new Html('<div class="pd-pagination"></div>') : null),
    ]);
}

/**
 * Where a picture, a video or a file may come from: as address(), and also a drawing, a sound or a document written into the
 * address itself (data:), or one the browser holds (blob:). Never a page that could run.
 */
function source(string $url): string
{
    $bare = (string) preg_replace('/[\x00-\x20\x7f]+/', '', $url);
    $held = preg_match('~^(blob:|data:(image|audio|video)/|data:(application/(pdf|zip|octet-stream)|text/(plain|markdown|csv))[;,])~i', $bare);
    return $held ? $url : address($url);
}

/** A tag whose addresses may hold the file itself. @param array<int|string, mixed> $attrs @param array<string, ?string> $from */
function from_source(string $name, array $attrs, array $from, mixed $inside = null): Html
{
    $out = "<$name" . attrs($attrs);
    foreach ($from as $key => $url) {
        $out .= $url === null ? '' : " $key=\"" . text(source($url)) . '"';
    }
    return new Html($out . '>' . (in_array($name, ['img', 'input'], true) ? '' : text($inside) . "</$name>"));
}

/**
 * Slides that snap into place. A slide is ['src' => ..., 'alt' => ...] for a picture, or anything else that may stand in a tag.
 * $autoplay is milliseconds on each slide, 0 stays still.
 *
 * @param list<mixed> $slides
 */
function carousel(
    string $label,
    array $slides,
    bool $loop = false,
    int $autoplay = 0,
    int $index = 0,
    bool $thumbnails = false,
    mixed ...$attrs,
): Html {
    $all = count($slides);
    $small = [];
    $big = [];
    foreach (array_values($slides) as $i => $slide) {
        $picture = is_array($slide) && isset($slide['src']);
        $big[] = tag('div', ['class' => 'pd-carousel-slide', 'aria-label' => ($i + 1) . " of $all"],
            $picture ? from_source('img', ['alt' => $slide['alt'] ?? ''], ['src' => $slide['src']]) : $slide);
        if ($thumbnails && $picture) {
            $small[] = tag('button', ['type' => 'button', 'aria-label' => 'Show ' . ($slide['alt'] ?? 'slide ' . ($i + 1))],
                from_source('img', ['alt' => '', 'draggable' => 'false'], ['src' => $slide['thumb'] ?? $slide['src']]));
        }
    }
    return tag('section', with_class('pd-carousel', $attrs) + [
        'aria-label' => $label,
        'data-loop' => $loop,
        'data-autoplay' => $autoplay ?: null,
        'data-index' => $index ?: null,
    ], [
        tag('div', ['class' => 'pd-carousel-viewport', 'tabindex' => '0'], $big),
        tag('div', ['class' => 'pd-carousel-controls'], [
            icon_button('Previous slide', 'chevron-left', 'outline', 'icon', ...['class' => 'pd-carousel-prev', 'data-tip' => 'Previous slide']),
            tag('nav', ['class' => 'pd-carousel-pages', 'aria-label' => 'Slides']),
            $autoplay ? icon_button('Stop the slides', 'player-pause', 'ghost', 'icon', ...['class' => 'pd-carousel-play', 'data-tip' => 'Stop the slides']) : null,
            icon_button('Next slide', 'chevron-right', 'outline', 'icon', ...['class' => 'pd-carousel-next', 'data-tip' => 'Next slide']),
        ]),
        $small ? tag('div', ['class' => 'pd-carousel-thumbnails'], $small) : null,
    ]);
}

/**
 * One picture or video at a time over the page. Open it with a button: data-pd-lightbox="<id>", data-index="2", and for a
 * browser without the script commandfor and command="show-modal". An item is ['src', 'alt'] and may have 'type' => 'video',
 * 'caption', 'poster' and 'name' (of the file when it is saved).
 *
 * @param list<array<string, mixed>>|null $items null takes them from the triggers
 */
function lightbox(string $id, ?array $items = null, string $label = 'Media viewer', bool $loop = false, mixed ...$attrs): Html
{
    $list = $items === null ? null : tag('ul', ['class' => 'pd-lightbox-items'], array_map(static fn(array $item) => tag('li', [], [
        from_source('a', array_filter([
            'data-type' => ($item['type'] ?? null) === 'video' ? 'video' : null,
            'data-name' => $item['name'] ?? null,
        ]), ['href' => $item['src'], 'data-poster' => $item['poster'] ?? null], $item['alt']),
        isset($item['caption']) ? tag('p', [], $item['caption']) : null,
    ]), array_values($items)));
    return tag('dialog', with_class('pd-dialog pd-lightbox', $attrs) + [
        'id' => $id,
        'closedby' => 'any',
        'aria-label' => $label,
        'data-loop' => $loop,
    ], $list);
}

/**
 * Pictures and videos in a grid that open large. With $size the grid comes in numbered pages. The items are those of
 * lightbox(), and 'thumb' is a smaller picture for the grid.
 *
 * @param list<array<string, mixed>> $items
 */
function gallery(string $label, array $items, ?int $size = null, string $noun = 'items', ?string $id = null, mixed ...$attrs): Html
{
    $id ??= 'gallery-' . id_of($label);
    $tiles = [];
    foreach (array_values($items) as $i => $item) {
        $video = ($item['type'] ?? null) === 'video';
        $still = $item['thumb'] ?? ($video ? $item['poster'] ?? null : $item['src']);
        $tiles[] = tag('li', [], from_source('a', array_filter([
            'class' => 'pd-gallery-tile',
            'data-pd-lightbox' => $id,
            'data-index' => (string) $i,
            'data-type' => $video ? 'video' : null,
            'data-alt' => $item['alt'],
            'data-caption' => $item['caption'] ?? null,
            'data-name' => $item['name'] ?? null,
            'aria-label' => ($video ? 'Play ' : 'Open ') . $item['alt'],
        ], static fn($x) => $x !== null), ['href' => $item['src'], 'data-poster' => $item['poster'] ?? null], [
            $still === null
                ? from_source('video', ['muted' => true, 'playsinline' => true, 'preload' => 'metadata', 'aria-hidden' => 'true', 'tabindex' => '-1'], ['src' => $item['src']])
                : from_source('img', ['alt' => '', 'loading' => 'lazy'], ['src' => $still]),
            $video ? tag('span', ['class' => 'pd-gallery-play', 'aria-hidden' => 'true']) : null,
        ]));
    }
    return tag('div', with_class('pd-gallery', $attrs) + ['data-size' => $size, 'data-noun' => $noun === 'items' ? null : $noun], [
        tag('ul', ['class' => 'pd-gallery-grid', 'aria-label' => $label], $tiles),
        lightbox($id, label: $label),
    ]);
}

/** What kind of file it is. The media type wins; the name is only asked without one. */
function file_kind(string $name, ?string $type = null): string
{
    if ($type !== null && $type !== '') {
        $major = explode('/', $type)[0];
        if (in_array($major, ['image', 'video', 'audio'], true)) {
            return $major;
        }
        if ($type === 'application/pdf') {
            return 'pdf';
        }
        // A page of markup is read, never run.
        return $major === 'text' || preg_match('~[/+](json|xml)$~D', $type) ? 'text' : 'other';
    }
    foreach ([
        'image' => 'png|jpe?g|webp|gif|avif|svg|bmp',
        'video' => 'mp4|webm|mov|m4v|ogv',
        'audio' => 'mp3|wav|ogg|m4a|aac|flac',
        'pdf' => 'pdf',
        'text' => 'txt|md|csv|tsv|json|log|xml|ya?ml|ini|toml',
    ] as $kind => $endings) {
        if (preg_match("/\\.($endings)\$/iD", $name)) {
            return $kind;
        }
    }
    return 'other';
}

/**
 * Shows a file where it is: picture, video, sound, PDF or text; anything else can be downloaded. $size is in bytes. With
 * $text the words stand in the page; without it the script fetches them from $src.
 */
function file_preview(string $name, string $src, ?string $type = null, ?int $size = null, ?string $text = null, mixed ...$attrs): Html
{
    $download = from_source('a', ['class' => 'pd-button', 'data-variant' => 'outline', 'data-size' => 'sm', 'download' => $name],
        ['href' => $src], [icon('download'), ' Download']);
    $words = static fn(string $all) => [
        // A first empty line stays.
        new Html('<pre class="pd-file-preview-text" tabindex="0" aria-label="' . text($name) . '">' . "\n" . text(first_letters($all, 100_000)) . '</pre>'),
        first_letters($all, 100_000) === $all ? null : tag('p', ['class' => 'pd-file-preview-more'], 'Only the beginning is shown.'),
    ];
    $kind = file_kind($name, $type);
    $body = match ($kind) {
        'image' => from_source('img', ['alt' => $name], ['src' => $src]),
        'video' => from_source('video', ['aria-label' => $name, 'controls' => true, 'playsinline' => true, 'preload' => 'metadata'], ['src' => $src]),
        'audio' => from_source('audio', ['aria-label' => $name, 'controls' => true, 'preload' => 'metadata'], ['src' => $src]),
        'pdf' => from_source('iframe', ['title' => $name], ['src' => $src]),
        'text' => $text !== null ? $words($text) : from_source('div', ['data-name' => $name], ['data-pd-text' => $src]),
        default => tag('div', ['class' => 'pd-file-preview-fallback'], [
            icon('file'),
            tag('p', [], 'There is no preview for this kind of file.'),
            $download,
        ]),
    };
    return tag('div', with_class('pd-file-preview', $attrs), [
        tag('div', ['class' => 'pd-file-preview-header'], [
            tag('p', ['class' => 'pd-file-preview-name', 'title' => $name], $name),
            $size === null ? null : tag('span', ['class' => 'pd-file-preview-size'], file_size($size)),
            $download,
        ]),
        tag('div', ['class' => 'pd-file-preview-body'], $body),
    ]);
}

/** The first letters of a text, whole ones. */
function first_letters(string $text, int $most): string
{
    if (strlen($text) <= $most) {
        return $text;
    }
    $letters = preg_split('//u', $text, $most + 1, PREG_SPLIT_NO_EMPTY);
    if ($letters === false) {
        return substr($text, 0, $most);
    }
    return count($letters) <= $most ? $text : implode('', array_slice($letters, 0, $most));
}

/**
 * Two pictures of one size over each other and a line to pull between them. $value is how much of the first shows, 0 to 100;
 * with $name a form sends it.
 *
 * @param array{src: string, alt: string, label?: string} $before
 * @param array{src: string, alt: string, label?: string} $after
 */
function image_compare(
    array $before,
    array $after,
    int|float $value = 50,
    ?string $name = null,
    string $label = 'Compare the two pictures',
    mixed ...$attrs,
): Html {
    $value = round(max(0, min(100, $value)));
    $tag = static fn(array $p, string $side) => isset($p['label'])
        ? tag('span', ['class' => 'pd-badge pd-image-compare-label', 'data-side' => $side], $p['label'])
        : null;
    $attrs['style'] = trim("--pd-at: $value; " . ($attrs['style'] ?? ''));
    return tag('div', with_class('pd-image-compare', $attrs), [
        from_source('img', ['alt' => $after['alt'], 'draggable' => 'false'], ['src' => $after['src']]),
        from_source('img', ['class' => 'pd-image-compare-before', 'alt' => $before['alt'], 'draggable' => 'false'], ['src' => $before['src']]),
        $tag($before, 'before'),
        $tag($after, 'after'),
        new Html('<input' . attrs([
            'type' => 'range', 'name' => $name, 'min' => '0', 'max' => '100', 'value' => (string) $value,
            'aria-label' => $label, 'aria-valuetext' => "$value% of the first picture",
        ]) . '>'),
        tag('span', ['class' => 'pd-image-compare-handle', 'aria-hidden' => 'true'],
            tag('span', ['class' => 'pd-image-compare-knob'], icon('arrows-horizontal'))),
    ]);
}

/**
 * Code or a log, line by line. The numbers are not selected or copied with it. $tones marks lines: [number => 'error'], or a
 * function of the line and its number that gives 'error', 'warning', 'success' or null.
 *
 * @param array<int, string>|\Closure|null $tones
 */
function code_block(
    string $label,
    string $code,
    bool $numbers = true,
    int $start = 1,
    array|\Closure|null $tones = null,
    bool $wrap = false,
    mixed $actions = null,
    mixed ...$attrs,
): Html {
    $lines = preg_split('/\r?\n/', (string) preg_replace('/\r?\n$/D', '', $code)) ?: [''];
    $rows = [];
    foreach ($lines as $i => $line) {
        $n = $start + $i;
        $rows[] = tag('span', [
            'class' => 'pd-code-line',
            'data-tone' => $tones instanceof \Closure ? $tones($line, $n) : $tones[$n] ?? null,
        ], [
            $numbers ? tag('span', ['class' => 'pd-code-number', 'aria-hidden' => 'true'], $n) : null,
            tag('span', ['class' => 'pd-code-text'], $line),
        ]);
    }
    $attrs['style'] = trim('--pd-digits: ' . strlen((string) ($start + count($lines) - 1)) . '; ' . ($attrs['style'] ?? ''));
    return tag('figure', with_class('pd-code-block', $attrs) + ['data-wrap' => $wrap], [
        tag('figcaption', [], [
            tag('span', ['class' => 'pd-code-name'], $label),
            $actions,
            icon_button('Wrap long lines', 'text-wrap', 'ghost', 'icon-sm', ...['class' => 'pd-code-block-wrap', 'data-tip' => 'Wrap long lines', 'aria-pressed' => $wrap ? 'true' : 'false']),
            icon_button('Copy', 'copy', 'ghost', 'icon-sm', ...['class' => 'pd-code-block-copy', 'data-tip' => 'Copy']),
        ]),
        tag('div', ['class' => 'pd-code-box', 'role' => 'region', 'aria-label' => $label, 'tabindex' => '0'],
            tag('pre', [], tag('code', [], $rows))),
    ]);
}

/**
 * How one text became another, by line and by word. The script compares them; without it both are shown.
 *
 * @param 'unified'|'split' $view
 * @param int $context lines round a change that stay in sight
 */
function diff_view(string $label, string $before, string $after, string $view = 'unified', int $context = 3, mixed ...$attrs): Html
{
    // A browser leaves out a first line break in <pre>, so one is written for it to leave out.
    $pre = static fn(string $class, string $name, string $words) => new Html("<pre class=\"$class\" aria-label=\"$name\">\n" . text($words) . '</pre>');
    return tag('div', with_class('pd-diff-view', $attrs) + ['data-view' => $view, 'data-context' => $context === 3 ? null : (string) $context], [
        tag('div', ['class' => 'pd-diff-head'], tag('span', ['class' => 'pd-diff-name'], $label)),
        $pre('pd-diff-before', 'Before', $before),
        $pre('pd-diff-after', 'After', $after),
    ]);
}

// ---- Boards: a month, a plan over days, and things to put in another order

/** What is taken to move a line, a card, a tile or a row. */
function grip(string $name, bool $disabled = false): Html
{
    return tag('button', ['class' => 'pd-grip', 'type' => 'button', 'aria-label' => "Move $name", 'disabled' => $disabled], icon('grip-vertical'));
}

/**
 * A month with what happens in it. Without script it is the list of the events; with it a grid that the keys walk.
 * JavaScript hears pd:day, pd:event and pd:month.
 *
 * @param list<array{id: string|int, title: string, date: string, end?: ?string, tone?: string}> $events dates as 2027-01-31
 * @param 'monday'|'sunday' $weekStart
 */
function month_calendar(
    array $events = [],
    ?string $month = null,
    ?string $today = null,
    string $weekStart = 'monday',
    int $max = 3,
    string $label = 'Calendar',
    mixed ...$attrs,
): Html {
    $lines = [];
    foreach ($events as $e) {
        $from = day($e['date']);
        if ($from === null) {
            continue;
        }
        $lines[] = tag('li', ['data-id' => $e['id'], 'data-date' => $from, 'data-end' => day($e['end'] ?? null), 'data-tone' => $e['tone'] ?? null], [
            tag('time', ['datetime' => $from], date('j M Y', (int) strtotime($from))),
            ' ',
            tag('span', [], $e['title']),
        ]);
    }
    return tag('div', with_class('pd-month', $attrs) + [
        'data-month' => $month === null ? null : substr($month, 0, 7),
        'data-today' => day($today),
        'data-week-start' => $weekStart === 'sunday' ? 'sunday' : null,
        'data-max' => $max === 3 ? null : $max,
        'data-label' => $label,
    ], tag('ul', ['class' => 'pd-month-list'], $lines));
}

/**
 * Tasks over days. A bar is dragged, or moved with the arrows a day and with Page Up and Page Down a week. With $name a form
 * sends name[id][start] and name[id][end]. JavaScript hears pd:move.
 *
 * @param list<array{id: string|int, name: string, start: string, end: string, tone?: string}> $tasks dates as 2027-01-31
 */
function gantt(
    string $label,
    array $tasks,
    int $dayWidth = 32,
    ?string $today = null,
    bool $disabled = false,
    ?string $name = null,
    mixed ...$attrs,
): Html {
    $utc = new \DateTimeZone('UTC');
    $number = static fn(string $d): int => intdiv((new \DateTimeImmutable($d, $utc))->getTimestamp(), 86400);
    $on = static fn(int $n, string $how): string => gmdate($how, $n * 86400);
    $now = $number(day($today) ?? date('Y-m-d'));
    $all = [];
    foreach ($tasks as $t) {
        $a = $number((string) day($t['start']));
        $all[] = ['id' => (string) $t['id'], 'name' => $t['name'], 'tone' => $t['tone'] ?? null, 'a' => $a, 'b' => max($a, $number((string) day($t['end'])))];
    }
    $from = ($all ? min(array_column($all, 'a')) : $now) - 7;
    $to = ($all ? max(array_column($all, 'b')) : $now) + 7;
    $days = [tag('div', ['class' => 'pd-gantt-name'], '')];
    for ($d = $from; $d <= $to; $d++) {
        $date = (int) $on($d, 'j');
        $days[] = tag('div', ['class' => 'pd-gantt-day', 'data-weekend' => (int) $on($d, 'N') > 5, 'data-today' => $d === $now], [
            tag('span', [], $d === $from || $date === 1 ? $on($d, 'M') : ''),
            (string) $date,
        ]);
    }
    $lines = [];
    foreach ($all as $t) {
        $len = $t['b'] - $t['a'] + 1;
        $lines[] = tag('li', [], [
            tag('span', ['class' => 'pd-gantt-name'], tag('span', ['title' => $t['name']], $t['name'])),
            tag('div', ['class' => 'pd-gantt-lane'], [
                tag('span', ['class' => 'pd-gantt-today', 'aria-hidden' => 'true', 'hidden' => $now < $from || $now > $to], ''),
                tag('button', [
                    'class' => 'pd-gantt-bar',
                    'type' => 'button',
                    'data-id' => $t['id'],
                    'data-name' => $t['name'],
                    'data-start' => $on($t['a'], 'Y-m-d'),
                    'data-end' => $on($t['b'], 'Y-m-d'),
                    'data-tone' => $t['tone'],
                    'aria-label' => "{$t['name']}, {$on($t['a'], 'j M')} to {$on($t['b'], 'j M Y')}",
                    'aria-roledescription' => 'task bar',
                    'aria-disabled' => $disabled ? 'true' : null,
                    'style' => '--pd-at:' . ($t['a'] - $from) . ";--pd-len:$len",
                ], tag('span', [], $t['name'])),
            ]),
            $name === null ? null : [
                new Html('<input' . attrs(['type' => 'hidden', 'name' => "{$name}[{$t['id']}][start]", 'value' => $on($t['a'], 'Y-m-d'), 'data-gantt' => 'start']) . '>'),
                new Html('<input' . attrs(['type' => 'hidden', 'name' => "{$name}[{$t['id']}][end]", 'value' => $on($t['b'], 'Y-m-d'), 'data-gantt' => 'end']) . '>'),
            ],
        ]);
    }
    return tag('div', with_class('pd-gantt', $attrs) + [
        'data-day-width' => $dayWidth === 32 ? null : $dayWidth,
        'data-today' => $on($now, 'Y-m-d'),
        'style' => "--pd-day:{$dayWidth}px;--pd-days:" . ($to - $from + 1) . ';--pd-today:' . ($now - $from),
    ], [
        tag('div', ['class' => 'pd-gantt-box', 'role' => 'region', 'aria-label' => $label, 'tabindex' => '0'], tag('div', ['class' => 'pd-gantt-sheet'], [
            tag('div', ['class' => 'pd-gantt-days', 'aria-hidden' => 'true', 'data-from' => $from], $days),
            tag('ul', ['class' => 'pd-gantt-rows'], $lines),
        ])),
        tag('p', ['class' => 'pd-sr-only', 'role' => 'status'], ''),
    ]);
}

/**
 * Lines put in order by dragging, or with space and the arrows. With $name a form sends the ids in their order as name[].
 * With $size the list comes in numbered pages. JavaScript hears pd:move.
 *
 * @param list<array{id: string|int, name: string, body?: mixed}> $items body is what is shown, the name without it
 */
function sortable_list(string $label, array $items, ?int $size = null, ?string $name = null, bool $disabled = false, mixed ...$attrs): Html
{
    $lines = [];
    foreach ($items as $i) {
        $lines[] = tag('li', ['class' => 'pd-sortable-item', 'data-sort-item' => $i['id'], 'data-name' => $i['name']], [
            grip($i['name'], $disabled),
            tag('div', ['class' => 'pd-sort-body'], $i['body'] ?? $i['name']),
            $name === null ? null : new Html('<input' . attrs(['type' => 'hidden', 'name' => "{$name}[]", 'value' => $i['id']]) . '>'),
        ]);
    }
    return tag('div', with_class('pd-sortable', $attrs) + ['data-size' => $size, 'data-disabled' => $disabled],
        tag('ul', ['aria-label' => $label, 'data-sort-lane' => 'list'], $lines));
}

/**
 * Columns of cards, moved within and between them. With $name a form sends name[column][] with the ids of its cards.
 * JavaScript hears pd:move.
 *
 * @param list<array{id: string, title: string, limit?: ?int, cards: list<array{id: string|int, name: string, body?: mixed}>}> $columns
 */
function kanban(string $label, array $columns, ?string $name = null, bool $disabled = false, string $empty = 'No cards', mixed ...$attrs): Html
{
    $all = [];
    foreach ($columns as $c) {
        $limit = $c['limit'] ?? null;
        $n = count($c['cards']);
        $full = $limit !== null && $n >= $limit;
        $cards = [];
        foreach ($c['cards'] as $card) {
            $cards[] = tag('li', ['class' => 'pd-kanban-card', 'data-sort-item' => $card['id'], 'data-name' => $card['name']], [
                tag('div', ['class' => 'pd-sort-body'], $card['body'] ?? $card['name']),
                grip($card['name'], $disabled),
                $name === null ? null : new Html('<input' . attrs(['type' => 'hidden', 'name' => "{$name}[{$c['id']}][]", 'value' => $card['id'], 'data-sort-input' => 'lane']) . '>'),
            ]);
        }
        $all[] = tag('div', ['class' => 'pd-kanban-column', 'data-sort-lane' => $c['id'], 'data-lane-name' => $c['title'], 'data-limit' => $limit, 'data-full' => $full], [
            tag('div', ['class' => 'pd-kanban-head'], [
                tag('h3', [], $c['title']),
                tag('span', ['class' => 'pd-kanban-count'], [
                    tag('b', [], $limit === null ? (string) $n : "$n / $limit"),
                    tag('span', ['class' => 'pd-sr-only'], $full ? ' cards, full' : ' cards'),
                ]),
            ]),
            tag('ul', ['aria-label' => $c['title'], 'data-sort-list' => true], [$cards, tag('li', ['class' => 'pd-kanban-empty'], $empty)]),
        ]);
    }
    return tag('div', with_class('pd-kanban', $attrs) + ['data-name' => $name, 'data-disabled' => $disabled],
        tag('section', ['aria-label' => $label], $all));
}

/**
 * Tiles of different sizes in one, two or four columns, by the room. With $sortable they can be put in another order, and
 * with $name a form sends their ids as name[].
 *
 * @param list<array{id: string|int, name: string, body: mixed, cols?: 1|2|4, rows?: 1|2}> $tiles
 */
function bento(string $label, array $tiles, bool $sortable = false, ?string $name = null, mixed ...$attrs): Html
{
    $all = [];
    foreach ($tiles as $t) {
        $all[] = tag('li', [
            'class' => 'pd-bento-tile',
            'data-sort-item' => $t['id'],
            'data-name' => $t['name'],
            'data-cols' => ($t['cols'] ?? 1) > 1 ? $t['cols'] : null,
            'data-rows' => ($t['rows'] ?? 1) > 1 ? $t['rows'] : null,
        ], [
            $sortable ? grip($t['name']) : null,
            tag('div', ['class' => 'pd-sort-body'], $t['body']),
            $name === null ? null : new Html('<input' . attrs(['type' => 'hidden', 'name' => "{$name}[]", 'value' => $t['id']]) . '>'),
        ]);
    }
    return tag('div', with_class('pd-bento', $attrs) + ['data-sortable' => $sortable],
        tag('ul', ['aria-label' => $label, 'data-sort-lane' => 'grid'], $all));
}

/**
 * A table to work in: cells that are changed where they stand, rows put in order by their grip, rows in groups. With $name a
 * form sends name[row][column] for every cell to edit (and name[row][group]), the rows in their order. JavaScript hears
 * pd:edit and pd:move.
 *
 * @param array<string, string|array{head: string, edit?: bool, type?: 'text'|'number', align?: 'start'|'end', cell?: callable}> $columns
 * @param iterable<array|object> $rows
 * @param array<string, string> $groups id => title
 * @param string $key the value of a row that says which one it is
 * @param string|null $rowName the value it is called by; without it the first column
 * @param string $group the value of a row that says its group
 * @param bool $regroup whether a row may be moved into another group
 */
function editable_table(
    string $label,
    array $columns,
    iterable $rows,
    string $key = 'id',
    ?string $rowName = null,
    array $groups = [],
    string $group = 'group',
    bool $regroup = true,
    bool $reorder = true,
    ?int $size = null,
    ?string $name = null,
    mixed ...$attrs,
): Html {
    $rowName ??= (string) array_key_first($columns);
    $columns = array_map(static fn($c) => is_array($c) ? $c : ['head' => $c], $columns);
    $lanes = $groups ? array_fill_keys(array_keys($groups), []) : ['rows' => []];
    foreach ($rows as $row) {
        $in = $groups ? (string) value_of($row, $group) : 'rows';
        $lanes[isset($lanes[$in]) ? $in : 'other'][] = $row;
    }
    $bodies = [];
    foreach ($lanes as $lane => $inside) {
        $title = $groups ? ($groups[$lane] ?? 'Other') : null;
        $lines = [];
        foreach ($inside as $row) {
            $id = (string) value_of($row, $key);
            $called = (string) value_of($row, $rowName);
            $cells = [];
            $first = true;
            foreach ($columns as $column => $c) {
                $value = (string) value_of($row, (string) $column);
                $custom = isset($c['cell']) ? $c['cell']($row) : null;
                if (!empty($c['edit'])) {
                    $content = tag('span', ['class' => 'pd-cell'], [
                        $custom === null ? null : tag('button', ['class' => 'pd-cell-button', 'type' => 'button'], $custom),
                        new Html('<input' . attrs([
                            'class' => 'pd-cell-input',
                            'type' => 'text',
                            'name' => $name === null ? null : "{$name}[$id][$column]",
                            'value' => $value,
                            'size' => max(4, min(16, length($value))),
                            'inputmode' => ($c['type'] ?? 'text') === 'number' ? 'decimal' : null,
                            'data-type' => ($c['type'] ?? 'text') === 'number' ? 'number' : null,
                            'data-column' => $column,
                            'aria-label' => "{$c['head']} of $called",
                            'hidden' => $custom !== null,
                        ]) . '>'),
                    ]);
                } else {
                    $content = $custom ?? $value;
                }
                if ($first && ($reorder || ($name !== null && $groups))) {
                    $content = tag('span', ['class' => 'pd-editable-first'], [
                        $reorder ? grip($called) : null,
                        $content,
                        $name === null || !$groups ? null : new Html('<input' . attrs(['type' => 'hidden', 'name' => "{$name}[$id][$group]", 'value' => $lane, 'data-sort-input' => 'group']) . '>'),
                    ]);
                }
                $first = false;
                $cells[] = tag('td', ['data-align' => $c['align'] ?? null], $content);
            }
            $lines[] = tag('tr', ['data-sort-item' => $id, 'data-name' => $called], $cells);
        }
        $n = count($lines);
        $bodies[] = tag('tbody', ['data-sort-lane' => $lane, 'data-lane-name' => $title], [
            $title === null ? null : tag('tr', ['class' => 'pd-editable-group'], tag('th', ['scope' => 'colgroup', 'colspan' => count($columns)], tag('span', [], [
                $title,
                ' ',
                tag('span', ['class' => 'pd-editable-count'], "($n)"),
            ]))),
            $lines,
            $n ? null : tag('tr', ['class' => 'pd-editable-empty'], tag('td', ['colspan' => count($columns)], 'No rows')),
        ]);
    }
    $head = [];
    foreach ($columns as $c) {
        $head[] = tag('th', ['scope' => 'col', 'data-align' => $c['align'] ?? null], $c['head']);
    }
    return tag('div', with_class('pd-editable', $attrs) + [
        'data-reorder' => $reorder,
        'data-keep-groups' => !$regroup,
        'data-size' => $size,
        'data-name' => $name,
    ], tag('div', ['class' => 'pd-table-frame'], tag('div', ['class' => 'pd-table-box', 'role' => 'region', 'aria-label' => $label, 'tabindex' => '0'],
        tag('table', ['class' => 'pd-table', 'aria-label' => $label], [tag('thead', [], tag('tr', [], $head)), $bodies]))));
}

/**
 * Panels whose border can be pulled, with the pointer or the arrows. Sizes are percent of the whole; a panel without one
 * takes an equal share of what is left. JavaScript hears pd:resize.
 *
 * @param list<array{body: mixed, size?: int|float, min?: int|float, max?: int|float, class?: string}> $panels
 * @param 'horizontal'|'vertical' $orientation
 */
function resizable(array $panels, string $orientation = 'horizontal', string $label = 'Resize', mixed ...$attrs): Html
{
    $upright = $orientation === 'vertical';
    $free = count(array_filter($panels, static fn($p) => !isset($p['size'])));
    $left = max(0, 100 - array_sum(array_column($panels, 'size')));
    $all = [];
    foreach (array_values($panels) as $i => $p) {
        if ($i > 0) {
            $all[] = tag('div', [
                'class' => 'pd-resizable-handle',
                'role' => 'separator',
                'tabindex' => '0',
                'aria-label' => $label,
                'aria-orientation' => $upright ? 'horizontal' : 'vertical',
            ], '');
        }
        $all[] = tag('div', [
            'class' => trim('pd-resizable-panel ' . ($p['class'] ?? '')),
            'style' => '--pd-size:' . round((float) ($p['size'] ?? $left / $free), 4),
            'data-min' => $p['min'] ?? null,
            'data-max' => $p['max'] ?? null,
        ], $p['body']);
    }
    return tag('div', with_class('pd-resizable', $attrs) + ['data-orientation' => $upright ? 'vertical' : 'horizontal'], $all);
}

/** One message. $mine is on the right; $first starts a run of the same person and shows who. @param 'sent'|'read'|null $state */
function chat_bubble(string $name, string $time, mixed $body, bool $mine = false, bool $first = true, ?string $state = null, mixed ...$attrs): Html
{
    return tag('div', with_class('pd-chat-bubble', $attrs) + ['data-mine' => $mine, 'data-follow' => !$first, 'data-state' => $state], [
        $mine ? null : ($first ? avatar($name, size: 'sm') : new Html('<span class="pd-chat-gap"></span>')),
        tag('div', ['class' => 'pd-chat-body'], [
            $first && !$mine ? tag('p', ['class' => 'pd-chat-name'], $name) : null,
            tag('div', ['class' => 'pd-chat-text'], $body),
            tag('p', ['class' => 'pd-chat-meta'], [
                $time,
                $state === null ? null : [
                    icon($state === 'read' ? 'checks' : 'check'),
                    tag('span', ['class' => 'pd-sr-only'], $state),
                ],
            ]),
        ]),
    ]);
}

/** Someone is writing. */
function chat_typing(string $name, mixed ...$attrs): Html
{
    return tag('div', with_class('pd-chat-typing', $attrs) + ['role' => 'status'], [
        avatar($name, size: 'sm'),
        tag('span', ['class' => 'pd-chat-dots'], [
            tag('span', ['class' => 'pd-sr-only'], "$name is writing"),
            new Html(str_repeat('<span aria-hidden="true"></span>', 3)),
        ]),
    ]);
}

/**
 * A box for a message. With paradise.js Enter sends and files are held in a list; the form posts `message` and `files[]`.
 * Handle pd:send to send it from a script. Give an $action or keep method post, or nothing takes it.
 */
function chat_composer(
    string $name = 'message',
    string $files = 'files[]',
    string $value = '',
    string $label = 'Message',
    string $placeholder = 'Write a message',
    ?string $accept = null,
    bool $attach = true,
    mixed $actions = null,
    bool $disabled = false,
    mixed ...$attrs,
): Html {
    return tag('form', with_class('pd-chat-composer', $attrs) + ['aria-label' => $label, 'method' => 'post', 'enctype' => $attach ? 'multipart/form-data' : null], [
        $attach ? tag('div', ['class' => 'pd-chat-files', 'role' => 'group', 'aria-label' => 'Attachments'], null) : null,
        // A browser leaves out the first new line of a textarea, so one stands there to be left out.
        new Html('<textarea' . attrs(['class' => 'pd-textarea', 'name' => $name, 'rows' => '1', 'aria-label' => $label, 'placeholder' => $placeholder, 'disabled' => $disabled]) . ">\n" . text($value) . '</textarea>'),
        tag('div', ['class' => 'pd-chat-tools'], [
            $attach ? [
                new Html('<input' . attrs(['type' => 'file', 'name' => $files, 'multiple' => true, 'accept' => $accept, 'aria-label' => 'Files', 'disabled' => $disabled]) . '>'),
                icon_button('Attach files', 'paperclip', ...['class' => 'pd-chat-attach', 'disabled' => $disabled]),
            ] : null,
            $actions,
            tag('p', ['class' => 'pd-chat-status', 'role' => 'status'], null),
            button('Send', icon: 'send-2', type: 'submit', class: 'pd-chat-send', disabled: $disabled),
        ]),
    ]);
}

/** A remark under a piece of work. $replies are more comment(). */
function comment(string $name, string $time, mixed $body, ?string $role = null, mixed $actions = null, mixed $replies = null, mixed ...$attrs): Html
{
    return tag('article', with_class('pd-comment', $attrs) + ['aria-label' => "Comment by $name"], [
        avatar($name),
        tag('div', ['class' => 'pd-comment-body'], [
            tag('p', ['class' => 'pd-comment-head'], [
                tag('span', ['class' => 'pd-comment-name'], $name),
                tag('span', ['class' => 'pd-comment-meta'], $role === null || $role === '' ? $time : "$role \u{00b7} $time"),
            ]),
            tag('div', ['class' => 'pd-comment-text'], $body),
            $actions === null ? null : tag('div', ['class' => 'pd-comment-actions'], $actions),
            $replies === null || $replies === [] ? null : tag('div', ['class' => 'pd-comment-replies'], $replies),
        ]),
    ]);
}

/**
 * What people think, in short. With a $name each key sends the form with its emoji, and your server counts; without one
 * paradise.js counts and sends pd:change.
 *
 * @param list<array{emoji: string, count: int, mine?: bool}> $reactions
 * @param array<string, string>|null $choices emoji => its name
 */
function reactions(string $id, array $reactions, ?array $choices = null, string $label = 'Reactions', bool $disabled = false, ?string $name = null, mixed ...$attrs): Html
{
    $choices ??= ['👍' => 'Thumbs up', '👎' => 'Thumbs down', '✅' => 'Check', '⭐' => 'Star', '🔧' => 'Wrench', '🔥' => 'Fire', '🚀' => 'Rocket', '📌' => 'Pin', '❓' => 'Question', '🎉' => 'Party popper'];
    $send = $name === null ? [] : ['type' => 'submit', 'name' => $name];
    $mine = [];
    $keys = [];
    foreach ($reactions as $r) {
        $yours = (bool) ($r['mine'] ?? false);
        if ($yours) {
            $mine[$r['emoji']] = true;
        }
        $keys[] = button(
            [tag('span', ['aria-hidden' => 'true'], $r['emoji']), tag('span', ['class' => 'pd-reaction-count', 'aria-hidden' => 'true'], $r['count'])],
            'outline',
            'sm',
            ...$send + ['class' => 'pd-reaction', 'value' => $r['emoji'], 'aria-pressed' => $yours ? 'true' : 'false', 'aria-label' => ($choices[$r['emoji']] ?? $r['emoji']) . ", {$r['count']}", 'disabled' => $disabled],
        );
    }
    $more = [];
    foreach ($choices as $emoji => $called) {
        $emoji = (string) $emoji;
        $more[] = button(
            tag('span', ['aria-hidden' => 'true'], $emoji),
            'ghost',
            'icon',
            ...$send + ['class' => 'pd-reaction-choice', 'value' => $emoji, 'aria-label' => $called, 'aria-pressed' => isset($mine[$emoji]) ? 'true' : 'false'],
        );
    }
    return tag('div', with_class('pd-reactions', $attrs) + ['role' => 'group', 'aria-label' => $label], [
        $keys,
        icon_button('Add reaction', 'plus', 'ghost', 'icon-sm', ...['class' => 'pd-reaction-add', 'popovertarget' => $id, 'aria-haspopup' => 'dialog', 'aria-expanded' => 'false', 'disabled' => $disabled]),
        tag('div', ['class' => 'pd-popover pd-reaction-picker', 'id' => $id, 'popover' => true, 'role' => 'dialog', 'tabindex' => '-1', 'data-align' => 'start'], tag('div', ['class' => 'pd-reaction-grid', 'role' => 'group', 'aria-label' => 'Add reaction'], $more)),
    ]);
}

/**
 * What happened, by day, newest first. paradise.js marks, counts and pages; without it all lines show.
 *
 * @param list<array{id: string|int, title: string, at?: string|\DateTimeInterface|null, text?: ?string, read?: bool, icon?: ?string, href?: ?string}> $items
 * @param string|\DateTimeInterface|null $now what counts as today
 */
function notification_list(array $items, int $size = 10, string $label = 'Notifications', string|\DateTimeInterface|null $now = null, ?Html $empty = null, string $noun = 'notifications', mixed ...$attrs): Html
{
    $date = static function (mixed $at): ?\DateTimeInterface {
        if ($at instanceof \DateTimeInterface) {
            return $at;
        }
        try {
            return $at === null || $at === '' ? null : new \DateTimeImmutable((string) $at);
        } catch (\Exception) {
            return null;
        }
    };
    $today = $date($now) ?? new \DateTimeImmutable();
    // A time written without its zone stays so: the browser reads it as its own.
    $stamp = static fn(mixed $given, \DateTimeInterface $at): string => is_string($given) ? $given : $at->format('c');
    $rows = [];
    foreach ($items as $i) {
        $rows[] = [$date($i['at'] ?? null), $i];
    }
    usort($rows, static fn($a, $b) => ($b[0]?->getTimestamp() ?? 0) <=> ($a[0]?->getTimestamp() ?? 0));
    $days = [];
    $unread = 0;
    foreach ($rows as [$at, $i]) {
        $read = (bool) ($i['read'] ?? false);
        $unread += $read ? 0 : 1;
        $title = (string) $i['title'];
        $href = $i['href'] ?? null;
        $inside = [
            ($i['icon'] ?? null) === null ? null : tag('span', ['class' => 'pd-notification-icon'], icon((string) $i['icon'])),
            tag('span', ['class' => 'pd-notification-words'], [
                tag('span', ['class' => 'pd-notification-title'], $title),
                ($i['text'] ?? null) === null ? null : tag('span', ['class' => 'pd-notification-text'], $i['text']),
            ]),
            tag('span', ['class' => 'pd-notification-time'], [
                $read ? null : tag('span', ['class' => 'pd-sr-only'], 'Unread '),
                $at === null ? null : tag('time', ['datetime' => $stamp($i['at'], $at)], $at->format('H:i')),
            ]),
        ];
        $days[$at?->format('Y-m-d') ?? ''][] = tag('li', ['class' => 'pd-notification', 'data-id' => (string) $i['id'], 'data-unread' => !$read], [
            $href === null
                ? tag('button', ['type' => 'button', 'class' => 'pd-notification-open'], $inside)
                : tag('a', ['class' => 'pd-notification-open', 'href' => $href], $inside),
            button(new Html('<span class="pd-notification-dot" aria-hidden="true"></span>'), 'ghost', 'icon-sm', ...['class' => 'pd-notification-mark', 'aria-label' => $read ? "Mark $title as unread" : "Mark $title as read"]),
        ]);
    }
    $midnight = static fn(\DateTimeInterface $d) => strtotime($d->format('Y-m-d') . ' 00:00:00 UTC');
    $groups = [];
    foreach ($days as $day => $lines) {
        $d = $date($day);
        $ago = $d === null ? null : intdiv($midnight($today) - $midnight($d), 86400);
        $name = match (true) {
            $d === null => 'No date',
            $ago === 0 => 'Today',
            $ago === 1 => 'Yesterday',
            default => $d->format($d->format('Y') === $today->format('Y') ? 'l j F' : 'j F Y'),
        };
        $groups[] = tag('div', ['class' => 'pd-notification-day'], [
            tag('h3', ['class' => 'pd-notification-date'], $name),
            tag('ul', ['class' => 'pd-notification-items'], $lines),
        ]);
    }
    return tag('section', with_class('pd-notification-list', $attrs) + ['aria-label' => $label, 'data-size' => (string) $size, 'data-now' => $now === null ? null : $stamp($now, $today), 'data-noun' => $noun === 'notifications' ? null : $noun], [
        tag('div', ['class' => 'pd-notification-head'], [
            tag('p', ['class' => 'pd-notification-count', 'role' => 'status'], $unread ? "$unread unread" : 'All read'),
            button('Mark all as read', 'ghost', 'sm', 'checks', ...['class' => 'pd-notification-all', 'aria-disabled' => $unread ? null : 'true']),
        ]),
        tag('div', ['class' => 'pd-notification-empty', 'hidden' => $rows !== []], $empty ?? empty_state('Nothing new', 'New notices show up here.', picture: null)),
        $groups,
    ]);
}

/**
 * Jobs that run on. $can names the keys that show: cancel, retry, remove. Listen for pd:cancel and pd:retry, and change a job
 * with Paradise.upload().
 *
 * @param list<array{id: string|int, name: string, status?: string, progress?: int|float|null, note?: ?string, error?: ?string}> $jobs
 * @param list<string> $can
 */
function upload_dock(string $id, array $jobs, array $can = [], string $title = 'Uploads', bool $open = true, mixed ...$attrs): Html
{
    $count = ['running' => 0, 'queued' => 0, 'done' => 0, 'error' => 0];
    $lines = [];
    foreach ($jobs as $job) {
        $status = $job['status'] ?? 'queued';
        $status = isset($count[$status]) ? $status : 'queued';
        $count[$status]++;
        $name = (string) $job['name'];
        $progress = $job['progress'] ?? null;
        $error = $job['error'] ?? null;
        $note = $job['note'] ?? null;
        $top = tag('p', ['class' => 'pd-upload-name'], $name);
        if ($status === 'running') {
            $top = tag('div', [
                'class' => 'pd-progress',
                'role' => 'progressbar',
                'aria-label' => $name,
                'aria-valuemin' => '0',
                'aria-valuemax' => '100',
                'aria-valuenow' => $progress === null ? null : (string) $progress,
                'style' => $progress === null ? null : '--pd-value:' . max(0, min(100, $progress)),
            ], [
                tag('span', ['class' => 'pd-progress-label', 'aria-hidden' => 'true'], $name),
                tag('span', ['class' => 'pd-progress-value', 'aria-hidden' => 'true'], $progress === null ? '' : round($progress) . '%'),
                new Html('<div class="pd-progress-track"></div>'),
            ]);
        }
        $said = match ($status) {
            'error' => $error ?: 'Failed',
            'done' => [icon('check'), 'Done'],
            'queued' => 'Waiting',
            default => $note,
        };
        $keys = [];
        foreach ([['retry', 'Retry', 'refresh', ['error']], ['cancel', 'Cancel', 'x', ['running', 'queued']], ['remove', 'Remove', 'x', ['done', 'error']]] as [$act, $word, $picture, $when]) {
            if (in_array($act, $can, true) && in_array($status, $when, true)) {
                $keys[] = icon_button("$word $name", $picture, 'ghost', 'icon-sm', ...['class' => 'pd-upload-act', 'data-act' => $act]);
            }
        }
        $lines[] = tag('div', [
            'class' => 'pd-upload-job',
            'role' => 'group',
            'aria-label' => $name,
            'data-id' => (string) $job['id'],
            'data-status' => $status,
            'data-progress' => $progress === null ? null : (string) $progress,
            'data-note' => $note,
            'data-error' => $error,
        ], [tag('div', ['class' => 'pd-upload-main'], [$top, tag('p', ['class' => 'pd-upload-note'], $said)]), $keys]);
    }
    $busy = $count['running'] + $count['queued'];
    $sum = implode(', ', array_filter([
        $busy ? "$busy in progress" : '',
        $count['error'] ? "{$count['error']} failed" : '',
        $count['done'] ? "{$count['done']} done" : '',
    ]));
    return tag('section', with_class('pd-upload-dock', $attrs) + ['id' => $id, 'aria-label' => $title, 'data-can' => $can === [] ? null : implode(' ', $can)], [
        tag('div', ['class' => 'pd-upload-head'], [
            tag('div', ['class' => 'pd-upload-titles'], [
                tag('p', ['class' => 'pd-upload-title'], $title),
                tag('p', ['class' => 'pd-upload-sum', 'role' => 'status'], $sum ?: 'Nothing to do'),
            ]),
            icon_button("Show $title", 'chevron-down', 'ghost', 'icon-sm', ...['class' => 'pd-upload-toggle', 'aria-expanded' => $open ? 'true' : 'false', 'aria-controls' => "$id-panel"]),
        ]),
        tag('div', ['class' => 'pd-upload-panel', 'id' => "$id-panel", 'hidden' => !$open], tag('div', ['class' => 'pd-upload-list'], $lines)),
    ]);
}
