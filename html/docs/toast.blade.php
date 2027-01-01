{{-- On the page that comes after a form: return back()->with('saved', 'Order saved'). From Livewire: $this->dispatch('pd:toast', title: 'Order saved', variant: 'success'). --}}
<x-pd.toast text="The yard has it now">Order saved</x-pd.toast>
