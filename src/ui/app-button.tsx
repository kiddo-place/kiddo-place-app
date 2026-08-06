import { SymbolView, type SymbolViewProps } from "expo-symbols"
import { isValidElement, type ReactNode } from "react"
import { ActivityIndicator, Pressable, StyleSheet } from "react-native"
import type { PressableProps, StyleProp, ViewStyle } from "react-native"

import { AppText } from "./app-text"
import { colors } from "./theme"

type AppButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "successOutline"
  | "danger"

type AppButtonProps = Omit<PressableProps, "children" | "style" | "onPress"> & {
  title: string
  variant?: AppButtonVariant
  icon?: SymbolViewProps["name"] | ReactNode
  textColor?: string
  loading?: boolean
  iconOnly?: boolean
  onPress: () => void
  style?: StyleProp<ViewStyle>
}

export function AppButton({
  title,
  variant = "primary",
  icon,
  textColor,
  loading = false,
  iconOnly = false,
  disabled = false,
  onPress,
  style,
  ...props
}: AppButtonProps) {
  const defaultTextColor = {
    primary: "#10210E",
    secondary: colors.soft,
    outline: colors.cyanLight,
    successOutline: colors.limeLight,
    danger: "#FF9AA6",
  }[variant]
  const resolvedTextColor = textColor ?? defaultTextColor

  const isDisabled = disabled || loading

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? title}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        iconOnly && styles.iconOnly,
        style,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={resolvedTextColor} />
      ) : isValidElement(icon) ? (
        icon
      ) : icon ? (
        <SymbolView
          name={icon as SymbolViewProps["name"]}
          size={17}
          tintColor={resolvedTextColor}
        />
      ) : null}
      {!iconOnly && (
        <AppText
          weight="semibold"
          style={[
            styles.text,
            { color: resolvedTextColor, textAlign: "center" },
          ]}
        >
          {loading ? `${title}...` : title}
        </AppText>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primary: {
    minHeight: 54,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: colors.lime,
    boxShadow: "0 8px 18px 0 #6FDC3D24",
  },
  secondary: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#FFFFFF22",
    borderRadius: 15,
    backgroundColor: "#FFFFFF08",
  },
  outline: {
    minHeight: 46,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#3DDCFF3D",
    borderRadius: 14,
    backgroundColor: "#3DDCFF0D",
  },
  successOutline: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#6FDC3D55",
    borderRadius: 15,
    backgroundColor: "#6FDC3D12",
  },
  danger: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#FF7A8A35",
    borderRadius: 14,
    backgroundColor: "#FF7A8A0D",
  },
  iconOnly: {
    width: 38,
    paddingHorizontal: 0,
  },
  text: {
    fontSize: 15,
  },
  disabled: {
    opacity: 0.38,
    boxShadow: "none",
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.985 }],
  },
})
