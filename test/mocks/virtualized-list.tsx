import * as React from "react"
import { View } from "react-native"
import type { ListRenderItemInfo, VirtualizedListProps } from "react-native"

type SectionLike = {
  data: readonly unknown[]
  title?: unknown
  accessibilityLabel?: unknown
  key?: string
}

function isSectionLike(value: unknown): value is SectionLike {
  if (typeof value !== "object" || value === null) return false

  const section = value as { data?: unknown }
  return Array.isArray(section.data)
}

function renderComponent(
  component:
    | React.ComponentType<Record<string, never>>
    | React.ReactElement
    | null
    | undefined,
) {
  if (component == null || React.isValidElement(component)) return component
  return React.createElement(component)
}

function TestVirtualizedList<ItemT>({
  data,
  getItem,
  getItemCount,
  renderItem,
  ListHeaderComponent,
  ListFooterComponent,
  ListEmptyComponent,
  refreshControl,
  style,
  contentContainerStyle,
  testID,
}: VirtualizedListProps<ItemT>) {
  const itemCount = getItemCount?.(data) ?? 0
  const renderCell = (index: number) => {
    const item = getItem?.(data, index)
    if (item == null || getItem == null || renderItem == null) return null

    const info: ListRenderItemInfo<ItemT> = {
      item,
      index,
      separators: {
        highlight: () => undefined,
        unhighlight: () => undefined,
        updateProps: () => undefined,
      },
    }

    return renderItem(info)
  }

  const sections =
    Array.isArray(data) &&
    data.every(isSectionLike) &&
    data.reduce((count, section) => count + section.data.length + 2, 0) ===
      itemCount
      ? data
      : null

  return (
    <View style={style} testID={testID}>
      {refreshControl}
      <View style={contentContainerStyle}>
        {renderComponent(ListHeaderComponent)}
        {itemCount === 0 && renderComponent(ListEmptyComponent)}
        {sections
          ? (() => {
              let flatIndex = 0

              return sections.map((section, sectionIndex) => {
                const firstIndex = flatIndex
                flatIndex += section.data.length + 2
                const label = String(
                  section.accessibilityLabel ??
                    section.title ??
                    section.key ??
                    `Section ${sectionIndex + 1}`,
                )

                return (
                  <View
                    key={section.key ?? `section-${sectionIndex}`}
                    accessible
                    accessibilityRole="list"
                    accessibilityLabel={label}
                  >
                    {Array.from(
                      { length: section.data.length + 2 },
                      (_, sectionOffset) => {
                        const index = firstIndex + sectionOffset
                        const cell = renderCell(index)

                        if (
                          sectionOffset > 0 &&
                          sectionOffset <= section.data.length
                        ) {
                          return <View key={`item-${index}`}>{cell}</View>
                        }

                        return (
                          <React.Fragment key={`cell-${index}`}>
                            {cell}
                          </React.Fragment>
                        )
                      },
                    )}
                  </View>
                )
              })
            })()
          : Array.from({ length: itemCount }, (_, index) => (
              <React.Fragment key={index}>{renderCell(index)}</React.Fragment>
            ))}
        {renderComponent(ListFooterComponent)}
      </View>
    </View>
  )
}

export default TestVirtualizedList
