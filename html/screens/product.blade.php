{{-- Product: one flange, drawn from its measures. The size chosen changes the drawing, the stock, the table and the answers. --}}
@php
    // Round numbers for a picture, not for making a flange. Hand the view your own in $sizes.
    $sizes ??= [
        ['nps' => '2 in', 'od' => 152, 'thick' => 19, 'hub' => 78, 'holes' => 4, 'bolt' => 'M16', 'kg' => 2.7, 'stock' => 240],
        ['nps' => '3 in', 'od' => 191, 'thick' => 24, 'hub' => 108, 'holes' => 4, 'bolt' => 'M16', 'kg' => 5.2, 'stock' => 186],
        ['nps' => '4 in', 'od' => 229, 'thick' => 24, 'hub' => 135, 'holes' => 8, 'bolt' => 'M16', 'kg' => 7.5, 'stock' => 312],
        ['nps' => '6 in', 'od' => 279, 'thick' => 25, 'hub' => 192, 'holes' => 8, 'bolt' => 'M20', 'kg' => 11.4, 'stock' => 94],
        ['nps' => '8 in', 'od' => 343, 'thick' => 29, 'hub' => 246, 'holes' => 8, 'bolt' => 'M20', 'kg' => 19.1, 'stock' => 38],
        ['nps' => '10 in', 'od' => 406, 'thick' => 30, 'hub' => 305, 'holes' => 12, 'bolt' => 'M24', 'kg' => 26.3, 'stock' => 0],
    ];
    $first = collect($sizes)->firstWhere('nps', '4 in') ?? $sizes[0];
    // Our own icons.
    $glyphs = [
        'gasket' => ['outline' => 'M-38.2 -25.5L-38.2 -25.5L-38.2 -25.6L-37.4 -26.7L-37.3 -26.8L-36.5 -27.9A45.9 45.9 0 0 1 41.8 -18.9A45.9 45.9 0 0 1 -3.0 45.8A45.9 45.9 0 0 1 -39.0 -24.3ZM18 0.0L18 0.0L18 -0.0L17.9 -0.5L17.9 -0.6L17.9 -1.1A17.9 17.9 0 0 0 -9.4 -15.2A17.9 17.9 0 0 0 -8.9 15.5A17.9 17.9 0 0 0 17.9 0.5ZM32 0L32 0L31.9 2.2L31.6 4.4A32 32 0 0 1 -18.5 26.1A32 32 0 0 1 -14.6 -28.4A32 32 0 0 1 32 -0.0', 'filled' => ''],
        'flange' => ['outline' => 'M-38.2 -25.5L-38.2 -25.5L-38.2 -25.6L-37.4 -26.7L-37.3 -26.8L-36.5 -27.9A45.9 45.9 0 0 1 41.8 -18.9A45.9 45.9 0 0 1 -3.0 45.8A45.9 45.9 0 0 1 -39.0 -24.3ZM18.4 -33.3L18.4 -33.3L18.4 -33.3L18.4 -33.4L18.4 -33.5L18.4 -33.6L18.4 -33.6A4.7 4.7 0 0 0 11.1 -37.1A4.7 4.7 0 0 0 11.5 -29.1A4.7 4.7 0 0 0 18.4 -33.2ZM-9.0 -33.3L-9.0 -33.3L-9.0 -33.3L-9.0 -33.4L-9.0 -33.5L-9.0 -33.6L-9.0 -33.6A4.7 4.7 0 0 0 -16.3 -37.1A4.7 4.7 0 0 0 -16.0 -29.1A4.7 4.7 0 0 0 -9.0 -33.2ZM37.9 -13.8L37.9 -13.8L37.9 -13.8L37.9 -13.9L37.9 -14.0L37.9 -14.1L37.9 -14.1A4.7 4.7 0 0 0 30.6 -17.7A4.7 4.7 0 0 0 31.0 -9.6A4.7 4.7 0 0 0 37.9 -13.7ZM-28.5 -13.8L-28.5 -13.8L-28.5 -13.8L-28.5 -13.9L-28.5 -14.0L-28.5 -14.1L-28.5 -14.1A4.7 4.7 0 0 0 -35.8 -17.7A4.7 4.7 0 0 0 -35.5 -9.6A4.7 4.7 0 0 0 -28.5 -13.7ZM14.5 0.0L14.5 0.0L14.5 -0.0L14.4 -0.4L14.4 -0.5L14.4 -0.9A14.4 14.4 0 0 0 -7.6 -12.3A14.4 14.4 0 0 0 -7.2 12.5A14.4 14.4 0 0 0 14.4 0.4ZM37.9 13.7L37.9 13.7L37.9 13.6L37.9 13.5L37.9 13.5L37.9 13.4L37.9 13.3A4.7 4.7 0 0 0 30.6 9.8A4.7 4.7 0 0 0 31.0 17.9A4.7 4.7 0 0 0 37.9 13.8ZM-28.5 13.7L-28.5 13.7L-28.5 13.6L-28.5 13.5L-28.5 13.5L-28.5 13.4L-28.5 13.3A4.7 4.7 0 0 0 -35.8 9.8A4.7 4.7 0 0 0 -35.5 17.9A4.7 4.7 0 0 0 -28.5 13.8ZM-9.0 33.2L-9.0 33.2L-9.0 33.1L-9.0 33.0L-9.0 32.9L-9.0 32.9L-9.0 32.8A4.7 4.7 0 0 0 -16.3 29.3A4.7 4.7 0 0 0 -16.0 37.3A4.7 4.7 0 0 0 -9.0 33.2ZM18.4 33.2L18.4 33.2L18.4 33.1L18.4 33.0L18.4 32.9L18.4 32.9L18.4 32.8A4.7 4.7 0 0 0 11.1 29.3A4.7 4.7 0 0 0 11.5 37.3A4.7 4.7 0 0 0 18.4 33.2Z', 'filled' => ''],
        'weldneck' => ['outline' => 'M39.5 24.4L39.5 24.4A3.6 3.6 0 0 1 35.8 28L35.9 28.0A111.6 111.6 0 0 0 28.5 28.0L28.5 28.0A0.1 0.1 0 0 0 28.5 28.1L28.5 42.4A3.6 3.6 0 0 1 24.8 46L11.0 46A3.6 3.6 0 0 1 7.5 42.3L7.4 28.6A0.1 0.1 0 0 0 7.3 28.5L-21.4 16.0A0.2 0.2 0 0 0 -21.5 15.9L-35.9 16A3.6 3.6 0 0 1 -39.5 12.3L-39.5 -12.3A3.6 3.6 0 0 1 -35.9 -16L-21.5 -15.9A0.2 0.2 0 0 0 -21.4 -16.0L7.3 -28.5A0.1 0.1 0 0 0 7.4 -28.6L7.5 -42.4A3.6 3.6 0 0 1 11.0 -46L24.8 -46A3.6 3.6 0 0 1 28.5 -42.4L28.5 -28.1A0.1 0.1 0 0 0 28.6 -28L28.7 -28.0A114.2 114.2 0 0 1 36.1 -27.9L36.1 -27.9A3.6 3.6 0 0 1 39.5 -24.4ZM7.5 -28L7.5 -28L7.5 28M28.5 -40L28.5 -40L28.5 40', 'filled' => ''],
        'bolt' => ['outline' => 'M-5.0 21.2L-5.0 21.2A3.6 3.6 0 0 0 -5.0 26.4L-5.0 26.4A83.6 83.6 0 0 1 -1.1 30.3L-1.1 30.3A3.6 3.6 0 0 1 -1.3 35.2L-10.3 44.3A3.6 3.6 0 0 1 -15.4 44.3L-44.3 15.4A3.6 3.6 0 0 1 -44.3 10.3L-35.2 1.3A3.6 3.6 0 0 1 -30.1 1.3L-30.1 1.3A84.5 84.5 0 0 0 -26.2 5.2L-26.2 5.2A3.6 3.6 0 0 0 -21.2 5.0L28.0 -44.3A3.6 3.6 0 0 1 33.1 -44.3L44.3 -33.1A3.6 3.6 0 0 1 44.3 -28.0ZM-24.7 5.9L-24.7 5.9L-5.9 24.7M1.0 -17.3L1.0 -17.3L19.8 -3.5M7.7 -24.0L7.7 -24.0L26.5 -10.2M14.5 -30.7L14.5 -30.7L33.2 -16.9M21.2 -37.5L21.2 -37.5L39.9 -23.6', 'filled' => ''],
        'certificate' => ['outline' => 'M43.3 -41.8L43.3 -41.8A3.6 3.6 0 0 1 47 -38.2L47 16.5A3.6 3.6 0 0 1 43.3 20.1L35.0 20.1A3.7 3.7 0 0 0 31.9 21.7L31.9 21.7A3.7 3.7 0 0 0 30.7 24.9L32.1 37.8A3.6 3.6 0 0 1 26.7 41.3L26.7 41.3A91.0 91.0 0 0 0 21.6 38.2L21.6 38.2A3.6 3.6 0 0 0 18.0 38.3L18.0 38.3A89.1 89.1 0 0 1 13.0 41.4L13.0 41.4A3.6 3.6 0 0 1 7.8 37.8L9.2 24.9A3.8 3.8 0 0 0 7.9 21.6L7.9 21.6A3.6 3.6 0 0 0 4.9 20.1L-43.4 20.1A3.6 3.6 0 0 1 -47 16.5L-47 -38.2A3.6 3.6 0 0 1 -43.4 -41.8ZM25 11.2L25 11.2L25 11.1L25 11.0L25 10.9L24.9 10.8L24.9 10.8A5 5 0 0 0 17.3 6.9A5 5 0 0 0 17.5 15.5A5 5 0 0 0 24.9 11.2ZM36.4 20.1L36.4 20.1A18.7 18.7 0 0 0 20.0 -7.6A18.7 18.7 0 0 0 3.5 20.1M-32 -26.8L-32 -26.8L32 -26.8M-32 -11.8L-32 -11.8L-7 -11.8M-32 3.1L-32 3.1L-12 3.1', 'filled' => ''],
    ];
    $options = [];
    foreach ($sizes as $s) {
        $options[$s['nps']] = ['label' => $s['nps'], 'note' => $s['stock'] ? "{$s['stock']} in stock" : 'On order'];
    }
    $n = fn (float $v) => (string) round($v, 2);
    $r = 118;
