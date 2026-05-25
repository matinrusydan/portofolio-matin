"use client"

import * as React from "react"
import * as RechartsPrimitive from "recharts"

import { cn } from "@/lib/utils"

export type ChartConfig = Record<
  string,
  {
    label: React.ReactNode
    color?: string
    icon?: React.ComponentType
  }
>

type ChartContextProps = {
  config: ChartConfig
}

const ChartContext = React.createContext<ChartContextProps | null>(null)

function useChart() {
  const context = React.useContext(ChartContext)
  if (!context) {
    throw new Error("useChart must be used within a ChartContainer")
  }
  return context
}

const ChartContainer = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div"> & {
    config: ChartConfig
    children: React.ComponentProps<
      typeof RechartsPrimitive.ResponsiveContainer
    >["children"]
  }
>(({ id, className, config, children, style, ...props }, ref) => {
  const uniqueId = React.useId()
  const chartId = `chart-${id || uniqueId.replace(/:/g, "")}`

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        ref={ref}
        data-chart={chartId}
        style={
          {
            ...Object.entries(config).reduce((acc, [key, value]) => {
              if (value.color) {
                acc[`--color-${key}`] = value.color
              }
              return acc
            }, {} as Record<string, string>),
            ...style,
          } as React.CSSProperties
        }
        className={cn(
          "flex aspect-video justify-center text-xs [&_.recharts-cartesian-grid-horizontal_line]:stroke-border [&_.recharts-cartesian-grid-vertical_line]:stroke-border [&_.recharts-grid-line]:stroke-border [&_.recharts-sector]:stroke-background [&_.recharts-active-dot]:stroke-background [&_.recharts-active-dot]:stroke-2 [&_.recharts-dot]:stroke-background [&_.recharts-dot]:stroke-2 [&_.recharts-line-dot]:stroke-background [&_.recharts-legend-item]:inline-flex [&_.recharts-legend-item]:items-center [&_.recharts-legend-item]:gap-1 [&_.recharts-legend-item_svg]:h-2.5 [&_.recharts-legend-item_svg]:w-2.5 [&_.recharts-legend-item_svg]:rounded-[2px] [&_.recharts-legend-item_svg]:text-muted-foreground [&_.recharts-legend-item]:text-muted-foreground hover:[&_.recharts-legend-item]:text-foreground [&_.recharts-legend-item_svg]:mr-1.5 [&_.recharts-legend-item_svg]:shrink-0 [&_.recharts-curve]:stroke-primary [&_.recharts-bar-rectangle]:fill-primary",
          className
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        <RechartsPrimitive.ResponsiveContainer width="100%" height="100%">
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  )
})
ChartContainer.displayName = "ChartContainer"

const ChartStyle = ({ id, config }: { id: string; config: ChartConfig }) => {
  const colorStyles = Object.entries(config)
    .map(([key, value]) => {
      if (!value.color) return null
      return `
        [data-chart="${id}"] .color-${key} {
          fill: ${value.color};
          stroke: ${value.color};
        }
      `
    })
    .filter(Boolean)
    .join("\n")

  return <style dangerouslySetInnerHTML={{ __html: colorStyles }} />
}

const ChartTooltip = RechartsPrimitive.Tooltip

const ChartTooltipContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div"> & {
    active?: boolean
    payload?: any[]
    label?: string
    hideLabel?: boolean
    hideIndicator?: boolean
    indicator?: "line" | "dot" | "dashed"
    nameKey?: string
    labelKey?: string
  }
