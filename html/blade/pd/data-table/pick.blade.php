{{-- The checkbox of a row. A form sends it. --}}
@props(['name', 'value', 'checked' => false, 'label' => null])
<td {{ $attributes->class('pd-data-table-pick') }}><input type="checkbox" class="pd-checkbox" name="{{ $name }}" value="{{ $value }}" aria-label="{{ $label ?? "Choose $value" }}" @checked($checked)></td>
