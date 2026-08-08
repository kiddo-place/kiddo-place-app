# Decision Log

## Firebase as Backend

It makes development very fast. Firestore's noSQL denormalized structure is painful and it breaks my small normalized-relational-heart, but it gets the job done. Developing a backend in parallel would just be much slower.

But Firebase automatically takes care of auth, tokens, etc.

I'd eventually love to move this to Phoenix + Ash.

## Mapbox Maps

The Google Maps SDK on Android sucks ass big time. It looks bad, its UX and default UI is bad, and it's pricing is horrendous ($7 per 1k map loads, 10k map loads free).

Mapbox looks nice, has a much better SDK and UX, and a much nicer pricing ($4 per 1k MAU, 25k MAU free).

On iOS, we could use the native apple map. It has a good UX and is free. But it would mean that we need to implement all features twice for both maps, and there's a good possibility that Mapbox has some features that Apple Maps doesn't.

## Places to check in

We're using curated places that we store in our own database, and not from Google Places. The Google Places API is expensive af and its quality is meh.

We can import places ourselves e.g. from open data sources, and users can add new places themselves. Eventually we should have a report feature for places.

This is also a nice USP of the app, because we can control which places we want to emphasize: kiddo places!
