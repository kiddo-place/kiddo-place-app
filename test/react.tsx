import { QueryClientProvider } from "@tanstack/react-query"
import { render } from "@testing-library/react-native"

import { queryClient } from "@/query"

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

const customRender = (
  ui: Parameters<typeof render>[0],
  options?: Parameters<typeof render>[1],
) => render(ui, { wrapper: Providers, ...options })

export * from "@testing-library/react-native"
export { customRender as render }
