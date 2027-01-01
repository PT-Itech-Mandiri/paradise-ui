{{-- Quotation: who it is for, what they get and how; the price follows along. Preview it, keep it or send it. --}}
@php
    // Invented. Your server looks the customer up; here the page does it from this list. Hand the view your own.
    $customers ??= [
        ['Acme Refinery', 'Port Example', '30 days'],
        ['Contoso Water', 'Lake Sample', '45 days'],
        ['Fabrikam Power', 'Mount Demo', '30 days'],
        ['Litware Chemical', 'Port Example', '14 days'],
        ['Northwind Shipyard', 'Bay of Test', '60 days'],
        ['Proseware Mills', 'Mount Demo', 'In advance'],
        ['Tailspin Foods', 'Lake Sample', '30 days'],
    ];
    $subjects = ['Pipe for the yearly stop', 'Flanges for line 2', 'Valves for the pump house', 'Spare gaskets', 'Steel for the new hall'];
    $papers = ['Mill certificate', 'Certificate of origin', 'Packing list', 'Inspection report', 'Paint report', 'Dimension report'];
    $goods ??= [
        'pipe-6' => ['label' => 'Seamless pipe 6 in, SCH 40', 'unit' => 'm', 'price' => 58],
        'flange-4' => ['label' => 'Weld neck flange 4 in, 150#', 'unit' => 'pcs', 'price' => 41],
        'elbow-6' => ['label' => 'Elbow 90, 6 in, long radius', 'unit' => 'pcs', 'price' => 36],
        'valve-8' => ['label' => 'Butterfly valve 8 in', 'unit' => 'pcs', 'price' => 312],
        'gasket-6' => ['label' => 'Spiral gasket 6 in', 'unit' => 'pcs', 'price' => 7],
    ];
    $lines ??= [['pipe-6', 240], ['elbow-6', 24]];
    $less = 5;
    $money = fn (int|float $n) => '$'.number_format($n);
    $sum = array_sum(array_map(fn (array $l) => $l[1] * $goods[$l[0]]['price'], $lines));
    $total = (int) round($sum * (1 - $less / 100));
    $names = array_map(fn (array $g) => $g['label'], $goods);
    // One line of goods; the last, in the template, is what the page copies for a new one.
    $all = [];
    foreach ($lines as $i => [$value, $count]) {
        $all[] = [$i + 1, $value, $count];
    }
