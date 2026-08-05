import { getApps, initializeApp } from "firebase-admin/app"
import { setGlobalOptions } from "firebase-functions/options"

if (getApps().length === 0) {
  initializeApp()
}

setGlobalOptions({
  region: "europe-west3",
})
