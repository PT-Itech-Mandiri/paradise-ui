<?php

namespace App\Livewire;

use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use Illuminate\View\View;
use Livewire\Attributes\Layout;
use Livewire\Attributes\Locked;
use Livewire\Attributes\Session;
use Livewire\Attributes\Title;
use Livewire\Component;
use Livewire\WithPagination;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** The orders are invented and live in the session. Put a model in their place and keep the shape. */
#[Layout('layouts.app'), Title('Orders')]
class Orders extends Component
{
    use WithPagination;

    public const TERMS = ['30' => '30 days', '45' => '45 days', '0' => ['label' => 'In advance', 'note' => '2% less']];

    // Locked: a browser may not write into it.
    #[Locked, Session]
    public array $orders = [
        ['id' => 'SO-1042', 'customer' => 'Acme Refinery', 'tons' => 12.4, 'due' => '2027-01-22', 'state' => 'open'],
        ['id' => 'SO-1041', 'customer' => 'Northwind Foods', 'tons' => 3.2, 'due' => '2027-01-19', 'state' => 'packed'],
        ['id' => 'SO-1040', 'customer' => 'Contoso Water', 'tons' => 8.0, 'due' => '2027-01-15', 'state' => 'sent'],
        ['id' => 'SO-1039', 'customer' => 'Tailspin Yard', 'tons' => 1.6, 'due' => '2027-01-08', 'state' => 'late'],
        ['id' => 'SO-1038', 'customer' => 'Fabrikam Power', 'tons' => 18.9, 'due' => '2027-01-28', 'state' => 'open'],
        ['id' => 'SO-1037', 'customer' => 'Acme Refinery', 'tons' => 3.1, 'due' => '2027-01-05', 'state' => 'late'],
        ['id' => 'SO-1036', 'customer' => 'Northwind Foods', 'tons' => 5.6, 'due' => '2027-01-04', 'state' => 'sent'],
        ['id' => 'SO-1035', 'customer' => 'Contoso Water', 'tons' => 22.0, 'due' => '2026-12-30', 'state' => 'sent'],
        ['id' => 'SO-1034', 'customer' => 'Tailspin Yard', 'tons' => 2.4, 'due' => '2026-12-29', 'state' => 'sent'],
        ['id' => 'SO-1033', 'customer' => 'Fabrikam Power', 'tons' => 9.7, 'due' => '2026-12-28', 'state' => 'sent'],
        ['id' => 'SO-1032', 'customer' => 'Acme Refinery', 'tons' => 14.2, 'due' => '2026-12-22', 'state' => 'sent'],
        ['id' => 'SO-1031', 'customer' => 'Northwind Foods', 'tons' => 0.8, 'due' => '2026-12-21', 'state' => 'sent'],
        ['id' => 'SO-1030', 'customer' => 'Contoso Water', 'tons' => 6.5, 'due' => '2026-12-18', 'state' => 'sent'],
        ['id' => 'SO-1029', 'customer' => 'Fabrikam Power', 'tons' => 11.3, 'due' => '2026-12-17', 'state' => 'sent'],
    ];

    // The form for a new order
    public string $customer = '';

    public string $tons = '';

    // The form for a new customer
    public string $company = '';

    public string $mail = '';

    public string $terms = '';

    public function saveOrder(): void
    {
        $this->validate(
            ['customer' => ['required', 'string', 'max:120'], 'tons' => ['required', 'numeric', 'between:0.1,500']],
            ['customer.required' => 'Write who it is for', 'tons.*' => 'Write a number between 0.1 and 500'],
        );
        $last = collect($this->orders)->max(fn ($o) => (int) substr($o['id'], 3)) ?? 1000;
        array_unshift($this->orders, [
            'id' => 'SO-'.($last + 1),
            'customer' => $this->customer,
            'tons' => (float) $this->tons,
            'due' => now()->addWeeks(2)->toDateString(),
            'state' => 'open',
        ]);
        $this->reset('customer', 'tons');
        $this->resetPage('all');
        $this->dispatch('pd:close', id: 'new-order');
        $this->dispatch('pd:toast', title: 'Order saved', variant: 'success');
    }

    public function saveCustomer(): void
    {
        $this->validate([
            'company' => ['required', 'string', 'max:120'],
            'mail' => ['required', 'email'],
            'terms' => ['required', Rule::in(array_keys(self::TERMS))],
        ], [
            'company.required' => 'Write the name of the company',
            'mail.*' => 'Write a mail address with an @ in it',
            'terms.*' => 'Choose when they pay',
        ]);
        $this->clearCustomer();
        $this->dispatch('pd:toast', title: 'Customer saved', variant: 'success');
    }

    public function clearCustomer(): void
    {
        $this->reset('company', 'mail', 'terms');
        $this->resetValidation();
    }

    public function removeSent(): void
    {
        $this->orders = array_values(array_filter($this->orders, fn ($o) => $o['state'] !== 'sent'));
        $this->resetPage('all');
    }

    public function csv(): StreamedResponse
    {
        return response()->streamDownload(function () {
            $out = fopen('php://output', 'w');
            foreach ($this->orders as $o) {
                // A cell that begins with = or @ would be a formula in Excel.
                fputcsv($out, array_map(fn ($v) => preg_match('/^[=+\-@\t\r]/', (string) $v) ? "'$v" : $v, array_values($o)), escape: '');
            }
        }, 'orders.csv', ['Content-Type' => 'text/csv']);
    }

    public function render(): View
    {
        $orders = collect($this->orders);

        return view('livewire.orders', [
            'count' => $orders->count(),
            'sum' => $orders->sum('tons'),
            'lists' => [
                'all' => $this->page($orders, 'all'),
                'open' => $this->page($orders->where('state', 'open'), 'open'),
                'late' => $this->page($orders->where('state', 'late'), 'late'),
            ],
            'payment' => self::TERMS,
        ]);
    }

    /** With a model this is Order::where(...)->paginate(6, pageName: 'all'). */
    private function page(Collection $orders, string $name): LengthAwarePaginator
    {
        $page = $this->getPage($name);

        return new LengthAwarePaginator($orders->forPage($page, 6), $orders->count(), 6, $page, ['pageName' => $name]);
    }
}
