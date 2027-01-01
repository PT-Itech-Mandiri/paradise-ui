{{--
  <x-pd.upload-dock id="uploads" can="cancel retry remove" :jobs="$jobs" />
  Each job: id, name, status (queued, running, done, error), and if you like progress, note and error.
  Listen for pd:cancel and pd:retry, and change a job with Paradise.upload('uploads', {...}).
--}}
@props(['id', 'jobs' => [], 'can' => '', 'title' => 'Uploads', 'open' => true])
@php
    $can = preg_split('/\s+/', $can, -1, PREG_SPLIT_NO_EMPTY);
    $jobs = collect($jobs)->map(fn ($j) => [...$j, 'status' => in_array($j['status'] ?? null, ['running', 'done', 'error'], true) ? $j['status'] : 'queued']);
    $busy = $jobs->whereIn('status', ['running', 'queued'])->count();
    $failed = $jobs->where('status', 'error')->count();
    $done = $jobs->where('status', 'done')->count();
    $sum = implode(', ', array_filter([$busy ? "$busy in progress" : '', $failed ? "$failed failed" : '', $done ? "$done done" : '']));
    $acts = [['retry', 'Retry', 'refresh', ['error']], ['cancel', 'Cancel', 'x', ['running', 'queued']], ['remove', 'Remove', 'x', ['done', 'error']]];
@endphp
<section {{ $attributes->class('pd-upload-dock')->merge(['id' => $id, 'aria-label' => $title] + ($can ? ['data-can' => implode(' ', $can)] : [])) }}>
    <div class="pd-upload-head">
        <div class="pd-upload-titles">
            <p class="pd-upload-title">{{ $title }}</p>
            <p class="pd-upload-sum" role="status">{{ $sum ?: 'Nothing to do' }}</p>
        </div>
        <x-pd.icon-button :label="'Show '.$title" icon="chevron-down" size="icon-sm" class="pd-upload-toggle" aria-expanded="{{ $open ? 'true' : 'false' }}" aria-controls="{{ $id }}-panel" :tip="false" />
    </div>
    <div class="pd-upload-panel" id="{{ $id }}-panel" @if (! $open) hidden @endif>
        <div class="pd-upload-list">
            @foreach ($jobs as $job)
                @php
                    $status = $job['status'];
                    $progress = $job['progress'] ?? null;
                    $note = $job['note'] ?? null;
                    $error = $job['error'] ?? null;
                @endphp
                <div class="pd-upload-job" role="group" aria-label="{{ $job['name'] }}" wire:key="{{ $id }}-{{ $job['id'] }}" data-id="{{ $job['id'] }}" data-status="{{ $status }}" @if ($progress !== null) data-progress="{{ $progress }}" @endif @if ($note !== null) data-note="{{ $note }}" @endif @if ($error !== null) data-error="{{ $error }}" @endif>
                    <div class="pd-upload-main">
                        @if ($status === 'running')
                            <div class="pd-progress" role="progressbar" aria-label="{{ $job['name'] }}" aria-valuemin="0" aria-valuemax="100" @if ($progress !== null) aria-valuenow="{{ $progress }}" style="--pd-value: {{ max(0, min(100, $progress)) }}" @endif><span class="pd-progress-label" aria-hidden="true">{{ $job['name'] }}</span><span class="pd-progress-value" aria-hidden="true">{{ $progress === null ? '' : round($progress).'%' }}</span><div class="pd-progress-track"></div></div>
                        @else
                            <p class="pd-upload-name">{{ $job['name'] }}</p>
                        @endif
                        <p class="pd-upload-note">@if ($status === 'error'){{ $error ?: 'Failed' }}@elseif ($status === 'done')<x-pd.icon name="check" />Done@elseif ($status === 'queued')Waiting@else{{ $note }}@endif</p>
                    </div>
                    @foreach ($acts as [$act, $word, $picture, $when])
                        @if (in_array($act, $can, true) && in_array($status, $when, true))
                            <x-pd.icon-button :label="$word.' '.$job['name']" :icon="$picture" size="icon-sm" class="pd-upload-act" data-act="{{ $act }}" :tip="false" />
                        @endif
                    @endforeach
                </div>
            @endforeach
        </div>
    </div>
</section>
