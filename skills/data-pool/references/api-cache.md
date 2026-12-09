# APIs and cache policies

## Contents

- [API association and keyed records](#api-association-and-keyed-records)
- [Batch reads](#batch-reads)
- [Refresh and errors](#refresh-and-errors)
- [Method policies and record timers](#method-policies-and-record-timers)
- [Bypassing the cache](#bypassing-the-cache)
- [Dummy sources](#dummy-sources)

## API association and keyed records

`pool.addApi({ product: productAPI })` associates the name `product` with an
object of API methods. The alias becomes the store name, the method name becomes
the base key, and the complete slash-suffixed key becomes the cache location.

Pass API arguments after the address. Suffixes do not supply arguments, and
different argument sets need distinct locations when their results differ.

```js
import dataPool from '@peter.naydenov/data-pool';

const pool = dataPool();
let calls = 0;
pool.addApi({ product: {
  getProduct: async id => ({ id, revision: ++calls })
} });

const first = await pool.get(['getProduct/12', 'product'], 12);
const second = await pool.get(['getProduct/34', 'product'], 34);
const cached = pool.get(['getProduct/12', 'product']);
// first: { id: 12, revision: 1 }; second: { id: 34, revision: 2 }
// cached equals first; calls is still 2.

await pool.update(['getProduct/12', 'product'], 12);
const refreshed = pool.get(['getProduct/12', 'product']);
// refreshed: { id: 12, revision: 3 }
```

Both synchronous and promise-returning API methods work; a miss returns a promise
in either case. Cached reads return a copied value synchronously. In-flight
requests are not deduplicated, so two simultaneous misses can call the API twice.

Adding an existing API alias again preserves the previous association. To replace
an association, remove it first. `pool.removeApi('product,user')` also removes
those APIs' refresh policies and active refresh timers, while keeping cached data.

## Batch reads

`pool.get(batch)` returns an array, not a promise for the entire batch. Resolve
mixed cache hits, API promises, and missing values with `Promise.all`:

```js
import dataPool from '@peter.naydenov/data-pool';

const pool = dataPool();
pool.set(['name', 'profile'], 'Ada');
pool.addApi({
  user: { getDetails: async () => ({ active: true }) },
  product: { getCount: () => 4 }
});

const values = await Promise.all(pool.get([
  ['name', 'profile'],
  ['getDetails', 'user'],
  ['getCount', 'product'],
  ['missing', 'profile']
]));
// ['Ada', { active: true }, 4, null]
```

Arguments after the batch are shared by every requested API method. If individual
requests need different arguments, make separate `pool.get(address, ...args)`
calls and aggregate those with `Promise.all` instead.

## Refresh and errors

`await pool.update([fullLocation, store], ...args)` invokes the source even when
the record is cached. It resolves to `undefined`; fetch the cached value separately
afterward. With no-cache enabled, the response is not saved, so use `get` when
the fresh value itself is needed.

An API method that throws or rejects causes the foreground `get` or `update`
promise to reject with the same error. A failed request does not replace existing
cached data. Catch the rejection at the call site. A missing method yields
`null` from `get`; `update` completes without producing data.

## Method policies and record timers

The implementation distinguishes a **base key**, such as `getProduct`, from a
**full location**, such as `getProduct/12`. Policy lookup uses `store/baseKey`;
active timers and cached data use `store/fullLocation`.

| Purpose | Call | Scope |
| --- | --- | --- |
| Configure expiration | `pool.setTTL(['getProduct', 'product'], 1000)` | Method policy, milliseconds; also applies to manual `set` writes under that base key. |
| Remove expiration policy | `pool.removeTTL(['getProduct', 'product'])` | Removes the policy; does not cancel already scheduled TTL timers. |
| Configure polling | `pool.setUpdate(['getProduct', 'product'], 500)` | Method policy, milliseconds. |
| Stop one active refresh timer | `pool.removeUpdate(['getProduct/12', 'product'])` | Cancels that full location's timer and removes the base method's refresh policy. |
| Stop an API's refreshes | `pool.removeApi('product')` | Removes the association, all its refresh policies, and all its active refresh timers. |

Configure these policies with the base method key and an explicit store name.
Registering `getProduct/12` as a TTL or polling policy does not match the base-key
lookup. The same base-key rule applies to no-cache and dummy registration.

Set TTL before saving a value. It schedules expiration on a manual write or a
cached API result; it is not retroactive and cache hits do not restart it.
Expiration deletes the record without fetching a replacement. A later `get`
fetches again if an API is associated. `removeTTL` affects future saves, while a
previously scheduled deletion can still run. The public API has no TTL timer
cancellation method.

`setUpdate` records a policy without immediately starting a request. A subsequent
API miss through `get`, or an explicit `update`, starts polling with the supplied
API arguments. A cache hit alone does not start it. Refresh scheduling uses
timeouts, so avoid promising exact wall-clock cadence.

```js
import dataPool from '@peter.naydenov/data-pool';

const pool = dataPool();
pool.addApi({ status: { getStatus: async id => ({ id, online: true }) } });
pool.setUpdate(['getStatus', 'status'], 500);

let status;
try {
  status = await pool.get(['getStatus/server-a', 'status'], 'server-a');
  // Keep the policy active for as long as the application needs polling.
} finally {
  pool.removeUpdate(['getStatus/server-a', 'status']);
  // For all records and methods of this API: pool.removeApi('status').
}
```

For several active suffixes, cancel each full location or remove the entire API.
Removing just the base-key timer does not cancel a suffix's timer. Await in-flight
requests before teardown when possible. `flush` is not timer cleanup.

## Bypassing the cache

`pool.setNoCache([baseKey, store])` makes reads invoke the API and prevents their
results, including `update` results, from being saved. It does not delete the old
cache entry. `pool.removeNoCache([baseKey, store])` re-enables that old entry.
To restore caching with current data, remove no-cache and explicitly refresh the
desired full location, or flush that entry before the next read.

## Dummy sources

`pool.setDummy([baseKey, store], factory)` overrides both cached data and API
reads for every suffix of that method. The factory can return a value or a
promise and is called without arguments; close over any needed test data.
Use a factory for falsy values because a directly registered falsy value is not
selected by the implementation's dummy check.

```js
import dataPool from '@peter.naydenov/data-pool';

const pool = dataPool();
pool.set(['getCount/item-a', 'inventory'], 8);
pool.setDummy(['getCount', 'inventory'], () => 0);

const dummy = await pool.get(['getCount/item-a', 'inventory']); // 0
const stored = pool.exportStore('inventory')['getCount/item-a']; // 8
pool.removeDummy(['getCount', 'inventory']);
const restored = pool.get(['getCount/item-a', 'inventory']); // 8
```

Dummy reads return before cache writes, store events, TTL, or polling setup.
`update` with a dummy completes without saving the dummy result. Removing the
dummy reveals the backing cache or API again.
