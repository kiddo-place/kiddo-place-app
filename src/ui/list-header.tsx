import { type ReactNode } from "react"
import { StyleSheet, View } from "react-native"

import { StatusMessage } from "./status-message"

export function ListHeader({
  intro,
  error,
  errorTitle,
  pending,
  pendingTitle,
  pendingDetail,
}: {
  intro: ReactNode
  error?: string
  errorTitle: string
  pending: boolean
  pendingTitle: string
  pendingDetail: string
}) {
  return (
    <View style={styles.header}>
      {intro}

      {error && (
        <StatusMessage title={errorTitle} detail={error} tone="error" />
      )}

      {pending && <StatusMessage title={pendingTitle} detail={pendingDetail} />}
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    gap: 16,
  },
})
