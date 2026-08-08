import { getLocales } from "expo-localization"
import i18next from "i18next"
import { initReactI18next } from "react-i18next"

import de from "./locales/de"
import en from "./locales/en"

export const appLocales = ["en", "de"] as const
export type AppLocale = (typeof appLocales)[number]
export type AppLanguage = AppLocale | "cimode"

export function normalizeLocale(value: unknown): AppLocale {
  return value === "de" ? "de" : "en"
}

export function getDeviceLocale(): AppLocale {
  return normalizeLocale(getLocales()[0]?.languageCode?.toLowerCase())
}

export function changeAppLocale(locale: unknown) {
  return changeAppLanguage(normalizeLocale(locale))
}

export function changeAppLanguage(language: AppLanguage) {
  return i18next.changeLanguage(language)
}

void i18next.use(initReactI18next).init({
  fallbackLng: "en",
  lng: getDeviceLocale(),
  resources: {
    en: { translation: en },
    de: { translation: de },
  },
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
})

export default i18next
