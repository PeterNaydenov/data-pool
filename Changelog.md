# Release History



### 2.4.1 ( 2026-12-09)
- [x] Dependency update. Ask-for-promise@3.2.2;
- [x] Dependency update. @peter.naydenov/notice@2.6.2;
- [x] Dependency update. @peter.naydenov/walk@7.0.2;



### 2.4.0 ( 2026-12-09)
- [x] Adding an agent skill to the library;



### 2.3.0 ( 2026-10-11 )
- [x] Fix: Type definitions were invalid. Rewritten for TypeScript 4.7+, with separate types for import and require;
- [x] Fix: CommonJS build failed with "signals is not a function";
- [x] Fix: Keys with extension ('getProduct/12') did not reach the API method. TTL, dummy, update and no-cache settings of the key apply to all its extensions;
- [x] Fix: API results in signal stores are saved as signals;
- [x] Fix: 'update' sends arguments to the API method as a list, respects no-cache and creates missing stores;
- [x] Fix: Interval updates work when the record was requested together with other keys;
- [x] Fix: 'removeApi' removes only updates of the named API;
- [x] Fix: TTL of a record with extension could delete newer data;
- [x] Breaking: Failed API requests reject the result of 'get' and 'update'. Before, the promise never resolved;
- [x] Package: Removed generated files (graphify-out) and configs from the npm package. Added subpath exports for 'dist', 'src' and 'types';
- [x] Docs: Added 'pool.update' and API error handling. Fixed the 'removeApi' example;
- [x] Dependency update. @peter.naydenov/signals@1.5.1;
- [x] Dependency update. @peter.naydenov/notice@2.6.1;
- [x] Dependency update. @peter.naydenov/walk@7.0.1;



### 2.2.3 ( 2026-09-27 )
- [x] Dependency update. @peter.naydenov/walk@6.1.0;
- [x] Dependency update. @peter.naydenov/signals@1.4.0;



### 2.2.2 ( 2026-08-25 )
- [x] Dependency update. @peter.naydenov/signals@1.3.1;



### 2.2.1 ( 2026-08-20 )
- [x] Dependency update. @peter.naydenov/notice@2.5.0;
- [x] Dependency update. @peter.naydenov/walk@6.0.0;
- [x] Dependency update. @peter.naydenov/signals@1.3.0;
- [x] Dependency update. ask-for-promise@3.2.0;



### 2.2.0 ( 2026-07-30 )
- [x] Migrate tests from mocha to vitest;
- [x] Setting coverage-v8 for vitest instead of c8;
- [x] Dependency update. @peter.naydenov/notice@2.5.0;
- [x] Dependency update. @peter.naydenov/walk@5.0.7;
- [x] Dependency update. @peter.naydenov/signals@1.3.0;
- [x] Dev deps update. Typescript v.7.0.2;
- [x] Types folder was created;



### 2.1.4 ( 2026-07-24 )
- [x] Fix: `npm run cover` crashed on Node 26 with `ReferenceError: require is not defined in ES module scope, you can use import instead` — thrown from the bundled yargs in `c8@^11.0.0`. Bumped `c8` to `^12.0.0` (which pulls in yargs `^18.0.0`, friendly to Node 26's strict ESM resolution). Coverage now runs end-to-end: 27/27 tests pass, **95.38% statements, 86.48% branches, 96.87% functions, 95.38% lines** (537/563, 128/148, 31/32, 537/563). Library code unchanged — this is a pure dev-tool fix;
- [x] Types update;



### 2.1.3 ( 2026-04-05 )
- [x] Dependency update. ask-for-promise@3.1.1;



### 2.1.2 ( 2026-04-04 )
- [x] Dependency update. @peter.naydenov/notice@2.4.2;



### 2.1.1 ( 2025-10-24 )
- [x] Dependency update. Ask-for-promise@3.1.0;



### 2.1.0 ( 2025-10-21 )
- [x] Added JSDoc documentation to the library source code;
- [x] Implemented TypeScript declaration file generation from JSDoc comments using TypeScript compiler;
- [x] Set up build process with Rollup for multiple module formats: CommonJS (data-pool.cjs), ESM (data-pool.esm.mjs), and UMD (data-pool.umd.js);
- [x] Added conditional exports in package.json for environment-specific module loading;



### 2.0.3 ( 2025-10-14 )
- [x] Dependency update. @peter.naydenov/walk@5.0.2;



### 2.0.2 ( 2025-10-08 )
- [x] Dependency update. ask-for-promises@3.0.2;



### 2.0.1 ( 2025-07-03 )
- [x] Fix: Method 'has' breaks on some cases;



### 2.0.0 ( 2025-07-02 )
Version 2 is coming to make library more developer friendly.
- Method 'get' will return synchroneous results;
- Single request for multiple properties from the same store;
- Single request for multiple props from different stores;
- Change in function arguments related to store/property handling;
- Define a store as a "signal" store;
- Computed properties in "signal" store;
- All Signal stores are available to the computed function as an argument;
- Signal effects based on "signal" stores;
- Method `set` has optional argument - a validation function;
- Methodd `set` returns a boolean as a result of validation;
- [ ] Bug: Method 'has' breaks on some cases;





### 1.0.12 ( 2025-05-10)
- [x] Dependency update. @peter.naydenov/notice@2.4.1;



### 1.0.11 ( 2025-01-26)
- [x] Dependency update. @peter.naydenov/notice@2.4.0;



### 1.0.10 ( 2024-12-19)
- [x] Dependency update. @peter.naydenov/walk@5.0.1;
- [x] Dependency update. ask-for-promise@3.0.1;


### 1.0.9 (2024-12-13)
- [x] Dependency update. @peter.naydenov/notice@2.3.2;
- [x] Dependency update. ask-for-promise@2.0.5;
- [x] Dev dependencies update. C8@10.1.3



### 1.0.8 (2024-12-08)
- [x] Dependency update. @peter.naydenov/walk@5.0.0;
- [x] Dev dependencies update. Mocha@11.0.1



### 1.0.7 (2024-05-16)
- [x] Dependency update. Ask-for-promise@2.0.3
- [x] Dependency update. @peter.naydenov/walk@4.2.3;
- [x] Dependency update. @peter.naydenov/notice@2.3.1;
- [x] Dev dependencies update. C8@9.1.0, Chai@5.1.1, Mocha@10.4.0;



### 1.0.6 (2024-01-08)
- [x] Dependency update. Ask-for-promises@2.0.0;
- [x] Dependency update. @peter.naydenov/walk@4.2.1;
- [x] Dev dependencies update;


### 1.0.5 (2023-11-07)
- [x] Dependency update. Ask-for-promises@1.5.0;



### 1.0.0 (2022-11-07)
 - [x] Initial code;
 - [x] Test package;
 - [x] Documentation;

