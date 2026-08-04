import { forwardRef } from "react"
import { Platform, TextInput, TextInputProps } from "react-native"

import { colors } from "./theme"

type AppTextInputProps = TextInputProps

export const AppTextInput = forwardRef<TextInput, AppTextInputProps>(
  function AppTextInput({ style, ...rest }, ref) {
    return (
      <TextInput
        ref={ref}
        {...rest}
        style={[
          {
            borderRadius: 12,
            borderWidth: 1,
            borderColor: "#FFFFFF22",
            fontSize: 17,
            padding: 16,
            color: colors.white,
            fontFamily: Platform.select({
              android: "Fredoka_500Medium",
              ios: "Fredoka-Medium",
            }),
          },
          style,
        ]}
      />
    )
  },
)
