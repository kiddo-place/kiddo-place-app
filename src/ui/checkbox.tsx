import { SymbolView } from "expo-symbols"
import { Pressable, PressableProps, View } from "react-native"

import { AppText } from "./app-text"

type CheckboxProps = PressableProps & {
  selected?: boolean
  children: React.ReactNode
}

export function Checkbox({ children, selected, ...rest }: CheckboxProps) {
  return (
    <Pressable
      {...rest}
      style={{
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 6,
        marginVertical: -6,
      }}
    >
      <View
        style={[
          {
            width: 24,
            height: 24,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 7,
            borderWidth: 1,
            borderColor: "#FFFFFF55",
          },
          selected && {
            borderColor: "#6FDC3D",
            backgroundColor: "#6FDC3D",
          },
        ]}
      >
        {selected && (
          <SymbolView
            name={{
              ios: "checkmark",
              android: "check",
            }}
            size={18}
            tintColor="#10210E"
          />
        )}
      </View>
      <AppText
        weight="semibold"
        style={{ flex: 1, flexShrink: 1, fontSize: 14 }}
      >
        {children}
      </AppText>
    </Pressable>
  )
}
