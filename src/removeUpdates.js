function removeUpdates ( updateRequest, intervals, store ) {
        // Keys are formatted as `${store}/${key}`
        const prefix = `${store}/`;
        Object.keys ( updateRequest ).forEach ( k => {
                    if ( k.startsWith(prefix) )   delete updateRequest[k]
            })
        Object.keys ( intervals ).forEach  ( k => {
                    if ( k.startsWith(prefix) ) {
                                clearTimeout ( intervals[k] )
                                delete intervals[k]
                        }
            })
} // removeUpdates func.



export default removeUpdates


