import type { TFunction } from "i18next"
import { useTranslation } from "react-i18next"
import { StyleSheet, View } from "react-native"

import type { FeedItem } from "@/lib/types"

import { AppText } from "./app-text"
import { colors } from "./theme"

type FeedIntroProps = {
  displayName?: string
  currentUserCheckin?: FeedItem
  activeFriendCheckins?: FeedItem[]
  pastCheckins?: FeedItem[]
}

export function FeedIntro({
  displayName,
  currentUserCheckin,
  activeFriendCheckins = [],
  pastCheckins = [],
}: FeedIntroProps) {
  const { t } = useTranslation()
  const name = displayName?.trim()
  const now = new Date()
  const timeOfDay = getTimeOfDay(now.getHours())
  const recentCheckins = pastCheckins.filter((item) =>
    isRecentCheckin(item, now),
  )
  const activity = currentUserCheckin
    ? "checked-in"
    : activeFriendCheckins.length > 0
      ? "friends-active"
      : recentCheckins.length > 0
        ? "recent"
        : "quiet"
  const copy = getIntroCopy({
    activity,
    activeFriendCheckins,
    currentUserCheckin,
    name,
    recentCheckins,
    timeOfDay,
    seed: `${name ?? "guest"}|${activity}|${now.toDateString()}`,
    t,
  })

  return (
    <View style={styles.intro}>
      <View pointerEvents="none" style={styles.introOrb} />
      <AppText weight="bold" style={styles.title}>
        {copy.title}
      </AppText>
      <AppText style={styles.subtitle}>{copy.subtitle}</AppText>
    </View>
  )
}

type IntroActivity = "checked-in" | "friends-active" | "recent" | "quiet"
type TimeOfDay = "morning" | "afternoon" | "evening" | "night"

function getIntroCopy({
  activity,
  activeFriendCheckins,
  currentUserCheckin,
  name,
  recentCheckins,
  timeOfDay,
  seed,
  t,
}: {
  activity: IntroActivity
  activeFriendCheckins: FeedItem[]
  currentUserCheckin?: FeedItem
  name?: string
  recentCheckins: FeedItem[]
  timeOfDay: TimeOfDay
  seed: string
  t: TFunction
}) {
  const greetingName = name ? `, ${name}` : ""
  const friendSummary = summarizeFriends(activeFriendCheckins, t)

  if (activity === "checked-in" && currentUserCheckin) {
    const friendNote = activeFriendCheckins.length
      ? t("feed.intro.yourCircleOut", { summary: friendSummary })
      : t("feed.intro.friendsCanSee")

    return {
      title: choose(
        [
          t("feed.intro.checkedInTitle", {
            name: name ?? t("common.you"),
          }),
          t("feed.intro.checkedInTitleAlt", {
            name: name ?? t("common.you"),
          }),
          t("feed.intro.checkedInTitleAlt2", {
            name: name ?? t("common.you"),
          }),
        ],
        seed,
      ),
      subtitle: choose(
        [
          t("feed.intro.checkedInAt", {
            place: currentUserCheckin.location.name,
            friendNote,
          }),
          t("feed.intro.checkedInEnjoy", {
            place: currentUserCheckin.location.name,
          }),
          t("feed.intro.checkedInMap", {
            place: currentUserCheckin.location.name,
            friendNote,
          }),
        ],
        `${seed}|checked-in`,
      ),
    }
  }

  if (activity === "friends-active") {
    return {
      title: choose(
        [
          t("feed.intro.friendsActiveTitle"),
          name
            ? t("feed.intro.friendsActiveTitleNamed", { name })
            : t("feed.intro.friendsActiveTitleNamed", {
                name: t("common.you"),
              }),
          t("feed.intro.friendsActiveTitleAlt"),
        ],
        seed,
      ),
      subtitle: choose(
        [
          t("feed.intro.friendsActiveSee", { summary: friendSummary }),
          t("feed.intro.friendsActiveJoin", { summary: friendSummary }),
          t("feed.intro.friendsActiveClose", { summary: friendSummary }),
        ],
        `${seed}|friends-active`,
      ),
    }
  }

  if (activity === "recent") {
    const recentCount = recentCheckins.length
    const recentTimeframe =
      timeOfDay === "evening" || timeOfDay === "night" ? "today" : "lately"
    return {
      title: choose(
        [
          t("feed.intro.recentTitle"),
          t("feed.intro.recentTitleNamed", {
            name: name ?? t("friends.yourCircle"),
          }),
          t("feed.intro.recentTitleAlt"),
        ],
        seed,
      ),
      subtitle: choose(
        [
          recentCount === 1
            ? t("feed.intro.recentCountOne", {
                namePrefix: name ? `${name}, ` : "",
              })
            : t("feed.intro.recentCountMany", {
                count: recentCount,
                namePrefix: name ? `${name}, ` : "",
              }),
          t("feed.intro.recentSee", {
            timeframe: t(`feed.intro.${recentTimeframe}`),
          }),
          t("feed.intro.recentCatchUp"),
        ],
        `${seed}|recent`,
      ),
    }
  }

  return {
    title: choose(
      {
        morning: [
          t("feed.intro.morning", { name: greetingName }),
          t("feed.intro.startDay"),
        ],
        afternoon: [
          t("feed.intro.adventure"),
          t("feed.intro.afternoon", { name: greetingName }),
        ],
        evening: [
          t("feed.intro.dayTake"),
          t("feed.intro.evening", { name: greetingName }),
        ],
        night: [
          t("feed.intro.quietTonight"),
          t("feed.intro.night", { name: greetingName }),
        ],
      }[timeOfDay],
      seed,
    ),
    subtitle: choose(
      [
        t("feed.intro.quietNoRecent", {
          namePrefix: name ? `${name}, ` : "",
        }),
        t("feed.intro.quietCircle"),
        t("feed.intro.quietPlace"),
      ],
      `${seed}|quiet`,
    ),
  }
}

