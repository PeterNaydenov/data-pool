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



/**
 * Data record address: [ key, storeName ]. Key can contain '/' to separate the data identifier from extensions.
 * Store name is 'default' when omitted.
 * @typedef {[key: string, store?: string]} KeyRequest
 */

/**
 * @typedef {Object} DataPoolAPI
 * @property {() => string[]} list - Returns list of all existing stores.
 * @property {(request: string | KeyRequest | KeyRequest[]) => boolean} has - Checks if store or store-key exists.
 * @property {(request: KeyRequest | KeyRequest[], ...args: any[]) => any} get - Returns requested data or fetches from API.
 * @property {(request: KeyRequest, data: any, validationFn?: (data: any) => boolean) => boolean} set - Creates or updates a data record.
 * @property {(request: KeyRequest, fn: (...args: any[]) => any, ...args: any[]) => boolean} setComputed - Creates a computed property in signal stores.
 * @property {(request: KeyRequest | KeyRequest[], fn: (...args: any[]) => any, ...args: any[]) => void} setEffect - Creates a signal effect.
 * @property {(stores: string | string[]) => string[]} setSignalStore - Defines stores as signal stores. Returns list of all signal stores.
 * @property {(store: string, data: Record<string, any>) => void} importStore - Adds data as a store.
 * @property {(store: string) => Record<string, any> | null} exportStore - Exports store as an object.
 * @property {(event: string, fn: (...args: any[]) => any) => void} on - Listens for store changes.
 * @property {(apis: Record<string, any>) => void} addApi - Associates APIs with data-pool.
 * @property {(names: string) => void} removeApi - Removes API associations.
 * @property {(request: KeyRequest, interval: number) => void} setUpdate - Sets recurring updates for API records.
 * @property {(request: KeyRequest) => void} removeUpdate - Removes recurring updates.
 * @property {(request: KeyRequest, ...args: any[]) => Promise<void>} update - Requests fresh data from the related API.
 * @property {(request: KeyRequest, ttl: number) => void} setTTL - Sets TTL for a record.
 * @property {(request: KeyRequest) => void} removeTTL - Removes TTL.
 * @property {(request: KeyRequest, dummy: any) => void} setDummy - Sets dummy data source. Functions are called on every request.
 * @property {(request: KeyRequest) => void} removeDummy - Removes dummy data source.
 * @property {(request: KeyRequest) => void} setNoCache - Sets no-cache for a record.
 * @property {(request: KeyRequest) => void} removeNoCache - Removes no-cache setting.
 * @property {(target?: string | [key?: string | null, store?: string]) => void} flush - Flushes data from stores.
 */



import askForPromise from 'ask-for-promise'         // Promise utility. Docs: https://github.com/PeterNaydenov/ask-for-promise
import walk          from '@peter.naydenov/walk'    // Walk utility. Docs: https://github.com/PeterNaydenov/walk
import notice        from '@peter.naydenov/notice'  // Event emitter. Docs: https://github.com/PeterNaydenov/notice
import signals       from '@peter.naydenov/signals' // Signals. Docs: https://github.com/PeterNaydenov/signals

import readKey        from './readKey.js'
import getData        from './getData.js'
import setData        from './setData.js'
import setComputed    from './setComputed.js'
import setEffect      from './setEffect.js'
import setSignalStore from './setSignalStore.js'
import setDummy       from './setDummy.js'
import listStoreNames from './listStoreNames.js'
import setUpdate      from "./setUpdate.js"
import removeUpdates  from "./removeUpdates.js"
import updateData     from "./updateData.js"



function setupListOfRequestedParams ( ks) {
            if ( typeof ks[0] === 'string' )   ks = [ ks ]   // Unify the input data structure 
            const list = ks.reduce ( ( res, item ) => {
                                            const st = item[1] || 'default';
                                            let ls = item[0].split(',').map ( k => k.trim () )
                                            ls.forEach ( k => res.push ( [k, st] ) )
                                            return res
                            },[] )
            return list
    } // setupListOfRequestedParams func.



function createDataStore () {
    // *** Creates internal data-structures
    const 
          eBus = notice ()
        , signalNest = signals () 
        ;
    return { 
              db             : {}   // Stores are here
            , apiDB          : {}   // APIs
            , ttlRequest     : {}   // TTL settings place
            , updateRequest  : {}   // Update settings place
            , timeouts       : {}   // Active TTL timeouts object
            , intervals      : {}   // Active update intervals object
            , dummyRequest   : {}   // store/key that will provide always dummy data
            , signalStores   : []   // Stores that will be used for signals
            , validationStore : {}   // Validation functions
            , noCacheRequest : new Set()  // store/key that should not have cache
            , walk
            , askForPromise
            , eBus
            , signalNest
            , setupListOfRequestedParams
            , readKey
        }
} // CreateDataStore func.



/**
 * Creates a new data-pool instance.
 * @returns {DataPoolAPI} The data-pool API object.
 */
