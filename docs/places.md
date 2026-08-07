# Places to Check-in

kiddo.place uses curated places, stored in our own database, and not just any Google Places. The Google Places API is expensive af and sucks ass big time.

## How it works

We store a geohash for each place. When showing the map, we can query all places within the viewport bounds by their geohash.
