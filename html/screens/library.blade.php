{{-- Library: this week's pictures in a carousel, all of them in a gallery, the files in a filtered table, and what is beside them. --}}
@php
    // Invented pictures and files of a workshop, drawn here so that nothing is fetched. Hand the view your own.
    $svg = fn (string $body) => 'data:image/svg+xml,'.rawurlencode('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">'.$body.'</svg>');
    $ground = fn (string $fill) => '<rect width="800" height="600" fill="'.$fill.'"/>';
    $flange = function (string $back, string $steel) use ($svg, $ground) {
        $holes = '';
        for ($i = 0; $i < 8; $i++) {
            $a = $i / 8 * M_PI * 2;
            $holes .= '<circle cx="'.round(400 + cos($a) * 153, 2).'" cy="'.round(300 + sin($a) * 153, 2).'" r="22" fill="#1f2937"/>';
        }

        return $svg($ground($back).'<circle cx="400" cy="300" r="205" fill="'.$steel.'"/><circle cx="400" cy="300" r="100" fill="'.$back.'"/>'.$holes);
    };
    $pipes = function (string $back, string $steel) use ($svg, $ground) {
        $all = '';
        for ($row = 0; $row < 3; $row++) {
            for ($i = 0; $i < 4; $i++) {
                $x = 160 + $i * 160 + ($row % 2) * 40;
                $y = 180 + $row * 140;
                $all .= "<circle cx=\"$x\" cy=\"$y\" r=\"70\" fill=\"$steel\"/><circle cx=\"$x\" cy=\"$y\" r=\"42\" fill=\"#111827\"/>";
            }
        }

        return $svg($ground($back).$all);
    };
    $plate = fn (string $back, string $steel) => $svg($ground($back).'<path d="M110 150h580v300H110z" fill="'.$steel.'"/><path d="M110 300h580" stroke="#1f2937" stroke-width="6" stroke-dasharray="24 16"/><path d="M400 150v300" stroke="#1f2937" stroke-width="6"/>');
    $seam = function (bool $done) use ($svg, $ground) {
        $beads = '';
        for ($i = 0; $done && $i < 34; $i++) {
            $beads .= '<ellipse cx="'.(18 + $i * 23).'" cy="300" rx="22" ry="34" fill="#b45309" stroke="#78350f" stroke-width="4"/>';
        }

        return $svg($ground('#374151').'<rect y="120" width="800" height="360" fill="#9ca3af"/><rect y="285" width="800" height="30" fill="#1f2937"/>'.$beads);
    };
    $pictures ??= array_map(fn ($p) => ['src' => $p[0], 'alt' => $p[1], 'name' => "$p[2].svg", 'caption' => $p[1]], [
        [$flange('#dbeafe', '#64748b'), 'Blind flange on the bench', 'flange-bench'],
        [$pipes('#fef3c7', '#78716c'), 'Pipe ends in the rack', 'rack-ends'],
        [$plate('#dcfce7', '#6b7280'), 'Marked plate before the cut', 'plate-marks'],
        [$seam(true), 'Finished girth weld', 'girth-weld'],
        [$flange('#fee2e2', '#475569'), 'Slip-on flange, fitted', 'flange-fit'],
        [$pipes('#e0e7ff', '#94a3b8'), 'Bundle ready to move', 'bundle'],
        [$plate('#f3e8ff', '#57534e'), 'Base plate layout', 'base-plate'],
        [$seam(false), 'Fit-up before welding', 'fit-up'],
        [$flange('#ccfbf1', '#525252'), 'Orifice flange set', 'orifice-set'],
        [$pipes('#ffedd5', '#737373'), 'Returned offcuts', 'offcuts'],
    ]);
    $columns = ['name' => 'Name', 'kind' => 'Kind', 'by' => 'Added by', 'size' => 'Size', 'added' => 'Added'];
    $docs ??= [
        ['name' => 'Isometric line 12', 'kind' => 'Drawing', 'by' => 'Fitter', 'size' => 482000, 'added' => '12 Jan'],
        ['name' => 'Girth weld J-14', 'kind' => 'Photo', 'by' => 'Welder', 'size' => 2140000, 'added' => '11 Jan'],
        ['name' => 'Pressure test sheet', 'kind' => 'Report', 'by' => 'Inspector', 'size' => 96000, 'added' => '9 Jan'],
        ['name' => 'Base plate layout', 'kind' => 'Drawing', 'by' => 'Draughter', 'size' => 310000, 'added' => '8 Jan'],
        ['name' => 'Rack after count', 'kind' => 'Photo', 'by' => 'Storekeeper', 'size' => 1780000, 'added' => '6 Jan'],
    ];
    $size = fn (int $n) => $n < 1000 ? "$n B" : ($n < 1000000 ? round($n / 1000).' KB' : number_format($n / 1000000, 1, '.', '').' MB');
    $filters = ['Kind' => ['Drawing', 'Photo', 'Report'], 'By' => ['Welder', 'Fitter', 'Inspector']];
    $note = "Weld check, joint J-14\nProcess: root TIG, fill stick\nPreheat: 100 degrees C\nVisual: passed\nNotes: cap is even, no undercut seen.\n";
    $swatches = ['#2563eb' => 'Blue', '#dc2626' => 'Red', '#ca8a04' => 'Yellow', '#16a34a' => 'Green', '#7c3aed' => 'Violet', '#475569' => 'Slate'];
    $jobs ??= [
        ['id' => 'a', 'name' => 'weld-root.jpg', 'status' => 'running', 'progress' => 35, 'note' => '2.1 MB'],
        ['id' => 'b', 'name' => 'line-12.pdf', 'status' => 'queued', 'note' => '480 KB'],
        ['id' => 'c', 'name' => 'count-sheet.csv', 'status' => 'error', 'error' => 'The connection broke'],
        ['id' => 'd', 'name' => 'fit-up.jpg', 'status' => 'done'],
    ];
@endphp
<x-screen.frame page="library" title="Library" :crumbs="['Home' => url('screens/dashboard'), 'Library' => null]">
    <div class="pd-page-header">
        <div>
            <h1 class="pd-page-title">Library</h1>
            <div class="pd-page-note">Pictures, drawings and reports of the workshop</div>
        </div>
        <div class="pd-actions"><x-pd.button icon="upload" id="lib-upload">Add files</x-pd.button></div>
    </div>
    {{-- data-ready: the checks wait for the first such element to be seen, and the gallery's closed dialog would be it. --}}
    <div class="lib-grid" data-ready>
        <div class="lib-col">
            <x-pd.card title="This week" text="Press a picture to look closer">
                <x-pd.carousel label="This week" :slides="array_slice($pictures, 0, 5)" thumbnails class="lib-week" />
            </x-pd.card>
            <x-pd.card title="All pictures">
                <x-pd.gallery label="All pictures" :items="$pictures" :size="8" noun="pictures" />
            </x-pd.card>
            <x-pd.card title="Files" class="lib-files">
                <x-slot:actions>
                    <x-pd.popover id="lib-columns" align="end" size="sm" icon="columns-3" label="Columns">
                        <x-pd.column-chooser id="lib-cols" for="lib-table" :columns="collect($columns)->map(fn ($label, $id) => ['id' => $id, 'label' => $label, 'locked' => $id === 'name'])->values()->all()" />
                    </x-pd.popover>
                </x-slot:actions>
                <x-pd.filter-bar>
                    <x-slot:chips><x-pd.filter-bar.chip name="Kind" value="Photo" /></x-slot:chips>
                    <x-pd.filter-bar.add id="lib-add">
                        @foreach ($filters as $name => $values)
                            @foreach ($values as $value)
                                <x-pd.filter-bar.choice :$name :$value :on="$name === 'Kind' && $value === 'Photo'" />
                            @endforeach
                        @endforeach
                    </x-pd.filter-bar.add>
                    <x-pd.filter-bar.clear />
                </x-pd.filter-bar>
                <x-pd.table label="Files" id="lib-table">
                    <thead>
                        <tr>
                            @foreach ($columns as $label)
                                <th scope="col">{{ $label }}</th>
                            @endforeach
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($docs as $doc)
                            <tr>
                                <td><span data-kind="{{ $doc['kind'] }}" data-by="{{ $doc['by'] }}">{{ $doc['name'] }}</span></td>
                                <td>{{ $doc['kind'] }}</td>
                                <td>{{ $doc['by'] }}</td>
                                <td data-nowrap>{{ $size($doc['size']) }}</td>
                                <td data-nowrap>{{ $doc['added'] }}</td>
                            </tr>
                        @endforeach
                    </tbody>
                </x-pd.table>
                <x-pd.empty title="No file fits" picture="joint" class="lib-empty" hidden />
            </x-pd.card>
        </div>
        <div class="lib-col">
            <x-pd.upload-dock id="lib-uploads" can="cancel retry remove" :$jobs />
            <x-pd.card title="Before and after" text="Pull the line across">
                <x-pd.image-compare :before="['src' => $seam(false), 'alt' => 'The joint before welding', 'label' => 'Fit-up']" :after="['src' => $seam(true), 'alt' => 'The joint after welding', 'label' => 'Welded']" class="lib-compare" />
            </x-pd.card>
            <x-pd.file-preview name="joint-14-check.txt" :src="'data:text/plain,'.rawurlencode($note)" :size="strlen($note)" :text="$note" />
            <x-pd.card title="Label colour">
                <x-slot:actions><x-pd.copy-button text="#2563eb" label="Copy the colour" id="lib-copy" /></x-slot:actions>
                <x-pd.color-picker name="colour" value="#2563eb" :$swatches id="lib-colour" />
            </x-pd.card>
        </div>
    </div>
    <x-pd.lightbox id="week" label="This week" />
</x-screen.frame>
