import { getFirestore } from "firebase-admin/firestore"

import "./init"

const firestoreDatabaseId = process.env.FIRESTORE_DATABASE_ID

export const db = firestoreDatabaseId
  ? getFirestore(firestoreDatabaseId)
  : getFirestore()
