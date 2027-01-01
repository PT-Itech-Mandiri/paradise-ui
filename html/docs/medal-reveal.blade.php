@php
    $medals = [
    ['gold', 'Hundred days', 'Something done on a hundred days in a row.', ['#25395F', '#CF3F2E'], '<svg viewBox="0 0 100 100" aria-hidden="true" fill="currentColor" font-size="46" font-weight="800" text-anchor="middle"><text x="50" y="66">100</text></svg>'],
    ['silver', 'Second wind', 'Came back after a month away.', ['#1D5653', '#9CC5C9'], '<svg viewBox="0 0 100 100" aria-hidden="true" fill="currentColor" font-size="46" font-weight="800" text-anchor="middle"><path d="M14 66H66Q82 66 82 52T68 38 56 48M10 50H44Q58 50 58 36T44 22 32 32M22 82H52" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"></path></svg>'],
    ['bronze', 'First mountain', 'The first list that was finished.', ['#34512F', '#E8AA32'], '<svg viewBox="0 0 100 100" aria-hidden="true" fill="currentColor" font-size="46" font-weight="800" text-anchor="middle"><path d="M6 80 38 24 54 52 64 38 94 80ZM38 24 30 40 38 46 46 38Z" fill-rule="evenodd"></path></svg>'],
    ];
@endphp
<div style="display: flex; flex-direction: column; align-items: center; gap: 1rem; width: 100%; max-width: 48rem; margin-inline: auto">
    <div id="medal-place" style="width: 100%">
        <x-pd.medal-reveal :metal="$medals[0][0]" :name="$medals[0][1]" :note="$medals[0][2]" :ribbon="$medals[0][3]">{!! $medals[0][4] !!}</x-pd.medal-reveal>
    </div>
    @foreach ($medals as [$metal, $name, $note, $ribbon, $mark])
        <template data-medal>
            <x-pd.medal-reveal :metal="$metal" :name="$name" :note="$note" :ribbon="$ribbon">{!! $mark !!}</x-pd.medal-reveal>
        </template>
    @endforeach
  <button class="pd-button" type="button" id="medal-next">Give the next medal</button>
</div>
<script>
  let round = 0;
  document.getElementById("medal-next").addEventListener("click", () => {
    const all = document.querySelectorAll("template[data-medal]");
    const medal = all[++round % all.length].content.firstElementChild.cloneNode(true);
    medal.setAttribute("data-confetti", "");
    document.getElementById("medal-place").replaceChildren(medal);
  });
</script>
