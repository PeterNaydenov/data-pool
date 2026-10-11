/**
 * Data Pool
 *
 * Data layer for node apps and single page application (SPA). Data-pool simplifies
 * data maintenance with:
 * - Multiple data stores
 * - Stores with immutable data
 * - Signal stores with computed properties and effects
 * - API based stores
 * - Caching data records from API requests
 * - Optional TTL for each data record
 * - Optional update schedule for each data record
 * - Mechanism to fake API request responses
 *
 * History notes:
 * - Development started on October 27th, 2022
 * - Published on GitHub for first time: November 7th, 2022
 *
 * @returns {DataPoolAPI} The data-pool API object with methods for data management.
 */
export type KeyRequest = [key: string, store?: string];
export type DataPoolAPI = {
    /**
     * - Returns list of all existing stores.
     */
    list: () => string[];
    /**
     * - Checks if store or store-key exists.
     */
    has: (request: string | KeyRequest | KeyRequest[]) => boolean;
    /**
     * - Returns requested data or fetches from API.
     */
    get: (request: KeyRequest | KeyRequest[], ...args: any[]) => any;
    /**
     * - Creates or updates a data record.
     */
    set: (request: KeyRequest, data: any, validationFn?: (data: any) => boolean) => boolean;
    /**
     * - Creates a computed property in signal stores.
     */
    setComputed: (request: KeyRequest, fn: (...args: any[]) => any, ...args: any[]) => boolean;
    /**
     * - Creates a signal effect.
     */
    setEffect: (request: KeyRequest | KeyRequest[], fn: (...args: any[]) => any, ...args: any[]) => void;
    /**
     * - Defines stores as signal stores. Returns list of all signal stores.
     */
    setSignalStore: (stores: string | string[]) => string[];
    /**
     * - Adds data as a store.
     */
    importStore: (store: string, data: Record<string, any>) => void;
    /**
     * - Exports store as an object.
     */
    exportStore: (store: string) => Record<string, any> | null;
    /**
     * - Listens for store changes.
     */
    on: (event: string, fn: (...args: any[]) => any) => void;
    /**
     * - Associates APIs with data-pool.
     */
    addApi: (apis: Record<string, any>) => void;
    /**
     * - Removes API associations.
     */
    removeApi: (names: string) => void;
    /**
     * - Sets recurring updates for API records.
     */
    setUpdate: (request: KeyRequest, interval: number) => void;
    /**
     * - Removes recurring updates.
     */
    removeUpdate: (request: KeyRequest) => void;
    /**
     * - Requests fresh data from the related API.
     */
    update: (request: KeyRequest, ...args: any[]) => Promise<void>;
    /**
     * - Sets TTL for a record.
     */
    setTTL: (request: KeyRequest, ttl: number) => void;
    /**
     * - Removes TTL.
     */
    removeTTL: (request: KeyRequest) => void;
    /**
     * - Sets dummy data source. Functions are called on every request.
     */
    setDummy: (request: KeyRequest, dummy: any) => void;
    /**
     * - Removes dummy data source.
     */
    removeDummy: (request: KeyRequest) => void;
    /**
     * - Sets no-cache for a record.
     */
    setNoCache: (request: KeyRequest) => void;
    /**
     * - Removes no-cache setting.
     */
    removeNoCache: (request: KeyRequest) => void;
    /**
     * - Flushes data from stores.
     */
    flush: (target?: string | [key?: string | null, store?: string]) => void;
};
/**
 * Creates a new data-pool instance.
 * @returns {DataPoolAPI} The data-pool API object.
 */
declare function dataPool(): DataPoolAPI;
export default dataPool;
