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

// sloppy slop sloptime

function getIntroCopy({
  activity,
  activeFriendCheckins,
  currentUserCheckin,
  name,
  recentCheckins,
  timeOfDay,
  seed,
}: {
  activity: IntroActivity
  activeFriendCheckins: FeedItem[]
  currentUserCheckin?: FeedItem
  name?: string
  recentCheckins: FeedItem[]
  timeOfDay: TimeOfDay
  seed: string
}) {
  const greetingName = name ? `, ${name}` : ""
  const friendSummary = summarizeFriends(activeFriendCheckins)

  if (activity === "checked-in" && currentUserCheckin) {
    const friendNote = activeFriendCheckins.length
      ? `${friendSummary}. Your circle is out too.`
      : "Your friends can see where you are."

    return {
      title: choose(
        [
          `${name ?? "You"}, you're out and about`,
          `${name ?? "You"}, your adventure is on`,
          `${name ?? "You"}, you're checked in`,
        ],
        seed,
      ),
      subtitle: choose(
        [
          `Checked in at ${currentUserCheckin.location.name}. ${friendNote}`,
          `Enjoy ${currentUserCheckin.location.name}. Don't forget to check out when you're done.`,
          `${currentUserCheckin.location.name} is on today's map. ${friendNote}`,
        ],
        `${seed}|checked-in`,
      ),
    }
  }

  if (activity === "friends-active") {
    return {
      title: choose(
        [
          "Friends are out and about",
          name
            ? `${name}, your circle is on the move`
            : "Your circle is on the move",
          "There's activity nearby",
        ],
        seed,
      ),
      subtitle: choose(
        [
          `${friendSummary}. See where everyone is spending time.`,
          `${greetingName ? `${name}, ` : ""}${friendSummary.toLowerCase()}. Maybe join them?`,
          `${friendSummary}. Your next outing could be close by.`,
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
          "Good times are still fresh",
          `${name ?? "Your circle"} has been busy`,
          "Recently out and about",
        ],
        seed,
      ),
      subtitle: choose(
        [
          `${name ? `${name}, ` : ""}${recentCount} recent check-in${recentCount === 1 ? "" : "s"} to catch up on.`,
          `See where your friends have been spending time ${recentTimeframe}.`,
          "Your friends have been out recently. Catch up on their latest adventures.",
        ],
        `${seed}|recent`,
      ),
    }
  }

  return {
    title: choose(
      {
        morning: [`Good morning${greetingName}`, "Start the day outside"],
        afternoon: ["A little adventure?", `Good afternoon${greetingName}`],
        evening: ["Where did the day take you?", `Good evening${greetingName}`],
        night: ["A quiet one tonight?", `Good night${greetingName}`],
      }[timeOfDay],
      seed,
    ),
    subtitle: choose(
      [
        `${name ? `${name}, ` : ""}no recent check-ins yet. Maybe start one?`,
        "Your circle is quiet for now. There's always room for a new outing.",
        "Find a kiddo place and make the next memory.",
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

function summarizeFriends(friends: FeedItem[]) {
  const names = friends
    .map((friend) => friend.ownerDisplayName.trim())
    .filter(Boolean)

  if (friends.length === 1)
    return `${names[0] ?? "A friend"} is checked in nearby`
  if (friends.length === 2) {
    return `${names[0] ?? "A friend"} and ${names[1] ?? "another friend"} are checked in nearby`
  }

  const additionalCount = friends.length - 2
  return `${names[0] ?? "Friends"}, ${names[1] ?? "others"} and ${additionalCount} more friend${additionalCount === 1 ? "" : "s"} are checked in nearby`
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
