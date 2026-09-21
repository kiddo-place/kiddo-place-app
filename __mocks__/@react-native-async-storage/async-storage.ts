export const createAsyncStorage = () => {
  let storage: Record<string, any> = {}

  return {
    async getItem(key: string) {
      return storage[key]
    },
    async setItem(key: string, value: any) {
      storage[key] = value
    },
  }
}