function dataPool () {
    const dependencies = createDataStore ();

/**
 *    dataStore -> API -> Auth
 *    - dataStore is not related to Auth;
 *    - data can be related to API method
 *    
 */



    

const API = {   // Data-pool API
              list         : listStoreNames ( dependencies.db ) // list Stores
            , has          : ( ks ) => {   // Checks if store or store-key exist 
                                    if ( typeof ks === 'string' ) {
                                                let list = ks.split(',').map ( k => k.trim () );
                                                return list.every ( k => dependencies.db[k] ? true : false )
                                        }
                                    const list = setupListOfRequestedParams ( ks )
                                    
                                    return list.every ( ([k, store]) => {
                                                const { location } = readKey ( k )
                                                if ( !dependencies.db[store]?.hasOwnProperty(location) )   return false
                                                return true
                                            })
                                } // has func. 
            , get            : getData ( dependencies )
            , set            : setData ( dependencies )
            , setComputed    : setComputed ( dependencies )
            , setEffect      : setEffect ( dependencies )
            , setSignalStore : setSignalStore ( dependencies )   // Set the store as a signal store
            , importStore  : (store,data) => {  // Add data as a store
                            if ( !dependencies.db[store] )   dependencies.db[store] = {}
                            if ( dependencies.signalStores.includes ( store ) ) {
                                        if ( !dependencies.db[store] )   dependencies.db[store] = {}
                                        Object.entries ( data ).forEach ( ([k,v]) =>  dependencies.db[store][k] = dependencies.signalNest.state ( v )   )
                                }
                            else {
                                        dependencies.db[store] = walk({data})   
                                }
                } // importStore func. 
            , exportStore  : ( store ) => {  // Export store as a data
                        if ( !dependencies.db[store] )   return null
                        if ( dependencies.signalStores.includes ( store ) ) {
                                    return   Object.entries ( dependencies.db[store] ).reduce ( (res,[k,v]) => {
                                                    res[k] = v.get ()
                                                    return res
                                                }, {})
                            }
                        else {
                                    return walk ({ data : dependencies.db[store] })
                           }                        
                } // exportStore func.
            , on           : dependencies.eBus.on
            , addApi       : ( income ) => {
                                    let ups = Object.assign ( {}, income, dependencies.apiDB );
                                    Object.keys(ups).forEach ( k => dependencies.apiDB[k] = ups[k]   )
                                }
            , removeApi    : ( names ) => {
                                    const list = names.split ( ',' ).map ( k => k.trim () );
                                    list.forEach ( name => {
                                                delete dependencies.apiDB[name]
                                                removeUpdates ( dependencies.updateRequest, dependencies.intervals, name )
                                        })
                                }
            , setUpdate    :  setUpdate ( dependencies )
            , removeUpdate : ([ loc, store ]) => {
                                    const 
                                          { key, location } = readKey ( loc )
                                        , activeUpdate = dependencies.intervals[`${store}/${location}`]
                                        ;
                                    if ( activeUpdate )   clearTimeout ( activeUpdate )
                                    delete dependencies.updateRequest[`${store}/${key}`]
                                }
            , update       : updateData ( dependencies )
            , setTTL       : ( [key, store], ttl ) =>        dependencies.ttlRequest[`${store}/${key}`] = ttl
            , removeTTL    : ( [key, store] )      => delete dependencies.ttlRequest[`${store}/${key}`]
            , setDummy     : setDummy ( dependencies.dummyRequest )
            , removeDummy  : ([key,store='default'] ) => {
                                    delete dependencies.dummyRequest[`${store}/${key}`]
                                }
            , setNoCache    : ( [key, store='default'] ) => dependencies.noCacheRequest.add ( `${store}/${key}` )
            , removeNoCache : ( [key, store='default'] ) => dependencies.noCacheRequest.delete ( `${store}/${key}` )
            , flush          : function flush () {
                                        if ( arguments.length === 0 ) {
                                                    Object.keys ( dependencies.db ).forEach ( k => dependencies.db[k] = {} )
                                                    return
                                            }
                                        if ( typeof arguments[0] === 'string' ) {
                                                    const storeList = arguments[0].split ( ',').map ( s => s.trim () );
                                                    storeList.forEach ( s => {
                                                                if ( dependencies.db[s] )   dependencies.db[s] = {}
                                                        })
                                                    return
                                            }
                                        const [ k=null, store='*' ] = arguments[0];
                                        const { key,location } = (k!=null) ? readKey ( k ) : { key: k, location: k }
                                        if ( store === '*' ) {
                                                    Object.keys ( dependencies.db ).forEach ( k => {
                                                                dependencies.db[k] = {}
                                                                // TODO: eBus event? 
                                                        })
                                                    return
                                            }
                                            
                                        if ( !key ) {
                                                    if ( dependencies.db[store] )   dependencies.db[store] = {}
                                                    return
                                            }

                                        if ( dependencies.db[store] && dependencies.db[store][location]) {
                                                    delete dependencies.db[store][location]
                                            }
                                    } // flush func.
            // TODO: persist storage - add new value without deleting the old ones.
            //  values are arrays ... last value is the actual value.
            // write   // TODO: Define method for store persistence 
            // read    // TODO: Define method for loading store from disk, db or else...
        }
  dependencies.eBus.on ( 'update', arg => API.update ( ...arg )   )
  return API
} // dataStore func.



export default dataPool


