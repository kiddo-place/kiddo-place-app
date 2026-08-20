# Firestore Data Model

The app uses denormalized, read-oriented documents. A feed read should not need
one request per friend or a large `where in` query.

## Collections

### `users/{uid}`

The profile document is created only by `createProfile` after an invite code is
validated.

```text
displayName: string
children: string[]
friendCode: string
inviteCode: string
friendCodeNormalized: string
createdAt: timestamp
updatedAt: timestamp
activeCheckInId?: string
```

### `friendCodes/{normalizedCode}`

An opaque lookup document containing only the owner id and display name. The
client cannot read this collection; callable functions use it to validate
invites and friend requests.

```text
ownerId: string
ownerDisplayName: string
createdAt: timestamp
```

### `users/{uid}/friends/{friendUid}`

Symmetric, denormalized friend snapshots. A friends screen is one collection
read and does not need to fetch every profile.

### `users/{uid}/friendRequests/{requesterUid}`

Incoming request snapshot, readable only by its recipient. The sender has a
matching `users/{uid}/sentRequests/{recipientUid}` document so duplicate
requests can be rejected without another collection scan.

### `places/{placeId}`

Published places are readable by signed-in clients. The `geohash` field allows
the app to query the current map area directly from Firestore.

```text
name: string
address: string
attribution: string
latitude: number
longitude: number
geohash: string
status: "published"
source: "nrw" | "user"
sourceId?: string
createdBy?: string
createdAt: timestamp
```

### `checkIns/{checkInId}`

The canonical check-in owned by the parent. It stores a location snapshot and
child-name snapshots so historical feed entries do not change when a profile
is edited. Feed copies are created with the check-in and updated only when they
already exist.

### `users/{uid}/feedItems/{checkInId}`

A fan-out copy of a check-in for the owner and each friend at check-in time.
Feed documents are ordered by `checkedInAt`, so the app performs one bounded
query for current and historical items. Checkout updates the canonical record
and the original recipients' copies. The canonical recipient snapshot prevents
retries from creating feed items for friends added after the check-in.

## Write strategy

Callable functions are the only writers. `createProfile`, friend request
actions, and check-in actions use Admin SDK transactions/batches, keeping
multi-user invariants out of client code and making the Firestore rules easy to
audit. `activeCheckInId` is reserved with the canonical check-in in one
transaction so a parent cannot have concurrent active check-ins. A custom place
and its first check-in are created in that same transaction.
