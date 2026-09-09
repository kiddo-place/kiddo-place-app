import { camelCase, snakeCase } from "change-case/keys"
import Jsona from "jsona"

const jsona = new Jsona()

export function apiDoc(doc: any, includes: string[] = []) {
  return snakeCase(
    jsona.serialize({
      stuff: doc,
      includeNames: includes,
    }),
    Number.POSITIVE_INFINITY,
  ) as any
}

export function apiBody(json: any) {
  return jsona.deserialize(
    camelCase(json, Number.POSITIVE_INFINITY) as any,
  ) as any
}
