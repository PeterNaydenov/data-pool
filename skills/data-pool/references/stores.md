# Stores, validation, and events

## Addressing and public methods

| Operation | Call | Result or behavior |
| --- | --- | --- |
| Create a pool | `dataPool()` | An independent pool; the factory takes no configuration. |
| Write a record | `pool.set([key, store], data, validator?)` | `true` on acceptance; `false` on failed existing validation. |
| Read a record | `pool.get([key, store])` | Value, API promise, or `null`. |
| Read several keys | `pool.get(['name,age', store])` | Ordered array when more than one key is requested. |
| Read across stores | `pool.get([['name', 'profile'], ['total', 'cart']])` | Ordered array; API misses can be promises inside it. |
| Check stores | `pool.has('profile,cart')` | Whether every named store exists, including empty stores. |
| Check records | `pool.has(['name,age', 'profile'])` | Whether every requested location exists, regardless of its value. |
| List stores | `pool.list()` | Names of materialized stores. |
| Import data | `pool.importStore(store, object)` | Replaces an ordinary store; signal imports assign individual fields. |
| Export data | `pool.exportStore(store)` | Object, or `null` for a missing store. |
| Watch a store | `pool.on(store, (key, oldData, newData) => {})` | Registers a change listener. |
| Flush one record | `pool.flush([key, store])` | Removes the full location, subject to the falsy-value limitation below. |
| Flush stores | `pool.flush('profile,cart')` | Empties the named stores. |
| Flush all data | `pool.flush()` | Empties all materialized stores. |

The omitted store defaults to `'default'` for ordinary `set`, `get`, and tuple
`has` calls. `set` accepts one record at a time; it does not expand comma-separated
keys. A slash in a key is part of the stored location, not nested object access.

`addApi` alone does not materialize a store. Reading a missing ordinary record
can create an empty store. `flush` empties stores without removing their names,
so `pool.has(store)` can remain true after flushing.

## Copies and writes

Ordinary `set`, `get`, `importStore`, and `exportStore` copy plain data through
the library's walk utility. Mutating a retrieved plain object does not update
the store; write the changed value back with `set`.

```js
import dataPool from '@peter.naydenov/data-pool';

const pool = dataPool();
pool.set(['profile', 'users'], { name: 'Ada' });
const profile = pool.get(['profile', 'users']);
profile.name = 'Grace';
const beforeWrite = pool.get(['profile', 'users']); // { name: 'Ada' }
pool.set(['profile', 'users'], profile);
const afterWrite = pool.get(['profile', 'users']); // { name: 'Grace' }
```

Avoid extending this guarantee to every object type or every ingestion path.
Ordinary API results are stored directly before copies are returned to readers;
code retaining the original API payload should treat it as immutable. Signal
import/export also has different copying behavior.

## Validation

`set(address, data, validator)` registers the first validator for the store and
base key. That first write is accepted without running the newly registered
validator. Later `set` calls use it, including calls to other slash-suffixed
locations under the same base key. A later validator argument cannot replace it.
Importing a store or caching an API response does not use this validator.

Validate the initial value explicitly when every stored value must satisfy an
invariant:

```js
import dataPool from '@peter.naydenov/data-pool';

const pool = dataPool();
const validAge = value => Number.isInteger(value) && value >= 0;
const initialAge = 36;
if (!validAge(initialAge)) throw new TypeError('Invalid initial age');

const seeded = pool.set(['age', 'profile'], initialAge, validAge); // true
const rejected = pool.set(['age', 'profile'], -1); // false
const age = pool.get(['age', 'profile']); // 36
```

## Events and lifecycle limits

For ordinary `set`, listeners receive the full location, old value, and proposed
new value. The event fires before the write; use the callback's `newData` rather
than re-reading the pool to obtain the incoming value. API reads and updates
emit the store event with `oldData` set to `undefined`. Prefer `setEffect` for
reactive signal dependencies. TTL expiration and `flush` do not emit equivalent
change events. The pool exposes no public `off` or disposal method.

`flush` clears data only. It leaves API associations, validators, dummy sources,
cache policies, and active timers in place. Stop API refreshes separately.

In 2.3.0, single-record `flush` checks the stored value's truthiness and can leave
ordinary records containing `0`, `false`, `''`, `null`, or `undefined` in place.
Check `pool.has(address)` when debugging this case. Emptying a whole store works
but removes other records too; do not substitute that broader operation silently.
