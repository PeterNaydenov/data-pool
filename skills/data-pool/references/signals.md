# Signal stores

## Initialization and computed values

Declare the store before calling `set`, `importStore`, or fetching API data:

```js
import dataPool from '@peter.naydenov/data-pool';

const pool = dataPool();
pool.setSignalStore('cart');
pool.importStore('cart', { quantity: 2, unitPrice: 10 });
pool.setComputed(['total', 'cart'], ({ cart }) => {
  return cart.quantity.get() * cart.unitPrice.get();
});

const initialTotal = pool.get(['total', 'cart']); // 20
const messages = [];
pool.setEffect(['quantity', 'cart'], sink => {
  sink.push('quantity changed');
}, messages);

pool.set(['quantity', 'cart'], 3);
const updatedTotal = pool.get(['total', 'cart']); // 30
// messages: ['quantity changed']
```

`pool.setSignalStore('cart,settings')` and
`pool.setSignalStore(['cart', 'settings'])` both work and return the list of
declared signal stores. This declaration does not itself populate the stores.
Declaring an already populated ordinary store logs an error and does not convert
existing values into signals. Create and populate a new signal store instead of
relying on a late declaration as a migration.

`pool.setComputed([key, signalStore], fn, ...extraArgs)` returns `false` when the
target is not a declared signal store. The callback receives an object keyed by
the declared signal-store names, then the supplied extra arguments. Values in
that object are raw signals: call their `.get()` methods to register dependencies.
Make the dependency stores and records exist before defining the computed value.

Use `pool.get(address)` elsewhere to read ordinary values; it unwraps signals and
computed values. Extra arguments passed to `pool.get` on a computed signal are
passed to the underlying signal getter; verify the installed signals package's
behavior before depending on advanced argument overrides.

## Effects

`pool.setEffect(requests, fn, ...extraArgs)` watches existing signal records.
Requests can be a single tuple, comma-separated keys within a tuple, or a batch
of tuples across declared signal stores. Name the store explicitly.

The effect runs on changes to its selected dependencies; registration does not
perform an initial call. The callback receives the provided extra arguments,
not an event object, the signal-store context, or automatic old/new values.
Read required values from the pool inside the callback, or supply dependencies
explicitly as extra arguments.

`setEffect` does not return a cleanup function, and the pool exposes no public
effect-disposal method. Do not invent `stopEffect`, `unsubscribe`, or `destroy`
methods. Attach effects to the intended lifetime of the pool.

## API-backed signal records

Declare the API alias as a signal store before fetching. Successful API reads and
explicit refreshes create or update signals, so cached reads, computed values,
and effects continue to work:

```js
import dataPool from '@peter.naydenov/data-pool';

const pool = dataPool();
pool.setSignalStore('inventory');
let count = 0;
pool.addApi({ inventory: { getCount: () => ++count } });
await pool.get(['getCount', 'inventory']);

pool.setComputed(['double', 'inventory'], ({ inventory }) => {
  return inventory.getCount.get() * 2;
});
let notifications = 0;
pool.setEffect(['getCount', 'inventory'], () => { notifications += 1; });

await pool.update(['getCount', 'inventory']);
const current = pool.get(['getCount', 'inventory']); // 2
const double = pool.get(['double', 'inventory']); // 4
// notifications: 1
```

`exportStore` unwraps signal fields and includes computed fields, but does not
deep-copy each resulting value. Treat nested exported signal values as read-only.
Importing into a signal store assigns new signals to the supplied keys; after
dependencies and effects are wired, prefer `set` to change existing records so
their signal identities are preserved.
