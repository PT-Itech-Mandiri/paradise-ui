@php
    $log = <<<'LOG'
    08:00:01 start  worker 1
    08:00:02 info   reading the queue, 12 jobs waiting
    08:00:04 warn   job 7 took longer than 2 s
    08:00:05 error  job 9 failed: the file could not be opened, it will be tried again in a minute
    08:00:06 info   11 jobs done
    LOG;
    $tones = static fn (string $line) => str_contains($line, ' error ') ? 'error' : (str_contains($line, ' warn ') ? 'warning' : null);
@endphp
<x-pd.code-block label="worker.log" :code="$log" :$tones style="width: 100%; max-width: 36rem; max-height: 18rem" />