>(
  (
    {
      active,
      payload,
      label,
      className,
      hideLabel = false,
      hideIndicator = false,
      indicator = "dot",
      nameKey,
      labelKey,
      // Destructure out Recharts props that should not be passed to the DOM element
      coordinate,
      viewBox,
      activeLabel,
      labelFormatter,
      formatter,
      content,
      itemStyle,
      labelStyle,
      contentStyle,
      wrapperStyle,
      trigger,
      cursor,
      cursorStyle,
      payloadUnfiltered,
      isAnimationActive,
      animationDuration,
      animationEasing,
      filterNull,
      useTranslate3d,
      reverseDirection,
      shared,
      allowEscapeViewBox,
      offset,
      accessibilityLayer,
      ...props
    }: any,
    ref
  ) => {
    const { config } = useChart()

    const tooltipLabel = React.useMemo(() => {
      if (hideLabel || !payload?.length) {
        return null
      }

      const [item] = payload
      const key = `${labelKey || item.dataKey || item.name || "value"}`
      const itemConfig = getPayloadConfigFromItems(payload, key, nameKey, config)
      const labelText =
        itemConfig?.label || label || (typeof key === "string" ? key : "")

      return <div className="font-medium text-foreground">{labelText}</div>
    }, [label, labelKey, hideLabel, payload, nameKey, config])

    if (!active || !payload?.length) {
      return null
    }

    return (
      <div
        ref={ref}
        className={cn(
          "grid min-w-[8rem] items-start gap-1.5 rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs shadow-md",
          className
        )}
        {...props}
      >
        {tooltipLabel}
        <div className="grid gap-1.5">
          {payload.map((item: any, index: number) => {
            const key = `${nameKey || item.name || item.dataKey || "value"}`
            const itemConfig = getPayloadConfigFromItems(payload, key, nameKey, config)
            const indicatorColor = item.color || item.payload?.fill || "var(--primary)"

            return (
              <div
                key={item.dataKey || index}
                className={cn(
                  "flex w-full items-center gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground",
                  "justify-between"
                )}
              >
                <div className="flex items-center gap-1.5">
                  {!hideIndicator && (
                    <div
                      className={cn(
                        "h-2 w-2 shrink-0 rounded-[2px]",
                        indicator === "dot" && "h-1.5 w-1.5 rounded-full",
                        indicator === "dashed" && "w-0 border-l border-dashed",
                        indicator === "line" && "h-0.5 w-3"
                      )}
                      style={{
                        backgroundColor: indicatorColor,
                      }}
                    />
                  )}
                  <span className="text-muted-foreground">
                    {itemConfig?.label || item.name}
                  </span>
                </div>
                {item.value !== undefined && (
                  <span className="font-mono font-medium text-foreground">
                    {item.value.toLocaleString()}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }
)
ChartTooltipContent.displayName = "ChartTooltip"

const ChartLegend = RechartsPrimitive.Legend

const ChartLegendContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div"> & {
    payload?: any[]
    verticalAlign?: "top" | "bottom"
    nameKey?: string
  }
>(({ payload, className, nameKey, align, verticalAlign, layout, iconSize, iconType, margin, ...props }: any, ref) => {
  const { config } = useChart()

  if (!payload?.length) {
    return null
  }

  return (
    <div
      ref={ref}
      className={cn(
        "flex flex-wrap items-center justify-center gap-4 text-xs",
        className
      )}
      {...props}
    >
      {payload.map((item: any, index: number) => {
        const key = `${nameKey || item.dataKey || item.value || "value"}`
        const itemConfig = getPayloadConfigFromItems(payload, key, nameKey, config)
        const indicatorColor = item.color || "var(--primary)"

        return (
          <div
            key={item.value || index}
            className="flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3 [&>svg]:text-muted-foreground"
          >
            <div
              className="h-2 w-2 shrink-0 rounded-[2px]"
              style={{
                backgroundColor: indicatorColor,
              }}
            />
            <span>{itemConfig?.label || item.value}</span>
          </div>
        )
      })}
    </div>
  )
})
ChartLegendContent.displayName = "ChartLegend"

function getPayloadConfigFromItems(
  payload: any[],
  key: string,
  nameKey: string | undefined,
  config: ChartConfig
) {
  if (typeof key !== "string") {
    return undefined
  }

  // Cek apakah key langsung terdaftar di config
  if (config[key]) {
    return config[key]
  }

  let value = undefined

  if (nameKey && payload.length) {
    const item = payload[0]
    if (item.payload && typeof item.payload === "object") {
      value = item.payload[nameKey]
    }
  }

  if (value && typeof value === "string" && config[value]) {
    return config[value]
  }

  return {
    label: key,
  }
}

export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
}
