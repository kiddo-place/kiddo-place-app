import * as Location from "expo-location"
import { AppleMaps, GoogleMaps } from "expo-maps"
import { useRouter } from "expo-router"
import { useEffect, useState } from "react"
import {
  Button,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native"

import { Screen, SectionTitle, Title, styles } from "@/components/screen"
import { formatAuthError } from "@/lib/auth"
import { createCheckIn } from "@/lib/data"
import { getNearbyPlaces } from "@/lib/places"
import type { Place } from "@/lib/types"
import { useAuth } from "@/providers/auth-provider"

export default function CheckIn() {
  const router = useRouter()
  const { profile } = useAuth()
  const [locations, setLocations] = useState<Place[]>([])
  const [selectedLocation, setSelectedLocation] = useState<Place | null>(null)
  const [selectedChildren, setSelectedChildren] = useState<string[]>([])
  const [note, setNote] = useState("")
  const [loadingLocations, setLoadingLocations] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let mounted = true
    async function loadLocations() {
      try {
        const permission = await Location.requestForegroundPermissionsAsync()
        let latitude: number | undefined
        let longitude: number | undefined
        if (permission.status === "granted") {
          const position = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          })
          latitude = position.coords.latitude
          longitude = position.coords.longitude
        }
        const result = await getNearbyPlaces(latitude, longitude)
        if (mounted) {
          setLocations(result)
          setSelectedLocation(result[0] ?? null)
        }
      } catch (loadError) {
        if (mounted) setError(formatAuthError(loadError))
      } finally {
        if (mounted) setLoadingLocations(false)
      }
    }
    void loadLocations()
    return () => {
      mounted = false
    }
  }, [])

  function toggleChild(child: string) {
    setSelectedChildren((current) =>
      current.includes(child)
        ? current.filter((selectedChild) => selectedChild !== child)
        : [...current, child],
    )
  }

  async function checkIn() {
    if (!selectedLocation) return
    setError("")
    setBusy(true)
    try {
      await createCheckIn({
        location: selectedLocation,
        children: selectedChildren,
        note,
      })
      router.replace("/(app)/check-in-success" as never)
    } catch (createError) {
      setError(formatAuthError(createError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <Title>Check in</Title>
      <Text>Let your friends know where the kids can play.</Text>
      <SectionTitle>Nearby places</SectionTitle>
      {loadingLocations && <Text>Finding places near you...</Text>}
      {!!locations.length && (
        <NativeMap
          locations={locations}
          selectedId={selectedLocation?.id}
          onSelect={setSelectedLocation}
        />
      )}
      {!!locations.length && (
        <Text style={styles.muted}>Places powered by Google.</Text>
      )}
      {locations.map((location) => (
        <Pressable
          key={location.id}
          onPress={() => setSelectedLocation(location)}
          style={styles.card}
        >
          <Text
            style={{
              fontWeight: selectedLocation?.id === location.id ? "700" : "400",
            }}
          >
            {location.name}
          </Text>
          <Text style={styles.muted}>{location.address}</Text>
        </Pressable>
      ))}
      <SectionTitle>Children with you (optional)</SectionTitle>
      {!profile?.children.length && (
        <Text>You can check in without children.</Text>
      )}
      {profile?.children.map((child) => (
        <Pressable
          key={child}
          onPress={() => toggleChild(child)}
          style={styles.row}
        >
          <Text>{selectedChildren.includes(child) ? "[x]" : "[ ]"}</Text>
          <Text>{child}</Text>
        </Pressable>
      ))}
      <TextInput
        style={[styles.input, { minHeight: 80, textAlignVertical: "top" }]}
        value={note}
        onChangeText={setNote}
        placeholder="Leave a note (optional)"
        multiline
        maxLength={240}
      />
      <Button
        title={busy ? "Checking in..." : "Check in"}
        onPress={checkIn}
        disabled={busy || !selectedLocation}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
    </Screen>
  )
}

function NativeMap({
  locations,
  selectedId,
  onSelect,
}: {
  locations: Place[]
  selectedId?: string
  onSelect: (place: Place) => void
}) {
  const firstLocation = locations[0]
  const cameraPosition = {
    coordinates: {
      latitude: firstLocation.latitude,
      longitude: firstLocation.longitude,
    },
    zoom: 13,
  }

  if (Platform.OS === "android") {
    return (
      <View style={{ height: 180 }}>
        <GoogleMaps.View
          style={{ flex: 1 }}
          cameraPosition={cameraPosition}
          markers={locations.map((location) => ({
            id: location.id,
            coordinates: {
              latitude: location.latitude,
              longitude: location.longitude,
            },
            title: location.name,
            showCallout: location.id === selectedId,
          }))}
          onMarkerClick={(marker) => {
            const place = locations.find(
              (location) => location.id === marker.id,
            )
            if (place) onSelect(place)
          }}
        />
      </View>
    )
  }

  return (
    <View style={{ height: 180 }}>
      <AppleMaps.View
        style={{ flex: 1 }}
        cameraPosition={cameraPosition}
        annotations={locations.map((location) => ({
          id: location.id,
          coordinates: {
            latitude: location.latitude,
            longitude: location.longitude,
          },
          title: location.name,
        }))}
        onAnnotationClick={(annotation) => {
          const place = locations.find(
            (location) => location.id === annotation.id,
          )
          if (place) onSelect(place)
        }}
      />
    </View>
  )
}
