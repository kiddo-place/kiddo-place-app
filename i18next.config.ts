export default {
  locales: ["en", "de"],
  extract: {
    input: "src/**/*.{js,jsx,ts,tsx}",
    output: "src/i18n/locales/{{language}}.ts",
    outputFormat: "ts",
    mergeNamespaces: true,
  },
}
