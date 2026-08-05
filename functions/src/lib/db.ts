import { getFirestore } from "firebase-admin/firestore"

import "./init"

export const db = getFirestore()
