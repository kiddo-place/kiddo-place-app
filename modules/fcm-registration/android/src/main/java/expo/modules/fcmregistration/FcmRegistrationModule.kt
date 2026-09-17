package expo.modules.fcmregistration

import com.google.android.gms.tasks.Tasks
import com.google.firebase.messaging.FirebaseMessaging
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class FcmRegistrationModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("FcmRegistration")

    AsyncFunction("registerAsync") {
      Tasks.await(FirebaseMessaging.getInstance().register())
    }
  }
}
