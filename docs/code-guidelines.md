# Code Guidelines

## UI Components

- Reusable UI Components should be in the `ui/` directory
- UI Components that belong to a feature should be in the corresponding `ui/[feature]/` directory
- UI Components should mainly be visually. Fetching or updating should generally happen on the screens, not in the UI component, unless a UI component requires it (e.g. mapbox map component loads its API token)
- if you add a one-off component to a screen that has multiple styles which you add to the `StyleSheet` object of the screen, it's an indicator that it should be a standalone UI component instead. Screens should mostly have to handle layout styling
- UI components should have no layout around them: no margins or transparent paddings. They should visually be edge-to-edge to the component bounds. Layout happens on the screen, or in other parent components.
- For icons or other props, use render props, not just strings. Sometimes icons need different sizes or positions, which is much easier with render props.
- UI Components usually shouldn't have a `style` prop that is used for layouting. Layouting should happen by wrapping components in the parent component, not by passing a padding or margin into the component.
- same for borders at the top or the bottom: if the border is a divider on the layout, it should be in the layout (parent component) and not the UI component.

## React

- Use the on/handle naming convention for functions that handle events. e.g. `onPress` has a `handlePress`. If `handlePress` sounds too generic, it could be `handleContinuePress`

## Fetching data

- Use tanstack query whenever possible
- loading data should use `useQuery`, so you get loading and error states out of the box. Queries should be in the data directory
- queries should use `queryOptions()` for good typing of options
- async mutating data should use `useMutation` whenever possible, so you get loading and error states out of the box
- async mutations, for example those when submitting a form or clicking a button, must have a visible loading state (like a button loading spinner), or use optimistic UI (when it makes sense, like leaving a like or reaction). When a `useMutation` handles multiple buttons, for example on a dynamically rendered list, use the mutation's `variables` in combination with `isPending` to toggle the loading state
- any effects caused by a mutation, such as navigation or showing a toast or similar, should use `onSuccess` or `onError`

## i18n

i18n keys are often a pain in the ass. To make it less painful, we try to name keys based on the context in the app, instead of the content of the translations.

- we want to prevent that changing the text of a translation changes some other text unintentionally just because it reuses this translation by accident.
- refactoring a component, or changing the design of a component, shouldn't cause the i18n key to be suddenly wrong.
- i18n keys should not simply describe its english content. we shouldn't need to change the i18n key when we change the wording inside some text. e.g. `feed.list_screen_title` instead of `feed.my_feed`. it also shouldn't describe the component visually, in case the visuals change. e.g. `checkin.children_title` instead of `checkin.with_children` or `checkin.children_eyebrow`.
- i18n keys should be grouped by feature. e.g. `feed.list_screen_title`
- i18n keys should use `snake_case`, not `kebap-case` or `camelCase`.
- no deep nesting in i18n keys.
- usually an i18n key of a feature shouldn't be used in another feature. it's a sign that the component is in the wrong feature directory and/or needs some refactoring
- just because text is identical doesn't necessarily mean it should share the same translation key
- the `common` group in i18n translations should really be reserved for common text that is unspecific to a feature, and not as a group for translations that are shared between multiple features (see above). Common text includes stuff like "Back", "Cancel", "Save" etc
- any debug/dev only text should not need translations
- keys in the translation files should not be sorted alphabetically. Translations that are near each other in the app (e.g. on the same screen) should also be near to each other in the translation files, to make it easier to spot them at a glance.

## Packages

- when installing packages, make sure you're installing the latest version
- when a package's docs say to install it with `pnpm expo install`, then use that instead of a regular `pnpm install`
