import { Factory } from "fishery"

import { ApiRemoteConfig } from "@/lib/models"

import { JsonaSerializable } from "../mocks/http/json-api"

type RemoteConfigParams = JsonaSerializable<ApiRemoteConfig>

class RemoteConfigFactory extends Factory<RemoteConfigParams> {
  mapboxApiToken() {
    return this.params({
      key: "mapbox-api-token",
      value: { token: "mapbox-api-token" },
    })
  }
}

export const remoteConfigFactory = RemoteConfigFactory.define(
  ({ params, sequence }) => {
    return {
      type: "remote_config",
      id: params.id ?? `remote_config-${sequence}`,
      key: params.key || "",
      value: params.value || {},
      relationshipNames: [],
    }
  },
)
