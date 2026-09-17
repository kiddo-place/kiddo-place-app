import { NativeModule, requireNativeModule } from "expo"
import { Platform } from "react-native"

declare class FcmRegistrationModule extends NativeModule<
  Record<string, never>
> {
  registerAsync(): Promise<void>
}

const nativeModule =
  Platform.OS === "android"
    ? requireNativeModule<FcmRegistrationModule>("FcmRegistration")
    : null

export default {
  registerAsync: () => nativeModule?.registerAsync() ?? Promise.resolve(),
}
