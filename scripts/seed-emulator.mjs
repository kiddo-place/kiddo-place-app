const projectId = process.env.GCLOUD_PROJECT ?? "kiddoplace-53c0c"
const host = process.env.FIRESTORE_EMULATOR_HOST ?? "127.0.0.1:8080"

const url = `http://${host}/v1/projects/${projectId}/databases/(default)/documents/friendCodes/KIDDO`
const response = await fetch(url, {
  method: "PATCH",
  headers: {
    "content-type": "application/json",
    // The Firestore emulator accepts this special token for admin seeding.
    Authorization: "Bearer owner",
  },
  body: JSON.stringify({
    fields: {
      ownerId: { stringValue: "demo-invite" },
      ownerDisplayName: { stringValue: "Kiddo Place" },
      createdAt: { timestampValue: new Date().toISOString() },
    },
  }),
})

if (!response.ok) {
  throw new Error(
    `Could not seed the emulator invite: ${response.status} ${await response.text()}`,
  )
}

console.log("Seeded invite code KIDDO")
