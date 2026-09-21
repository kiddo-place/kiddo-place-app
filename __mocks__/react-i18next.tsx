import { Text } from "react-native"

export const useTranslation = () => {
  return {
    t: (i18nKey: string) => i18nKey,
    i18n: {
      changeLanguage: () => new Promise(() => {}),
    },
  }
}

export const initReactI18next = {
  type: "3rdParty",
  init: () => {},
}

export const Trans = ({ i18nKey }: { i18nKey: string }) => {
  return <Text>{i18nKey}</Text>
}
