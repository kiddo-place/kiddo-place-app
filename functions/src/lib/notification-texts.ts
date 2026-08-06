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
      title: "New friend request",
      body: ({ requesterName }: NotificationValues) =>
        `${requesterName ?? "Someone"} wants to be your friend.`,
    },
    friendCheckIn: {
      title: "Friend checked in",
      body: ({ ownerName, placeName, children }: NotificationValues) =>
        `${ownerName ?? "A friend"} just checked in at ${placeName ?? "a kiddo place"} with ${formatChildren("en", children ?? [])}.`,
    },
  },
  de: {
    friendRequest: {
      title: "Neue Freundschaftsanfrage",
      body: ({ requesterName }: NotificationValues) =>
        `${requesterName ?? "Jemand"} möchte dein Freund sein.`,
    },
    friendCheckIn: {
      title: "Freund ist eingecheckt",
      body: ({ ownerName, placeName, children }: NotificationValues) =>
        `${ownerName ?? "Ein Freund"} ist gerade bei ${placeName ?? "einem kiddo.place"} mit ${formatChildren("de", children ?? [])} eingecheckt.`,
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
  if (children.length === 0)
    return locale === "de" ? "keinen Kindern" : "no children"
  if (children.length === 1) return children[0]
  if (children.length === 2) {
    return locale === "de"
      ? `${children[0]} und ${children[1]}`
      : `${children[0]} and ${children[1]}`
  }

  const lastChild = children[children.length - 1]
  return locale === "de"
    ? `${children.slice(0, -1).join(", ")} und ${lastChild}`
    : `${children.slice(0, -1).join(", ")}, and ${lastChild}`
}
