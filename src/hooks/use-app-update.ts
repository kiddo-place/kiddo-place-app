import * as Updates from "expo-updates"
import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { Alert } from "react-native"

export function useAppUpdate() {
  const { t } = useTranslation()
  const [dismissedUpdateId, setDismissedUpdateId] = useState<string>()
  const hasCheckedForUpdate = useRef(false)
  const {
    availableUpdate,
    downloadedUpdate,
    isChecking,
    isDownloading,
    isRestarting,
    isStartupProcedureRunning,
    isUpdateAvailable,
    isUpdatePending,
    lastCheckForUpdateTimeSinceRestart,
  } = Updates.useUpdates()

  useEffect(() => {
    if (
      hasCheckedForUpdate.current ||
      !Updates.isEnabled ||
      isStartupProcedureRunning ||
      isChecking ||
      lastCheckForUpdateTimeSinceRestart
    ) {
      return
    }

    hasCheckedForUpdate.current = true
    void Updates.checkForUpdateAsync().catch(() => undefined)
  }, [
    isChecking,
    isStartupProcedureRunning,
    lastCheckForUpdateTimeSinceRestart,
  ])

  const updateId =
    downloadedUpdate?.type === "new"
      ? downloadedUpdate.updateId
      : availableUpdate?.type === "new"
        ? availableUpdate.updateId
        : undefined
  const isVisible =
    (isUpdateAvailable || isUpdatePending) &&
    (!updateId || dismissedUpdateId !== updateId)

  function dismissUpdate() {
    if (!updateId) return

    setDismissedUpdateId(updateId)
  }

  async function downloadUpdate() {
    try {
      await Updates.fetchUpdateAsync()
    } catch {
      showUpdateError()
    }
  }

  function restartForUpdate() {
    void Updates.reloadAsync().catch(() => {
      showUpdateError()
    })
  }

  function showUpdateError() {
    Alert.alert(
      t("feed.update_error_title"),
      t("feed.update_error_description"),
    )
  }

  return {
    isVisible,
    isPending: isUpdatePending,
    isDownloading,
    isRestarting,
    onInstall: isUpdatePending ? restartForUpdate : downloadUpdate,
    onDismiss: dismissUpdate,
  }
}
