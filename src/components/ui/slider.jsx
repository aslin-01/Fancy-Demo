import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";
import { theme } from "@/theme";

const Slider = React.forwardRef(({ className, formatValue, ...props }, ref) => {
  const thumbValues = Array.isArray(props.value)
    ? props.value
    : Array.isArray(props.defaultValue)
      ? props.defaultValue
      : [props.min ?? 0];

  return (
    <SliderPrimitive.Root
      ref={ref}
      className={cn(theme.slider.root, className)}
      {...props}
    >
      <SliderPrimitive.Track className={theme.slider.track}>
        <SliderPrimitive.Range className={theme.slider.range} />
      </SliderPrimitive.Track>
      {thumbValues.map((val, idx) => (
        <SliderPrimitive.Thumb
          key={idx}
          aria-label={idx === 0 ? "Minimum price" : "Maximum price"}
          className={theme.slider.thumb}
        >
          {typeof formatValue === "function" && (
            <span aria-hidden="true" className={theme.slider.thumbTooltip}>
              {formatValue(val, idx)}
            </span>
          )}
        </SliderPrimitive.Thumb>
      ))}
    </SliderPrimitive.Root>
  );
});
Slider.displayName = SliderPrimitive.Root.displayName;
export { Slider };
