import { Factory } from "fishery"

import { ApiPlace } from "@/lib/models"

import { JsonaSerializable } from "../mocks/http/json-api"

type PlaceParams = JsonaSerializable<ApiPlace>

class PlaceFactory extends Factory<PlaceParams> {}

export const placeFactory = PlaceFactory.define(({ params, sequence }) => {
  return {
    type: "place",
    id: params.id ?? `place-${sequence}`,
    name: params.name ?? "Testplatz",
    latitude: 50.9251,
    longitude: 6.9631,
    attribution: null,
    address: params.address ?? {
      city: "Köln",
      country: "Deutschland",
      postalCode: null,
      region: null,
      street: null,
      streetNumber: null,
    },
    relationshipNames: [],
  }
})
