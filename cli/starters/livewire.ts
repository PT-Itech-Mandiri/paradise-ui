import type { Starter } from "../starter.ts";
import { exampleLaravel, setupLaravel } from "../laravel.ts";
import { isNew } from "../html.ts";

const livewire: Starter = {
  prepare: isNew,
  setup: (c) => setupLaravel(c, []),
  add: (c, names) => setupLaravel(c, names),
  example(c) {
    exampleLaravel(c, "livewire/files", {
      pages:
        "`resources/views/livewire/orders.blade.php`, its class `app/Livewire/Orders.php`, the frame in `resources/views/layouts/app.blade.php` and `routes/web.php`",
      more: "\nA dialog opens in the browser without asking the server. To close it from PHP: `$this->dispatch('pd:close', id: 'new-order')`. A message: `$this->dispatch('pd:toast', title: 'Order saved', variant: 'success')`.\n",
    });
  },
};
export default livewire;
