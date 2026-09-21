import { registerWebModule, NativeModule } from "expo"

// FcmRegistrationModule is not available on the web platform.
class FcmRegistrationModule extends NativeModule<Record<string, never>> {
  registerAsync(): Promise<void> {
    return Promise.resolve()
  }
}

export default registerWebModule(FcmRegistrationModule, "FcmRegistrationModule")
