<x-pd.scroll-area label="Sizes" style="width: 100%; max-width: 20rem; height: 13rem; border: 1px solid var(--edge); border-radius: var(--r-field); background: var(--card)">
  <ul style="margin: 0; padding: 0; list-style: none">
    @foreach (range(1, 24) as $i)
      <li style="padding: 0.625rem 1rem; @if (! $loop->last) border-bottom: 1px solid var(--border) @endif">{{ $i }} in</li>
    @endforeach
  </ul>
</x-pd.scroll-area>
