function saveApiResult ( dependencies, store, location, data ) {
    // *** Saves API response as a store record. Records in signal stores are signals
    const { db, walk, signalNest, signalStores } = dependencies;

    if ( !db[store] )   db[store] = {}
    if ( !signalStores.includes ( store ) ) {
                db[store][location] = data
                return
        }
    if ( db[store].hasOwnProperty ( location ) )   db[store][location].set ( walk({data}) )
    else                                           db[store][location] = signalNest.state ( walk({data}) )
} // saveApiResult func.



export default saveApiResult


