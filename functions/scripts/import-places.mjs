/* TODO: this is AI generated slop specifically for the spielplatz-koeln.json file. */

import { readFileSync } from "node:fs"
import { resolve } from "node:path"

import { getApps, initializeApp } from "firebase-admin/app"
import { FieldValue, getFirestore } from "firebase-admin/firestore"
import { geohashForLocation } from "geofire-common"

const DATASET_PATH = resolve(
  new URL("../../data/spielplatz-koeln.json", import.meta.url).pathname,
)
const DATASET_URL =
  "https://www.offenedaten-koeln.de/dataset/spiel-und-sportplaetze-koeln"
const ATTRIBUTION = "Stadt Köln (Offene Daten Köln)"
const DEFAULT_PROJECT_ID = "kiddoplace-53c0c"
const BATCH_SIZE = 500

const options = parseArgs(process.argv.slice(2))
if (options.help) printHelp()
if (!options.target) fail("Pass --target=emulator or --target=production.")
if (!options.target || !["emulator", "production"].includes(options.target)) {
  fail("Target must be emulator or production.")
}
if (
  options.target === "production" &&
  !options.confirmProduction &&
  !options.dryRun
) {
  fail(
    "Production imports require --confirm-production so they cannot happen accidentally.",
  )
}

const records = loadRecords()
const selectedRecords = options.limit
  ? records.slice(0, options.limit)
  : records

console.log(
  `${options.dryRun ? "Would import" : "Importing"} ${selectedRecords.length} places to ${options.target}.`,
)
console.log(`Attribution: ${ATTRIBUTION}`)
console.log(`Dataset: ${DATASET_URL}`)

if (options.dryRun) {
  for (const record of selectedRecords.slice(0, 3)) {
    console.log(JSON.stringify(record, null, 2))
  }
  process.exit(0)
}

if (options.target === "emulator") {
  process.env.FIRESTORE_EMULATOR_HOST =
    options.host || process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8080"
}

const projectId =
  options.project || process.env.GCLOUD_PROJECT || DEFAULT_PROJECT_ID
if (!getApps().length) initializeApp({ projectId })

const firestoreDatabaseId = process.env.FIRESTORE_DATABASE_ID
const db = firestoreDatabaseId
  ? getFirestore(firestoreDatabaseId)
  : getFirestore()
for (let offset = 0; offset < selectedRecords.length; offset += BATCH_SIZE) {
  const batch = db.batch()
  const batchRecords = selectedRecords.slice(offset, offset + BATCH_SIZE)

  for (const record of batchRecords) {
    batch.set(
      db.collection("places").doc(record.id),
      {
        ...record.data,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    )
  }

  await batch.commit()
  console.log(
    `Imported ${Math.min(offset + BATCH_SIZE, selectedRecords.length)}/${selectedRecords.length}.`,
  )
}

function loadRecords() {
  const dataset = JSON.parse(readFileSync(DATASET_PATH, "utf8"))
  if (!Array.isArray(dataset.features)) {
    fail("Dataset does not contain a features array.")
  }

  const skipped = []
  const records = dataset.features
    .map((feature, index) => {
      const attributes = feature?.attributes ?? {}
      const objectId = stringValue(attributes.objectid) || String(index)
      const sourceName = stringValue(attributes.spielplatzname)
      const latitude = Number(feature?.geometry?.y)
      const longitude = Number(feature?.geometry?.x)

      if (!sourceName) {
        skipped.push(`${objectId}: missing spielplatzname`)
        return null
      }
      if (
        !Number.isFinite(latitude) ||
        latitude < -90 ||
        latitude > 90 ||
        !Number.isFinite(longitude) ||
        longitude < -180 ||
        longitude > 180
      ) {
        skipped.push(`${objectId}: invalid geometry`)
        return null
      }

      const district = stringValue(attributes.stadtteil)
      const address = [sourceName, district, "Köln"].filter(Boolean).join(", ")

      return {
        id: `nrw-koeln-${objectId}`,
        data: {
          name: `Spielplatz ${sourceName}`,
          address,
          attribution: ATTRIBUTION,
          latitude,
          longitude,
          geohash: geohashForLocation([latitude, longitude]),
          status: "published",
          source: "nrw",
          sourceId: objectId,
        },
      }
    })
    .filter(Boolean)

  if (skipped.length) {
    console.warn(`Skipped ${skipped.length} incomplete dataset records.`)
    for (const reason of skipped) console.warn(`  ${reason}`)
  }

  const ids = new Set()
  for (const record of records) {
    if (ids.has(record.id)) fail(`Duplicate source ID: ${record.id}`)
    ids.add(record.id)
  }
  return records
}

function stringValue(value) {
  return value === null || value === undefined ? "" : String(value).trim()
}

function parseArgs(args) {
  const parsed = {
    confirmProduction: false,
    dryRun: false,
    help: false,
    host: undefined,
    limit: undefined,
    project: undefined,
    target: undefined,
  }

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index]
    if (arg === "--") continue
    if (arg === "--confirm-production") parsed.confirmProduction = true
    else if (arg === "--dry-run") parsed.dryRun = true
    else if (arg === "--help" || arg === "-h") parsed.help = true
    else if (arg.startsWith("--target=")) parsed.target = arg.slice(9)
    else if (arg === "--target") parsed.target = args[++index]
    else if (arg.startsWith("--project=")) parsed.project = arg.slice(10)
    else if (arg === "--project") parsed.project = args[++index]
    else if (arg.startsWith("--host=")) parsed.host = arg.slice(7)
    else if (arg === "--host") parsed.host = args[++index]
    else if (arg.startsWith("--limit="))
      parsed.limit = positiveInt(arg.slice(8))
    else if (arg === "--limit") parsed.limit = positiveInt(args[++index])
    else fail(`Unknown option: ${arg}`)
  }

  return parsed
}

function positiveInt(value) {
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed < 1) fail("--limit must be positive.")
  return parsed
}

function printHelp() {
  console.log(`Usage:
  pnpm import:places -- --target=emulator
  pnpm import:places -- --target=production --confirm-production

Options:
  --target=emulator|production  Import destination (required)
  --project=PROJECT_ID           Firebase project ID
  --host=HOST:PORT               Firestore emulator host
  --limit=COUNT                  Import only the first COUNT records
  --dry-run                      Validate and preview without writing
  --confirm-production           Required for production writes
`)
  process.exit(0)
}

function fail(message) {
  console.error(`Import failed: ${message}`)
  process.exit(1)
}
