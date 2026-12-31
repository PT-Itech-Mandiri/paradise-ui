<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\View\View;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** The orders are invented and live in the session. Put a model in their place and keep the shape. */
class OrderController extends Controller
{
    public const TERMS = ['30' => '30 days', '45' => '45 days', '0' => ['label' => 'In advance', 'note' => '2% less']];

    private const FIRST = [
        ['id' => 'SO-1042', 'customer' => 'Acme Refinery', 'tons' => 12.4, 'due' => '2027-01-22', 'state' => 'open'],
        ['id' => 'SO-1041', 'customer' => 'Northwind Foods', 'tons' => 3.2, 'due' => '2027-01-19', 'state' => 'packed'],
        ['id' => 'SO-1040', 'customer' => 'Contoso Water', 'tons' => 8.0, 'due' => '2027-01-15', 'state' => 'sent'],
        ['id' => 'SO-1039', 'customer' => 'Tailspin Yard', 'tons' => 1.6, 'due' => '2027-01-08', 'state' => 'late'],
        ['id' => 'SO-1038', 'customer' => 'Fabrikam Power', 'tons' => 18.9, 'due' => '2027-01-28', 'state' => 'open'],
        ['id' => 'SO-1037', 'customer' => 'Acme Refinery', 'tons' => 3.1, 'due' => '2027-01-05', 'state' => 'late'],
    ];

    public function index(Request $request): View
    {
        return view('orders', ['orders' => $this->orders($request), 'terms' => self::TERMS]);
    }

    public function store(Request $request): RedirectResponse
    {
        // The errors go into a bag of their own: the view opens the dialog again when it is not empty.
        $order = $request->validateWithBag('order', [
            'customer' => ['required', 'string', 'max:120'],
            'tons' => ['required', 'numeric', 'between:0.1,500'],
        ], [
            'customer.required' => 'Write who it is for',
            'tons.*' => 'Write a number between 0.1 and 500',
        ]);
        $orders = $this->orders($request);
        $last = collect($orders)->max(fn ($o) => (int) substr($o['id'], 3)) ?? 1000;
        array_unshift($orders, [
            'id' => 'SO-'.($last + 1),
            'customer' => $order['customer'],
            'tons' => (float) $order['tons'],
            'due' => now()->addWeeks(2)->toDateString(),
            'state' => 'open',
        ]);
        $request->session()->put('orders', $orders);

        return to_route('orders');
    }

    public function customer(Request $request): RedirectResponse
    {
        $request->validate([
            'company' => ['required', 'string', 'max:120'],
            'mail' => ['required', 'email'],
            'terms' => ['required', Rule::in(array_keys(self::TERMS))],
        ], [
            'company.required' => 'Write the name of the company',
            'mail.*' => 'Write a mail address with an @ in it',
            'terms.*' => 'Choose when they pay',
        ]);

        return to_route('orders');
    }

    public function clear(Request $request): RedirectResponse
    {
        $request->session()->put('orders', array_values(array_filter($this->orders($request), fn ($o) => $o['state'] !== 'sent')));

        return to_route('orders');
    }

    public function csv(Request $request): StreamedResponse
    {
        $orders = $this->orders($request);

        return response()->streamDownload(function () use ($orders) {
            $out = fopen('php://output', 'w');
            foreach ($orders as $o) {
                // A cell that begins with = or @ would be a formula in Excel.
                fputcsv($out, array_map(fn ($v) => preg_match('/^[=+\-@\t\r]/', (string) $v) ? "'$v" : $v, array_values($o)), escape: '');
            }
        }, 'orders.csv', ['Content-Type' => 'text/csv']);
    }

    private function orders(Request $request): array
    {
        return $request->session()->get('orders', self::FIRST);
    }
}
