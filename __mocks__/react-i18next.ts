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
