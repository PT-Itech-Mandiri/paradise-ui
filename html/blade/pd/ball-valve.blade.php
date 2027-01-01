{{-- A quarter-turn valve in a pipe. It is a checkbox, so it is sent with a form and takes wire:model. hint: shut, open. --}}
@props(['name', 'label', 'hint' => ['Shut', 'Open'], 'tone' => 'yellow', 'checked' => false, 'value' => '1', 'id' => null])
@php $id ??= trim(preg_replace('/[^\w-]+/', '-', $name), '-'); @endphp
<div class="pd-valve pd-housing">
    <span class="pd-valve-key pd-paint pd-hand" data-tone="{{ $tone }}">
        <input {{ $attributes->merge(['type' => 'checkbox', 'role' => 'switch', 'id' => $id, 'name' => $name, 'value' => $value, 'aria-labelledby' => "$id-l"]) }} @checked(old($name, $checked))>
        <svg viewBox="-104 -84 256 160" aria-hidden="true">
            <ellipse cx="24" cy="35" rx="118" ry="6" fill="#000" opacity="0.14" />
            <rect class="pd-valve-pipe" x="-100" y="-19" width="248" height="38" />
            <rect x="-100" y="5" width="248" height="14" fill="#000" opacity="0.2" />
            <rect x="74" y="-12" width="52" height="24" rx="5" fill="#25282d" />
            <clipPath id="{{ $id }}-c"><rect x="76" y="-10" width="48" height="20" rx="3.5" /></clipPath>
            <g clip-path="url(#{{ $id }}-c)">
                <g class="pd-valve-flow">
                    <rect x="76" y="-10" width="48" height="20" fill="#2f8f8a" />
                    <g class="pd-valve-waves" fill="#1f6a67">
                        @foreach ([-1, 0, 1, 2] as $i)
                            <path d="M{{ 76 + $i * 24 }} -10h9l7 10l-7 10h-9l7 -10z" />
                        @endforeach
                    </g>
                </g>
            </g>
            @foreach ([-74, 50] as $x)
                <g>
                    <rect x="{{ $x - 4 }}" y="-26" width="18" height="7" rx="1.5" fill="#4b4f57" />
                    <rect x="{{ $x - 4 }}" y="19" width="18" height="7" rx="1.5" fill="#4b4f57" />
                    <rect class="pd-valve-flange" x="{{ $x }}" y="-31" width="10" height="62" rx="2" />
                    <rect x="{{ $x }}" y="8" width="10" height="23" rx="2" fill="#000" opacity="0.2" />
                </g>
            @endforeach
            <rect class="pd-valve-body" x="-64" y="-27" width="114" height="54" rx="9" />
            <rect x="-64" y="9" width="114" height="18" rx="9" fill="#000" opacity="0.18" />
            <circle class="pd-valve-ball" cx="-7" r="31" />
            <circle class="pd-valve-seat" cx="-7" r="24" />
            <g transform="translate(-7 0)">
                <g class="pd-valve-shadow" opacity="0.24"><path d="M-15 -11h40l12 2h58a9 9 0 0 1 0 18h-58l-12 2h-40a11 11 0 0 1 0 -22z" fill="#000" /></g>
                <g class="pd-valve-lever">
                    <path d="M-15 -11h40l12 2h12v18h-12l-12 2h-40a11 11 0 0 1 0 -22z" fill="#5b6068" />
                    <path class="pd-valve-top" d="M-15 -11h40l12 2h12v14h-12l-12 2h-40a11 11 0 0 1 -11 -9a11 11 0 0 1 11 -9z" />
                    <rect class="pd-valve-wall" x="42" y="-10.5" width="60" height="21" rx="8" />
                    <rect class="pd-valve-cap" x="42" y="-10.5" width="60" height="17" rx="8" />
                    @foreach ([58, 67, 76, 85] as $x)
                        <rect class="pd-valve-wall" x="{{ $x }}" y="-7" width="2.6" height="10" rx="1.3" />
                    @endforeach
                </g>
                <path d="M-9.5 0L-4.75 -8.2h9.5L9.5 0L4.75 8.2h-9.5z" fill="#4b4f57" />
                <circle r="4" fill="#6b7179" />
            </g>
        </svg>
    </span>
    <label class="pd-valve-name" id="{{ $id }}-l" for="{{ $id }}">{{ $label }}</label>
    <span class="pd-valve-hint" aria-hidden="true"><span>{{ $hint[0] }}</span><span>{{ $hint[1] }}</span></span>
</div>
