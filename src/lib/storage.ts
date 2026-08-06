import { createAsyncStorage } from "@react-native-async-storage/async-storage"

const storage = createAsyncStorage("appDB")

export function getStorageItem(key: string) {
  return storage.getItem(key)
}

export function setStorageItem(key: string, value: string) {
  return storage.setItem(key, value)
}
