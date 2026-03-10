'use client';

import * as React from 'react';
import * as RechartsPrimitive from 'recharts';

import { cn } from '@/lib/utils';

const ChartContext = React.createContext(null);

const ChartContainer = React.forwardRef(({ id, className, children, ...props }, ref) => {
  const chartId = `chart-${id || React.useId()}`;
  
  return (
    <ChartContext.Provider value={{ chartId }}>
      <div
        data-chart={chartId}
        ref={ref}
        className={cn(
          "flex aspect-video justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line]:stroke-border/50 [&_.recharts-curve-recharts-tooltip-cursor]:stroke-border [&_[data-orientation=vertical]]: [&_[data-orientation=vertical]_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_[data-orientation=vertical]_.recharts-cartesian-grid_line]:stroke-border/50",
          className
        )}
        {...props}
      >
        <RechartsPrimitive.ResponsiveContainer>
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
});
ChartContainer.displayName = 'ChartContainer';

const ChartTooltip = RechartsPrimitive.Tooltip;
const ChartLegend = RechartsPrimitive.Legend;
const ChartTooltipContent = React.forwardRef(({ active, payload, label, className, ...props }, ref) => {
  const { chartId } = React.useContext(ChartContext);
  
  return (
    <div
      ref={ref}
      className={cn(
        "grid min-w-[8rem] items-start gap-1.5 rounded-lg border bg-background px-2.5 py-1.5 text-xs shadow-xl",
        className
      )}
      {...props}
    >
      {active && payload && payload.length ? (
        <>
          <div className="font-medium">
            {label}
          </div>
          {payload.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <div
                className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                style={{
                  backgroundColor: item.color,
                }}
              />
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">
                  {item.name}
                </span>
                <span className="font-mono font-medium tabular-nums text-foreground">
                  {item.value}
                </span>
              </div>
            </div>
          ))}
        </>
      ) : null}
    </div>
  );
});
ChartTooltipContent.displayName = 'ChartTooltipContent';

export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
};