@endphp
<x-screen.frame play page="quotation" title="New quotation" :crumbs="['Home' => url('screens/dashboard'), 'Quotations' => url('screens/quotation'), 'New' => null]">
    <div class="pd-page-header">
        <div>
            <h1 class="pd-page-title">New quotation</h1>
            <div class="pd-page-note">QT-339, kept as a draft a minute ago</div>
        </div>
        <div class="pd-actions">
            <x-pd.menubar label="Quotation" class="qt-menubar">
                <x-pd.menubar.menu id="qt-file" label="File">
                    <x-pd.menu.item keys="Ctrl S">Keep draft</x-pd.menu.item>
                    <x-pd.menu.item>Start from an older one</x-pd.menu.item>
                    <x-pd.menu.line />
                    <x-pd.menu.item danger>Throw away</x-pd.menu.item>
                </x-pd.menubar.menu>
                <x-pd.menubar.menu id="qt-edit" label="Edit">
                    <x-pd.menu.item keys="Ctrl Z">Undo</x-pd.menu.item>
                    <x-pd.menu.item disabled>Redo</x-pd.menu.item>
                </x-pd.menubar.menu>
                <x-pd.menubar.menu id="qt-view" label="View">
                    <x-pd.menu.item commandfor="qt-preview" command="show-modal">As the customer sees it</x-pd.menu.item>
                </x-pd.menubar.menu>
            </x-pd.menubar>
        </div>
    </div>
    <x-pd.stepper :steps="['Asked', 'Price', 'Sent', 'Answer']" :current="1" back id="qt-steps" />
    <x-pd.form id="qt-form">
        <div class="qt-grid">
            <div class="qt-main">
                <x-pd.card title="For whom">
                    <div class="pd-field-group qt-two">
                        <x-pd.field id="customer" label="Customer" help="Pays in 30 days" wrong="Choose a customer">
                            <div class="qt-customer">
                                <x-pd.icon name="user-search" />
                                <x-pd.combobox id="customer" name="customer" value="Fabrikam Power" placeholder="Name or city" server empty="No customer with that name" required aria-describedby="customer-help" :options="['Fabrikam Power' => ['label' => 'Fabrikam Power', 'note' => 'Mount Demo']]" />
                            </div>
                        </x-pd.field>
                        <x-pd.input name="contact" label="Contact" type="email" value="buying@fabrikam.example" wrong="Who gets the quotation?" placeholder="name@example.com" required />
                        <div class="qt-wide">
                            <x-pd.autocomplete name="subject" label="Subject" value="Pipe for the yearly stop" placeholder="What is it about?" :suggestions="$subjects" />
                        </div>
                    </div>
                </x-pd.card>
                <x-pd.card title="Goods" :text="count($lines).' lines'" class="qt-goods">
                    <div class="qt-lines" id="qt-lines" data-goods="{{ json_encode($goods) }}">
                        @foreach ($all as [$key, $value, $count])
                            <div class="qt-line">
                                <x-pd.select name="goods[]" id="goods-{{ $key }}" aria-label="Goods" :value="$value" :options="$names" />
                                <x-pd.number-field name="count[]" id="count-{{ $key }}" :value="$count" :min="1" :unit="$goods[$value]['unit']" aria-label="How many" class="qt-count" />
                                <div class="qt-sum">{{ $money($count * $goods[$value]['price']) }}</div>
                                <x-pd.icon-button :label="'Remove '.$goods[$value]['label']" icon="trash" class="qt-remove" :tip="false" />
                            </div>
                        @endforeach
                    </div>
                    <x-pd.button variant="outline" icon="plus" id="qt-add" class="qt-add">Add a line</x-pd.button>
                </x-pd.card>
                <x-pd.card title="Delivery and papers">
                    <div class="pd-field-group qt-two">
                        <x-pd.date-picker name="until" label="Good until" value="2027-01-29" min="2026-12-30" />
                        <x-pd.time-field name="hour" label="Unload from" value="08:30" />
                    </div>
                    <x-pd.fieldset legend="Transport" name="ship">
                        @foreach (['ours' => 'Our truck', 'theirs' => 'They fetch it', 'sea' => 'By sea'] as $value => $label)
                            <x-pd.radio name="ship" :value="$value" :label="$label" :checked="$value === 'ours'" />
                        @endforeach
                    </x-pd.fieldset>
                    <x-pd.combobox name="papers" label="Papers with the goods" optional multiple placeholder="Choose papers" :value="['Mill certificate', 'Packing list']" :options="$papers" />
                    <div class="pd-field">
                        <label class="pd-label" for="qt-note">Remarks <span class="pd-optional">(optional)</span></label>
                        <x-pd.toolbar label="Letters">
                            <x-pd.toolbar.button icon="bold" aria-label="Bold" aria-pressed="false" id="qt-bold" />
                            <x-pd.toolbar.button icon="italic" aria-label="Italic" aria-pressed="false" id="qt-italic" />
                            <x-pd.toolbar.separator />
                            <x-pd.toolbar.button icon="list" aria-label="List" />
                        </x-pd.toolbar>
                        <x-pd.textarea name="note" id="qt-note" maxlength="600" value="End caps on every pipe. The first 120 metres can leave in the first week of January." />
                    </div>
                    <x-pd.file name="files" id="qt-upload" note="PDF, Excel or pictures, up to 20 MB" accept=".pdf,.xlsx,image/*" multiple :max="20000000" />
                    <div class="qt-files" id="qt-files"><x-pd.file-item name="asked-by-mail.pdf" :size="412000" remove /></div>
                </x-pd.card>
            </div>
            <x-pd.card title="Price" class="qt-price">
                <x-pd.slider label="Discount" name="discount" id="qt-less" :value="$less" :min="0" :max="15" />
                <dl class="pd-description-list">
                    <div><dt>Goods</dt><dd><span id="qt-goods">{{ $money($sum) }}</span></dd></div>
                    <div><dt>Discount</dt><dd><span id="qt-off">−{{ $money($sum - $total) }}</span></dd></div>
                    <div><dt>Transport</dt><dd><span id="qt-way">Included</span></dd></div>
                </dl>
                <p class="qt-total"><span>Total</span><output id="qt-total">{{ $money($total) }}</output></p>
                <x-pd.switch name="remind" label="Remind me after a week" checked />
                <div class="qt-actions">
                    <x-pd.button type="submit" icon="send">Send quotation</x-pd.button>
                    <x-pd.button variant="outline" icon="eye" commandfor="qt-preview" command="show-modal">Preview</x-pd.button>
                    <x-pd.button variant="ghost" icon="device-floppy" id="qt-keep">Keep draft</x-pd.button>
                </div>
            </x-pd.card>
        </div>
    </x-pd.form>
    <datalist id="qt-customers">
        @foreach ($customers as [$name, $city, $pays])
            <option value="{{ $name }}" data-note="{{ $city }}" data-pays="{{ $pays }}"></option>
        @endforeach
    </datalist>
    <template id="qt-line">
        <div class="qt-line">
            <x-pd.select name="goods[]" id="goods-new" aria-label="Goods" value="gasket-6" :options="$names" />
            <x-pd.number-field name="count[]" id="count-new" :value="10" :min="1" :unit="$goods['gasket-6']['unit']" aria-label="How many" class="qt-count" />
            <div class="qt-sum">{{ $money(10 * $goods['gasket-6']['price']) }}</div>
            <x-pd.icon-button :label="'Remove '.$goods['gasket-6']['label']" icon="trash" class="qt-remove" :tip="false" />
        </div>
    </template>
    <template id="qt-file-line"><x-pd.file-item name="file.pdf" :size="0" :progress="0" remove /></template>
    <x-pd.dialog id="qt-preview" title="Quotation QT-339" text="As Fabrikam Power gets it.">
        <dl class="pd-description-list" id="qt-summary"></dl>
        <x-slot:footer><x-pd.button variant="outline" commandfor="qt-preview" command="close">Back to the form</x-pd.button></x-slot:footer>
    </x-pd.dialog>
    <x-pd.dialog id="qt-sent" title="Sent" size="sm">
        <x-pd.empty title="The quotation is on its way" picture="packed">
            You hear from us when Fabrikam Power opens it.
            <x-slot:action><x-pd.button commandfor="qt-sent" command="close">Done</x-pd.button></x-slot:action>
        </x-pd.empty>
    </x-pd.dialog>
</x-screen.frame>
