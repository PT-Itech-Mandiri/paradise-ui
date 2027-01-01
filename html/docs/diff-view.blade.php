@php
    $before = <<<'JS'
    export function total(rows) {
      let sum = 0;
      for (const row of rows) {
        sum += row.count;
      }
      return sum;
    }

    export const name = "first draft";
    JS;
    $after = <<<'JS'
    export function total(rows) {
      let sum = 0;
      for (const row of rows) {
        sum += row.count ?? 0;
      }
      return sum;
    }

    export const name = "second draft";
    export const done = true;
    JS;
@endphp
<x-pd.diff-view label="total.js" :$before :$after style="width: 100%; max-width: 48rem" />
