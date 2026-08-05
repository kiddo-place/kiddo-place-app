import { getMessaging, getToken } from "@react-native-firebase/messaging"

import { unregisterDeviceToken } from "./data"

export async function unregisterCurrentDeviceToken() {
  const token = await getToken(getMessaging())
  await unregisterDeviceToken(token)
}
