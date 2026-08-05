import { defineSecret } from "firebase-functions/params"

import "./init"

export const GOOGLE_PLACES_API_KEY = defineSecret("GOOGLE_PLACES_API_KEY")
