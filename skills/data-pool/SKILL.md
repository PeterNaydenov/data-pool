---
name: data-pool
description: >-
  Integrates and debugs @peter.naydenov/data-pool stores, API caching, TTL,
  scheduled refreshes, dummy sources, and signal stores in JavaScript or
  TypeScript. Applies to code that imports this package and requests to use,
  explain, or modify its pool.get, pool.set, setComputed, and setEffect APIs. Excludes
  database connection pools, Git storage, and other caching or signal libraries.
license: MIT
metadata:
  library: "@peter.naydenov/data-pool"
  library-version: "2.3.0"
---

# Data-pool

Build in-memory data layers for Node.js and browser applications using the
package's default factory. These instructions describe the repository's 2.3.0
implementation; check the target project's installed version before applying
version-specific behavior.

## Start with the requested behavior

1. Inspect the project's package manifest and existing pool usage. Choose an
   ordinary store for stored values, a signal store for reactive dependencies,
   or an API association for fetched and cached records. An API store can also
   be a signal store.
2. Read only the reference relevant to the task:
   - [Stores, validation, and events](references/stores.md): ordinary reads and
     writes, batch addressing, import/export, listeners, and flushing.
   - [APIs and cache policies](references/api-cache.md): API arguments, keyed
     records, async batches, refresh, TTL, polling, no-cache, and dummy sources.
   - [Signal stores](references/signals.md): initialization order, computed
     callbacks, effects, and API-backed signals.
3. Implement against the public pool API. Use local fake APIs to verify cache
   misses and hits; check refreshed values and failures when those paths change.
   For reactive changes, check the derived value and effect calls. For timer
   changes, use the project's fake-timer tools and clean up scheduled refreshes.

## Essential contract

- Record addresses are `[key, storeName]`, in that order. `get` and `has` also
  accept batches of tuples or comma-separated keys inside a tuple. Use explicit
  store names for API, TTL, and polling calls.
- `getProduct/12` selects API method `getProduct` and cache location
  `getProduct/12`. The suffix is an identifier, not an automatically forwarded
  argument: call `pool.get(['getProduct/12', 'product'], 12)`.
- One requested record returns a value, a promise for an API miss, or `null`
  when absent without a source. Multiple records return an array that can mix
  values and promises. Use `await` for a single API read and `Promise.all` for
  a batch; do not assume cached reads have `.then()`.
- `await pool.update(address, ...args)` waits for refresh and resolves without
  the data. Read the updated value with `pool.get(address)` afterward.
- Declare signal stores before inserting their data. Computed callbacks receive
  raw signal stores and read dependencies with `.get()`. Effect callbacks
  receive only explicitly supplied extra arguments.

## Minimal ordinary store

```js
import dataPool from '@peter.naydenov/data-pool';

const pool = dataPool();
pool.set(['name', 'profile'], 'Ada');
pool.set(['age', 'profile'], 36);

const name = pool.get(['name', 'profile']); // 'Ada'
const fields = pool.get(['name,age', 'profile']); // ['Ada', 36]
const missing = pool.get(['unknown', 'profile']); // null
```

## When changing the library itself

Use the target checkout's implementation and tests to resolve documentation
conflicts. The README's two-argument `removeTTL` example differs from the
implementation: use `pool.removeTTL([key, store])`.

- `src/main.js` defines the public API, store lifecycle, and policy registration.
- `src/getData.js`, `src/updateData.js`, and `src/saveApiResult.js` implement API
  reads, refreshes, and signal-aware caching. Check both read and refresh paths
  when changing API behavior.
- `src/readKey.js` separates the base method key from the full cache location.
- `src/setSignalStore.js`, `src/setComputed.js`, and `src/setEffect.js` wrap
  `@peter.naydenov/signals`; do not infer their callbacks from another library.
- Run `npm test` for library changes. For source or public type changes, also run
  `npm run build`, which builds the distributions and regenerates declarations
  from JSDoc. Do not repair generated declarations in isolation.

For maintenance of this skill, [behavioral cases](evals/evals.json) contain
realistic prompts and observable expectations, and [discovery cases](evals/triggers.json)
cover both relevant and unrelated requests. Run them with the intended agent
with and without the skill to assess its effect; these files do not run themselves.
