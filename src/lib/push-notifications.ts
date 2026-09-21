import { getInstallations, getId } from "@react-native-firebase/installations"

import { unregisterPushRegistration } from "@/data/push"

export async function unregisterCurrentDeviceInstallation() {
  const installationId = await getId(getInstallations())
  await unregisterPushRegistration(installationId)
}
