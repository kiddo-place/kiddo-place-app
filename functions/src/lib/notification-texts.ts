export type NotificationLocale = "en" | "de"
export type NotificationKey = "friendRequest" | "friendCheckIn"

export type NotificationValues = {
  requesterName?: string
  ownerName?: string
  placeName?: string
  children?: string[]
}

export const notificationTexts = {
  en: {
    friendRequest: {
      title: "New kiddo.place friend request",
      body: ({ requesterName }: NotificationValues) =>
        `${requesterName ?? "Someone"} wants to be your friend. Open the app to accept.`,
    },
    friendCheckIn: {
      title: "A friend checked in on kiddo.place",
      body: ({ ownerName, placeName, children }: NotificationValues) =>
        `${ownerName ?? "A friend"} just checked in at ${placeName ?? "a kiddo place"} ${formatChildren("en", children ?? [])}.`,
    },
  },
  de: {
    friendRequest: {
      title: "kiddo.place Freundschaftsanfrage",
      body: ({ requesterName }: NotificationValues) =>
        `${requesterName ?? "Jemand"} möchte dein Freund auf kiddo.place sein. Öffne die App zum Annehmen.`,
    },
    friendCheckIn: {
      title: "Jemand ist auf kiddo.place aktiv!",
      body: ({ ownerName, placeName, children }: NotificationValues) =>
        `${ownerName ?? "Ein Freund"} ist gerade bei ${placeName ?? "einem kiddo.place"} ${formatChildren("de", children ?? [])} eingecheckt.`,
    },
  },
} as const

export function getNotificationText(
  locale: NotificationLocale,
  key: NotificationKey,
  values: NotificationValues,
) {
  const text = notificationTexts[locale][key]
  return {
    title: text.title,
    body: text.body(values),
  }
}

function formatChildren(locale: NotificationLocale, children: string[]) {
  if (children.length === 0) return ""
  if (children.length === 1)
    return locale === "de" ? `mit ${children[0]}` : `with ${children[0]}`
  if (children.length === 2) {
    return locale === "de"
      ? `mit ${children[0]} und ${children[1]}`
      : `with ${children[0]} and ${children[1]}`
  }

  const lastChild = children[children.length - 1]
  return locale === "de"
    ? `mit ${children.slice(0, -1).join(", ")} und ${lastChild}`
    : `with ${children.slice(0, -1).join(", ")}, and ${lastChild}`
}
