import { camelCase } from "change-case"
import {
  camelCase as camelCaseKeys,
  snakeCase as snakeCaseKeys,
} from "change-case/keys"
import Jsona from "jsona"

const jsona = new Jsona()

export type JsonaSerializable<T> = T & { relationshipNames: string[] }

export function apiDoc(doc: any, includes: string[] = []) {
  // prepare document for jsona serialization, transform dates into iso strings
  const prepared = JSON.parse(
    JSON.stringify(doc, (_key, value) => {
      if (value instanceof Date) return value.toISOString()
      return value
    }),
  )

  return snakeCaseKeys(
    jsona.serialize({
      stuff: prepared,
      includeNames: includes.map((i) => camelCase(i)),
    }),
    Number.POSITIVE_INFINITY,
  ) as any
}

export function apiBody(json: any) {
  return jsona.deserialize(
    camelCaseKeys(json, Number.POSITIVE_INFINITY) as any,
  ) as any
}
