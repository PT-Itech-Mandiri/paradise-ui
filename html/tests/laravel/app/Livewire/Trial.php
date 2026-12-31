<?php

namespace App\Livewire;

use Livewire\Component;

/** Not a starter: only what the parts have to survive. Every press draws the page again on the server. */
class Trial extends Component
{
    public string $company = '';

    public string $terms = '';

    public int $count = 0;

    public array $saved = [];

    public function more(): void
    {
        usleep(400_000);
        $this->count++;
    }

    public function save(): void
    {
        $this->validate(['company' => 'required|min:3', 'terms' => 'required'], ['company.*' => 'Write the name', 'terms.*' => 'Choose one']);
        $this->saved[] = "$this->company, $this->terms";
        $this->reset('company', 'terms');
        $this->dispatch('pd:close', id: 'live-dialog');
    }

    public function render()
    {
        return view('livewire.trial');
    }
}
