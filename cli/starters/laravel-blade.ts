import type { Starter } from "../starter.ts";
import { exampleLaravel, setupLaravel } from "../laravel.ts";
import { isNew } from "../html.ts";

const blade: Starter = {
  prepare: isNew,
  setup: (c) => setupLaravel(c, []),
  add: (c, names) => setupLaravel(c, names),
  example(c) {
    exampleLaravel(c, "laravel-blade/files", {
      pages:
        "`resources/views/orders.blade.php`, its controller `app/Http/Controllers/OrderController.php` and `routes/web.php`",
    });
  },
};
export default blade;