function getTimeOfDay(hour: number): TimeOfDay {
  if (hour < 5) return "night"
  if (hour < 12) return "morning"
  if (hour < 17) return "afternoon"
  if (hour < 22) return "evening"
  return "night"
}

function isRecentCheckin(item: FeedItem, now: Date) {
  const checkedInAt = item.checkedInAt?.toMillis()
  if (typeof checkedInAt !== "number") return false

  const age = now.getTime() - checkedInAt
  return age >= 0 && age <= 48 * 60 * 60 * 1000
}

function summarizeFriends(friends: FeedItem[], t: TFunction) {
  const names = friends
    .map((friend) => friend.ownerDisplayName.trim())
    .filter(Boolean)

  if (friends.length === 1)
    return t("feed.intro.friendOne", { name: names[0] ?? t("common.aFriend") })
  if (friends.length === 2) {
    return t("feed.intro.friendTwo", {
      first: names[0] ?? t("common.aFriend"),
      second: names[1] ?? t("common.anotherFriend"),
    })
  }

  const additionalCount = friends.length - 2
  return additionalCount === 1
    ? t("feed.intro.friendManyOne", {
        first: names[0] ?? t("common.friends"),
        second: names[1] ?? t("common.others"),
      })
    : t("feed.intro.friendManyMany", {
        first: names[0] ?? t("common.friends"),
        second: names[1] ?? t("common.others"),
        count: additionalCount,
      })
}

function choose(options: string[], seed: string) {
  let hash = 0
  for (const character of seed) {
    hash = (hash * 31 + character.charCodeAt(0)) | 0
  }

  return options[Math.abs(hash) % options.length]
}

const styles = StyleSheet.create({
  intro: {
    overflow: "hidden",
    padding: 16,
    borderBottomWidth: 1,
    borderColor: "#3DDCFF26",
    backgroundColor: "#3DDCFF0A",
    boxShadow: "0 12px 28px 0 #0000001A",
  },
  introOrb: {
    position: "absolute",
    top: -95,
    right: -55,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "#3DDCFF12",
  },
  title: {
    color: colors.white,
    fontSize: 28,
    lineHeight: 38,
  },
  subtitle: {
    maxWidth: 300,
    marginTop: 6,
    color: "#AAB8D0",
    fontSize: 16,
    lineHeight: 23,
  },
})