@endphp
<x-screen.frame play page="product" title="Weld neck flange" :crumbs="['Home' => url('screens/dashboard'), 'Products' => url('screens/product'), 'Weld neck flange' => null]">
    <div class="pr-top">
        <div class="pd-card pr-picture">
            <div class="pr-views">
                <x-pd.toggle-group label="Side of the drawing" id="pr-view">
                    <x-pd.toggle value="front" size="sm" icon="cube" pressed>Front</x-pd.toggle>
                    <x-pd.toggle value="side" size="sm" icon="ruler-measure">Cut</x-pd.toggle>
                </x-pd.toggle-group>
                <x-pd.badge variant="outline">Not to scale</x-pd.badge>
            </div>
            <svg class="pr-defs" aria-hidden="true"><defs><pattern id="pr-cut" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#c9ced6"/><path d="M0 0V6" stroke="#6f7884" stroke-width="1.6"/></pattern></defs></svg>
            <div id="pr-drawings">
                @foreach ($sizes as $s)
                    @php
                        $k = $r / ($s['od'] / 2);
                        $hub = ($s['hub'] / 2) * $k;
                        $bore = $hub * 0.76;
                        $face = $hub + ($r - $hub) * 0.3;
                        $circle = $hub + ($r - $hub) * 0.62;
                        $hole = min(($r - $face) * 0.2, 11);
                        $t = $s['thick'] * $k * 1.5;
                    @endphp
                    @foreach ([false, true] as $side)
                        <svg class="pr-flange" data-nps="{{ $s['nps'] }}" data-view="{{ $side ? 'side' : 'front' }}" viewBox="-190 -150 380 300" role="img" aria-label="Weld neck flange {{ $s['nps'] }}, {{ $s['od'] }} millimetres across, {{ $s['holes'] }} holes" @if ($s['nps'] !== $first['nps'] || $side) hidden @endif>
                            @if ($side)
                                <g stroke="#4d5661" stroke-width="1.2" stroke-linejoin="round">
                                    <rect x="-60" y="{{ $n(-$bore) }}" width="130" height="{{ $n($bore * 2) }}" fill="var(--muted)" stroke="none" />
                                    @foreach ([-1, 1] as $way)
                                        <g transform="scale(1 {{ $way }})">
                                            <path d="M-60 {{ $n($bore) }}V{{ $n($face) }}H-54V{{ $r }}H{{ $n(-54 + $t) }}V{{ $n($hub * 1.22) }}L70 {{ $n($hub) }}V{{ $n($bore) }}Z" fill="url(#pr-cut)" />
                                            <rect x="-54" y="{{ $n($circle - $hole) }}" width="{{ $n($t) }}" height="{{ $n($hole * 2) }}" fill="var(--card)" />
                                        </g>
                                    @endforeach
                                    <path d="M-100 0H110" stroke="var(--muted-foreground)" stroke-dasharray="12 4 2 4" />
                                </g>
                            @else
                                <g>
                                    <circle r="{{ $r }}" fill="#a3acb7" stroke="#69727e" />
                                    <circle r="{{ $n($face) }}" fill="#c6ccd4" stroke="#7b8490" />
                                    <circle r="{{ $n($hub + ($face - $hub) * 0.93) }}" fill="none" stroke="#a5adb8" />
                                    <circle r="{{ $n($hub + ($face - $hub) * 0.86) }}" fill="none" stroke="#a5adb8" />
                                    <circle r="{{ $n($hub) }}" fill="#b1b9c3" stroke="#69727e" />
                                    <circle r="{{ $n($bore) }}" fill="var(--card)" stroke="#69727e" />
                                    <circle r="{{ $n($circle) }}" stroke-dasharray="9 4 2 4" fill="none" stroke="var(--muted-foreground)" stroke-width="1" />
                                    @for ($i = 0; $i < $s['holes']; $i++)
                                        @php $a = (($i + 0.5) / $s['holes']) * M_PI * 2; @endphp
                                        <circle cx="{{ $n(cos($a) * $circle) }}" cy="{{ $n(sin($a) * $circle) }}" r="{{ $n($hole) }}" fill="var(--card)" stroke="#69727e" />
                                    @endfor
                                </g>
                            @endif
                            <g fill="none" stroke="var(--muted-foreground)" stroke-width="1">
                                <path d="M{{ $side ? -54 : 0 }} -{{ $r }}H160M{{ $side ? -54 : 0 }} {{ $r }}H160M152 {{ -$r + 3 }}V{{ $r - 3 }}" opacity="0.75" />
                                <path d="M149 {{ -$r + 9 }}l3-8 3 8M149 {{ $r - 9 }}l3 8 3-8" />
                            </g>
                            <text x="164" y="4" font-size="13" font-weight="700" fill="var(--foreground)" text-anchor="middle" transform="rotate(90 164 4)">{{ $s['od'] }}</text>
                        </svg>
                    @endforeach
                @endforeach
            </div>
        </div>
        <div class="pr-buy">
            <div>
                <h1 class="pr-title">Weld neck flange, 150#</h1>
                <p class="sc-muted pr-note">Raised face, to ASME B16.5. Fits a <x-pd.preview-card id="pr-gasket" :href="url('screens/product')">spiral gasket<x-slot:card><span class="pr-card"><x-pd.glyph :icon="$glyphs['gasket']" /><span><strong>Spiral gasket <span class="pr-nps">{{ $first['nps'] }}</span></strong><small>Graphite, 304 ring. 1,240 in stock.</small></span></span></x-slot:card></x-pd.preview-card> of the same size.</p>
            </div>
            <x-pd.select name="nps" id="pr-nps" label="Size" :value="$first['nps']" :options="$options" />
            <fieldset class="pd-field pr-steel">
                <legend class="pd-legend"><span>Steel</span></legend>
                <div class="pd-choices">
                    @foreach ([['carbon', 'Carbon steel', 'ASTM A105, black', 'flange'], ['stainless', 'Stainless', 'ASTM A182, 304L', 'weldneck']] as [$value, $title, $text, $glyph])
                        <label class="pd-choice">
                            <x-pd.glyph :icon="$glyphs[$glyph]" />
                            <span class="pd-choice-text"><span class="pd-choice-title">{{ $title }}</span>{{ $text }}</span>
                            <input class="pd-radio" type="radio" name="grade" value="{{ $value }}" @checked($value === 'carbon')>
                        </label>
                    @endforeach
                </div>
            </fieldset>
            <div class="pr-order">
                <x-pd.number-field name="pieces" label="Pieces" :value="12" :min="1" :max="999" id="pr-count" class="pr-count" />
                <x-pd.button icon="shopping-cart" id="pr-add" class="pr-add">Add to quotation</x-pd.button>
                <x-pd.toggle icon="heart" aria-label="Keep in my list" class="pr-keep" />
            </div>
            <x-pd.meter id="pr-stock" label="In stock, warehouse 1" :value="$first['stock']" :max="320" tone="success" :value-text="$first['stock'].' pieces'" />
        </div>
    </div>
    <x-pd.tabs id="pr-about" label="About the flange" :tabs="['sizes' => 'Sizes', 'facts' => 'Facts', 'papers' => 'Papers', 'remarks' => 'Remarks']">
        <x-pd.tabs.panel name="sizes">
            <x-pd.card title="Measures" text="Millimetres" flush>
                <x-pd.table label="Measures of each size">
                    <thead>
                        <tr>
                            <th scope="col">Size</th>
                            <th scope="col" data-align="end">Outside</th>
                            <th scope="col" data-align="end">Thick</th>
                            <th scope="col" data-align="end">Hub</th>
                            <th scope="col" data-align="end">Holes</th>
                            <th scope="col">Bolt</th>
                            <th scope="col" data-align="end">Weight</th>
                            <th scope="col" data-align="end">Stock</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($sizes as $s)
                            <tr data-nps="{{ $s['nps'] }}" data-od="{{ $s['od'] }}" data-holes="{{ $s['holes'] }}" data-bolt="{{ $s['bolt'] }}" data-kg="{{ $s['kg'] }}" data-stock="{{ $s['stock'] }}" @if ($s['nps'] === $first['nps']) data-selected @endif>
                                <td data-nowrap class="pr-size">{{ $s['nps'] }}</td>
                                <td data-nowrap data-align="end">{{ $s['od'] }}</td>
                                <td data-nowrap data-align="end">{{ $s['thick'] }}</td>
                                <td data-nowrap data-align="end">{{ $s['hub'] }}</td>
                                <td data-nowrap data-align="end">{{ $s['holes'] }}</td>
                                <td data-nowrap>{{ $s['bolt'] }}</td>
                                <td data-nowrap data-align="end">{{ number_format($s['kg'], 1) }} kg</td>
                                <td data-nowrap data-align="end">@if ($s['stock']){{ $s['stock'] }}@else<x-pd.badge variant="warning">On order</x-pd.badge>@endif</td>
                            </tr>
                        @endforeach
                    </tbody>
                </x-pd.table>
            </x-pd.card>
        </x-pd.tabs.panel>
        <x-pd.tabs.panel name="facts">
            <div class="pr-facts">
                <x-pd.card>
                    <x-pd.description-list :items="['Standard' => 'ASME B16.5', 'Class' => '150#', 'Face' => 'Raised, 125 to 250 AARH', 'Bore' => 'To the schedule of the pipe', 'Outside' => 'Rust oil, or painted on request']" />
                    <x-pd.collapsible title="How hot, how much pressure" indent class="pr-heat">19.6 bar at 38 °C, 13.8 bar at 200 °C and 9.7 bar at 325 °C, for group 1.1 steel.</x-pd.collapsible>
                </x-pd.card>
                <div class="pd-accordion">
                    @foreach ([
                        ['Can you bore it to my pipe?', 'Yes. Give the schedule in the quotation. It takes two more days.', 'weldneck', null],
                        ['Which bolts do I need?', "{$first['holes']} stud bolts {$first['bolt']} with two nuts each, for this size.", 'bolt', 'pr-bolts'],
                        ['Do I get a mill certificate?', 'With every heat, as EN 10204 type 3.1.', 'certificate', null],
                    ] as [$question, $answer, $glyph, $id])
                        <details class="pd-accordion-item" name="pr-faq" @if ($loop->first) open @endif>
                            <summary class="pd-accordion-trigger"><x-pd.glyph :icon="$glyphs[$glyph]" />{{ $question }}</summary>
                            <div class="pd-accordion-content">@if ($id)<span id="{{ $id }}">{{ $answer }}</span>@else{{ $answer }}@endif</div>
                        </details>
                    @endforeach
                </div>
            </div>
        </x-pd.tabs.panel>
        <x-pd.tabs.panel name="papers">
            <div class="pr-papers">
                @foreach ([['weld-neck-150.pdf', 1240000, 'Data sheet'], ['flange-sizes.xlsx', 48000, 'All sizes'], ['certificate-77A120.pdf', 2410000, 'Mill certificate'], ['drawings.zip', 8100000, 'STEP and DXF']] as [$name, $bytes, $note])
                    <x-pd.file-item :name="$name" :size="$bytes" :note="$note" :href="url('screens/product')" />
                @endforeach
            </div>
        </x-pd.tabs.panel>
        <x-pd.tabs.panel name="remarks">
            <x-pd.card>
                <x-pd.comment name="Ada Flange" role="Purchasing" time="Monday, 14:10">
                    The next 10 inch lot is on the ship. It lands on 11 January.
                    <x-slot:actions><x-pd.button variant="ghost" size="sm">Reply</x-pd.button></x-slot:actions>
                    <x-slot:replies><x-pd.comment name="Tom Valve" role="Sales" time="Monday, 15:02">Noted. I tell Contoso Water that the 10 inch comes in January.</x-pd.comment></x-slot:replies>
                </x-pd.comment>
            </x-pd.card>
        </x-pd.tabs.panel>
    </x-pd.tabs>
</x-screen.frame>
