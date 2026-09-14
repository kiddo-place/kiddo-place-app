import { getLocales } from "expo-localization"
import i18next, { changeLanguage } from "i18next"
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
  return changeLanguage(language)
}

// The default export is i18next's configured singleton; the named `use` export
// is incorrectly identified as a React hook by the hooks linter.
// oxlint-disable-next-line import/no-named-as-default-member
void i18next.use(initReactI18next).init({
  fallbackLng: "en",
  lng: getDeviceLocale(),
  resources: {
    en: { translation: en.translation },
    de: { translation: de.translation },
  },
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
})

export default i18next
