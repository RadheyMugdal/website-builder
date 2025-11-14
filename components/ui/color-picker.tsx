import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Range, Root, Thumb, Track } from "@radix-ui/react-slider";
import Color from "color";
import { PipetteIcon } from "lucide-react";
import {
  type ChangeEventHandler,
  type ComponentProps,
  type HTMLAttributes,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createContext, useContext } from "react";
type ColorInput = Parameters<typeof Color>[0];

type NormalizedColor = {
  hex?: string;
  rgb?: { r: number; g: number; b: number; alpha: number };
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const clampUnit = (value: number | undefined) => {
  if (
    typeof value !== "number" ||
    Number.isNaN(value) ||
    !Number.isFinite(value)
  ) {
    return 0;
  }
  return clamp(value, 0, 1);
};

const parseNumberLike = (value: string) => {
  const trimmed = value.trim().toLowerCase();
  if (trimmed.endsWith("%")) {
    return clampUnit(Number.parseFloat(trimmed.slice(0, -1)) / 100);
  }
  return Number.parseFloat(trimmed);
};

const parseAngle = (value: string) => {
  const trimmed = value.trim().toLowerCase();
  if (trimmed.endsWith("deg")) {
    return Number.parseFloat(trimmed.slice(0, -3));
  }
  if (trimmed.endsWith("rad")) {
    return (Number.parseFloat(trimmed.slice(0, -3)) * 180) / Math.PI;
  }
  if (trimmed.endsWith("turn")) {
    return Number.parseFloat(trimmed.slice(0, -4)) * 360;
  }
  return Number.parseFloat(trimmed);
};

const parseAlpha = (value: string | undefined) => {
  if (!value) {
    return undefined;
  }

  const trimmed = value.trim();
  if (trimmed.endsWith("%")) {
    return clampUnit(Number.parseFloat(trimmed.slice(0, -1)) / 100);
  }

  return clampUnit(Number.parseFloat(trimmed));
};

const parseOklch = (input: string) => {
  if (!/^oklch\(/i.test(input.trim())) {
    return null;
  }

  const body = input
    .trim()
    .slice(input.indexOf("(") + 1, input.lastIndexOf(")"));
  if (!body) {
    return null;
  }

  const [coordsPart, alphaPart] = body.split("/");
  const coords = coordsPart.trim().split(/\s+/).filter(Boolean);

  if (coords.length < 3) {
    return null;
  }

  const l = parseNumberLike(coords[0]);
  const c = Number.parseFloat(coords[1].trim());
  const h = parseAngle(coords[2]);
  const alpha = parseAlpha(alphaPart);

  if (
    Number.isNaN(l) ||
    Number.isNaN(c) ||
    Number.isNaN(h) ||
    (alpha !== undefined && Number.isNaN(alpha))
  ) {
    return null;
  }

  return {
    mode: "oklch" as const,
    l: clampUnit(l),
    c: Math.max(0, c),
    h: ((h % 360) + 360) % 360,
    alpha,
  };
};

const srgbToHex = (r: number, g: number, b: number) =>
  `#${[r, g, b]
    .map((value) =>
      clamp(Math.round(value), 0, 255).toString(16).padStart(2, "0")
    )
    .join("")}`;

const linearToSrgb = (value: number) =>
  value <= 0.0031308 ? 12.92 * value : 1.055 * Math.pow(value, 1 / 2.4) - 0.055;

const oklchToSrgb = ({
  l,
  c,
  h,
  alpha,
}: {
  l: number;
  c: number;
  h: number;
  alpha?: number;
}) => {
  const hRad = ((h % 360) * Math.PI) / 180;
  const aComponent = c * Math.cos(hRad);
  const bComponent = c * Math.sin(hRad);

  const l_ = l + 0.3963377774 * aComponent + 0.2158037573 * bComponent;
  const m_ = l - 0.1055613458 * aComponent - 0.0638541728 * bComponent;
  const s_ = l - 0.0894841775 * aComponent - 1.291485548 * bComponent;

  const l3 = l_ ** 3;
  const m3 = m_ ** 3;
  const s3 = s_ ** 3;

  const rLinear = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  const gLinear = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  const bLinear = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

  const r = clampUnit(linearToSrgb(rLinear));
  const g = clampUnit(linearToSrgb(gLinear));
  const b = clampUnit(linearToSrgb(bLinear));

  return {
    r,
    g,
    b,
    alpha: alpha ?? 1,
  };
};

const normalizeColorInput = (input: string): NormalizedColor | null => {
  try {
    const parsed = parseOklch(input);
    if (!parsed) {
      return null;
    }

    const srgb = oklchToSrgb({
      l: clampUnit(parsed.l ?? 0),
      c: Math.max(0, parsed.c ?? 0),
      h: Number.isFinite(parsed.h ?? NaN) ? (parsed.h as number) : 0,
      alpha: parsed.alpha ?? 1,
    });

    const rgb = {
      r: Math.round(srgb.r * 255),
      g: Math.round(srgb.g * 255),
      b: Math.round(srgb.b * 255),
      alpha: srgb.alpha,
    };

    const hex = srgbToHex(rgb.r, rgb.g, rgb.b);

    return {
      hex,
      rgb,
    };
  } catch (error) {
    console.error("Failed to normalize color input:", error);
    return null;
  }
};

const createColorInstance = (
  input: ColorInput | undefined,
  fallback: ColorInput
) => {
  const attempt = (value: ColorInput) => {
    try {
      return Color(value);
    } catch {
      return null;
    }
  };

  let candidate = input ?? fallback;
  let colorInstance = attempt(candidate);

  let normalized: NormalizedColor | null = null;

  if (!colorInstance && typeof candidate === "string") {
    normalized = normalizeColorInput(candidate);
    if (normalized?.hex) {
      candidate = normalized.hex;
      colorInstance = attempt(candidate);
    }
    if (!colorInstance && normalized?.rgb) {
      try {
        const { r, g, b, alpha } = normalized.rgb;
        colorInstance = Color.rgb(r, g, b).alpha(alpha ?? 1);
      } catch {
        colorInstance = null;
      }
    }
    if (colorInstance) {
      candidate = normalized?.hex ?? candidate;
    }
  }

  if (!colorInstance) {
    if (candidate !== fallback) {
      console.warn(
        "[ColorPicker] Falling back to default color. Unsupported input:",
        input
      );
    }
    candidate = fallback;
    colorInstance = attempt(candidate);
  }

  if (!colorInstance) {
    candidate = "#000000";
    colorInstance = attempt(candidate);
  }

  return { color: colorInstance!, normalizedValue: candidate };
};

interface ColorPickerContextValue {
  hue: number;
  saturation: number;
  lightness: number;
  alpha: number;
  mode: string;
  setHue: (hue: number) => void;
  setSaturation: (saturation: number) => void;
  setLightness: (lightness: number) => void;
  setAlpha: (alpha: number) => void;
  setMode: (mode: string) => void;
}

const ColorPickerContext = createContext<ColorPickerContextValue | undefined>(
  undefined
);

export const useColorPicker = () => {
  const context = useContext(ColorPickerContext);

  if (!context) {
    throw new Error("useColorPicker must be used within a ColorPickerProvider");
  }

  return context;
};

export type ColorPickerProps = HTMLAttributes<HTMLDivElement> & {
  value?: Parameters<typeof Color>[0];
  defaultValue?: Parameters<typeof Color>[0];
  onChange?: (value: Parameters<typeof Color.rgb>[0]) => void;
};

export const ColorPicker = ({
  value,
  defaultValue = "#000000",
  onChange,
  className,
  ...props
}: ColorPickerProps) => {
  const { color: selectedColor } = createColorInstance(value, defaultValue);
  const { color: defaultColor } = createColorInstance(defaultValue, "#000000");

  const [hue, setHue] = useState(() => {
    const selectedHue = selectedColor.hue();
    const defaultHue = defaultColor.hue();
    return !Number.isNaN(selectedHue)
      ? selectedHue
      : !Number.isNaN(defaultHue)
      ? defaultHue
      : 0;
  });
  const [saturation, setSaturation] = useState(() => {
    const selectedSat = selectedColor.saturationl();
    const defaultSat = defaultColor.saturationl();
    return !Number.isNaN(selectedSat)
      ? selectedSat
      : !Number.isNaN(defaultSat)
      ? defaultSat
      : 0;
  });
  const [lightness, setLightness] = useState(() => {
    const selectedLight = selectedColor.lightness();
    const defaultLight = defaultColor.lightness();
    return !Number.isNaN(selectedLight)
      ? selectedLight
      : !Number.isNaN(defaultLight)
      ? defaultLight
      : 0;
  });
  const [alpha, setAlpha] = useState(() => {
    const selectedAlpha = selectedColor.alpha() * 100;
    const defaultAlpha = defaultColor.alpha() * 100;
    return !Number.isNaN(selectedAlpha)
      ? selectedAlpha
      : !Number.isNaN(defaultAlpha)
      ? defaultAlpha
      : 100;
  });
  const [mode, setMode] = useState("hex");

  // Use a ref to track if we're updating from external value to prevent loops
  const isUpdatingFromValue = useRef(false);

  // Update color when controlled value changes
  useEffect(() => {
    if (value && !isUpdatingFromValue.current) {
      try {
        const { color } = createColorInstance(value, defaultValue);
        const [h, s, l] = color.hsl().array();
        const a = color.alpha();

        setHue(!Number.isNaN(h) ? h : 0);
        setSaturation(!Number.isNaN(s) ? s : 0);
        setLightness(!Number.isNaN(l) ? l : 0);
        setAlpha(!Number.isNaN(a) ? a * 100 : 100);
      } catch (error) {
        console.error("Invalid color value:", error);
      }
    }
  }, [value]);

  // Notify parent of changes with debouncing to prevent excessive updates
  const notifyChange = useCallback(
    (h: number, s: number, l: number, a: number) => {
      if (onChange) {
        isUpdatingFromValue.current = true;
        try {
          const color = Color.hsl(h, s, l).alpha(a / 100);
          const rgba = color.rgb().array();
          onChange([rgba[0], rgba[1], rgba[2], a / 100]);
        } catch (error) {
          console.error("Error creating color:", error);
        } finally {
          // Reset the flag after a short delay
          setTimeout(() => {
            isUpdatingFromValue.current = false;
          }, 10);
        }
      }
    },
    [onChange]
  );

  // Only notify on changes to internal state, not when updating from value prop
  useEffect(() => {
    if (!isUpdatingFromValue.current) {
      notifyChange(hue, saturation, lightness, alpha);
    }
  }, [hue, saturation, lightness, alpha, notifyChange]);

  return (
    <ColorPickerContext.Provider
      value={{
        hue,
        saturation,
        lightness,
        alpha,
        mode,
        setHue,
        setSaturation,
        setLightness,
        setAlpha,
        setMode,
      }}
    >
      <div className={cn("grid w-full gap-4", className)} {...props} />
    </ColorPickerContext.Provider>
  );
};

export type ColorPickerSelectionProps = HTMLAttributes<HTMLDivElement>;

export const ColorPickerSelection = ({
  className,
  ...props
}: ColorPickerSelectionProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const { hue, saturation, lightness, setSaturation, setLightness } =
    useColorPicker();

  // Calculate position from current saturation/lightness
  useEffect(() => {
    setPosition({
      x: saturation / 100,
      y: 1 - lightness / 100,
    });
  }, [saturation, lightness]);

  const handlePointerMove = useCallback(
    (event: PointerEvent) => {
      if (!isDragging || !containerRef.current) {
        return;
      }

      const rect = containerRef.current.getBoundingClientRect();
      const x = Math.max(
        0,
        Math.min(1, (event.clientX - rect.left) / rect.width)
      );
      const y = Math.max(
        0,
        Math.min(1, (event.clientY - rect.top) / rect.height)
      );

      setPosition({ x, y });
      setSaturation(x * 100);
      setLightness((1 - y) * 100);
    },
    [isDragging, setSaturation, setLightness]
  );

  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
    }
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [isDragging, handlePointerMove, handlePointerUp]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative aspect-[4/3] w-full cursor-crosshair rounded",
        className
      )}
      style={{
        background: `linear-gradient(0deg,rgb(0,0,0),transparent),linear-gradient(90deg,rgb(255,255,255),hsl(${hue},100%,50%))`,
      }}
      onPointerDown={(e) => {
        e.preventDefault();
        setIsDragging(true);
        handlePointerMove(e.nativeEvent);
      }}
      {...props}
    >
      <div
        className="-translate-x-1/2 -translate-y-1/2 pointer-events-none absolute h-4 w-4 rounded-full border-2 border-white"
        style={{
          left: `${position.x * 100}%`,
          top: `${position.y * 100}%`,
          boxShadow: "0 0 0 1px rgba(0,0,0,0.5)",
        }}
      />
    </div>
  );
};

export type ColorPickerHueProps = HTMLAttributes<HTMLDivElement>;

export const ColorPickerHue = ({
  className,
  ...props
}: ColorPickerHueProps) => {
  const { hue, setHue } = useColorPicker();

  return (
    <Root
      value={[hue]}
      max={360}
      step={1}
      className={cn("relative flex h-4 w-full touch-none", className)}
      onValueChange={([newHue]) => setHue(newHue)}
    >
      <Track className="relative my-0.5 h-3 w-full grow rounded-full bg-[linear-gradient(90deg,#FF0000,#FFFF00,#00FF00,#00FFFF,#0000FF,#FF00FF,#FF0000)]">
        <Range className="absolute h-full" />
      </Track>
      <Thumb className="block h-4 w-4 rounded-full border border-primary/50 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50" />
    </Root>
  );
};

export type ColorPickerAlphaProps = HTMLAttributes<HTMLDivElement>;

export const ColorPickerAlpha = ({
  className,
  ...props
}: ColorPickerAlphaProps) => {
  const { alpha, setAlpha } = useColorPicker();

  return (
    <Root
      value={[alpha]}
      max={100}
      step={1}
      className={cn("relative flex h-4 w-full touch-none", className)}
      onValueChange={([newAlpha]) => setAlpha(newAlpha)}
    >
      <Track
        className="relative my-0.5 h-3 w-full grow rounded-full"
        style={{
          background:
            'url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMUlEQVQ4T2NkYGAQYcAP3uCTZhw1gGGYhAGBZIA/nYDCgBDAm9BGDWAAJyRCgLaBCAAgXwixzAS0pgAAAABJRU5ErkJggg==") left center',
        }}
      >
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-transparent to-primary/50" />
        <Range className="absolute h-full rounded-full bg-transparent" />
      </Track>
      <Thumb className="block h-4 w-4 rounded-full border border-primary/50 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50" />
    </Root>
  );
};

export type ColorPickerEyeDropperProps = ComponentProps<typeof Button>;

export const ColorPickerEyeDropper = ({
  className,
  ...props
}: ColorPickerEyeDropperProps) => {
  const { setHue, setSaturation, setLightness, setAlpha } = useColorPicker();

  const handleEyeDropper = async () => {
    try {
      // @ts-ignore - EyeDropper API is experimental
      if (!(window as any).EyeDropper) {
        console.warn("EyeDropper API not supported");
        return;
      }

      const eyeDropper = new (window as any).EyeDropper();
      const result = await eyeDropper.open();
      const color = Color(result.sRGBHex);
      const [h, s, l] = color.hsl().array();

      setHue(h || 0);
      setSaturation(s || 0);
      setLightness(l || 0);
      setAlpha(color.alpha() * 100);
    } catch (error) {
      console.error("EyeDropper failed:", error);
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleEyeDropper}
      className={cn("shrink-0 text-muted-foreground", className)}
      {...props}
    >
      <PipetteIcon size={16} />
    </Button>
  );
};

export type ColorPickerOutputProps = ComponentProps<typeof SelectTrigger>;

const formats = ["hex", "rgb", "css", "hsl"];

export const ColorPickerOutput = ({
  className,
  ...props
}: ColorPickerOutputProps) => {
  const { mode, setMode } = useColorPicker();

  return (
    <Select value={mode} onValueChange={setMode}>
      <SelectTrigger className="h-8 w-[4.5rem] shrink-0 text-xs" {...props}>
        <SelectValue placeholder="Mode" />
      </SelectTrigger>
      <SelectContent>
        {formats.map((format) => (
          <SelectItem key={format} value={format} className="text-xs">
            {format.toUpperCase()}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export type ColorPickerFormatProps = HTMLAttributes<HTMLDivElement>;

export const ColorPickerFormat = ({
  className,
  ...props
}: ColorPickerFormatProps) => {
  const {
    hue,
    saturation,
    lightness,
    alpha,
    mode,
    setHue,
    setSaturation,
    setLightness,
    setAlpha,
  } = useColorPicker();

  const color = Color.hsl(hue, saturation, lightness).alpha(alpha / 100);

  // Helper function to safely update color from any format
  const updateColorSafely = (callback: () => void) => {
    try {
      callback();
    } catch (error) {
      console.error("Invalid color input:", error);
    }
  };

  if (mode === "hex") {
    const hex = color.hex();

    const handleHexChange: ChangeEventHandler<HTMLInputElement> = (event) => {
      updateColorSafely(() => {
        const newColor = Color(`#${event.target.value}`);
        const [h, s, l] = newColor.hsl().array();
        setHue(!Number.isNaN(h) ? h : 0);
        setSaturation(!Number.isNaN(s) ? s : 0);
        setLightness(!Number.isNaN(l) ? l : 0);
        setAlpha(newColor.alpha() * 100);
      });
    };

    const handleAlphaChange: ChangeEventHandler<HTMLInputElement> = (event) => {
      const newAlpha = Math.max(
        0,
        Math.min(100, Number.parseInt(event.target.value) || 0)
      );
      setAlpha(newAlpha);
    };

    return (
      <div
        className={cn(
          "-space-x-px relative flex items-center shadow-sm",
          className
        )}
        {...props}
      >
        <span className="-translate-y-1/2 absolute top-1/2 left-2 text-xs z-10">
          #
        </span>
        <Input
          type="text"
          value={hex.replace("#", "")}
          onChange={handleHexChange}
          className="h-8 rounded-r-none bg-secondary pl-6 pr-2 text-xs shadow-none"
          maxLength={6}
        />
        <div className="relative">
          <Input
            type="number"
            value={Math.round(alpha)}
            onChange={handleAlphaChange}
            min={0}
            max={100}
            className="h-8 w-[3.25rem] rounded-l-none bg-secondary px-2 pr-6 text-xs shadow-none"
          />
          <span className="-translate-y-1/2 absolute top-1/2 right-2 text-muted-foreground text-xs">
            %
          </span>
        </div>
      </div>
    );
  }

  if (mode === "rgb") {
    const rgb = color
      .rgb()
      .array()
      .map((value) => Math.round(value));

    const handleRgbChange = (index: number, value: string) => {
      updateColorSafely(() => {
        const newRgb = [...rgb];
        newRgb[index] = Math.max(0, Math.min(255, Number.parseInt(value) || 0));
        const newColor = Color.rgb(newRgb[0], newRgb[1], newRgb[2]).alpha(
          alpha / 100
        );
        const [h, s, l] = newColor.hsl().array();
        setHue(h || 0);
        setSaturation(s || 0);
        setLightness(l || 0);
      });
    };

    const handleAlphaChange: ChangeEventHandler<HTMLInputElement> = (event) => {
      const newAlpha = Math.max(
        0,
        Math.min(100, Number.parseInt(event.target.value) || 0)
      );
      setAlpha(newAlpha);
    };

    return (
      <div
        className={cn("-space-x-px flex items-center shadow-sm", className)}
        {...props}
      >
        {rgb.map((value, index) => (
          <Input
            key={index}
            type="number"
            value={value}
            onChange={(e) => handleRgbChange(index, e.target.value)}
            min={0}
            max={255}
            className={cn(
              "h-8 rounded-r-none bg-secondary px-2 text-xs shadow-none w-12",
              index && "rounded-l-none"
            )}
          />
        ))}
        <div className="relative">
          <Input
            type="number"
            value={Math.round(alpha)}
            onChange={handleAlphaChange}
            min={0}
            max={100}
            className="h-8 w-[3.25rem] rounded-l-none bg-secondary px-2 pr-6 text-xs shadow-none"
          />
          <span className="-translate-y-1/2 absolute top-1/2 right-2 text-muted-foreground text-xs">
            %
          </span>
        </div>
      </div>
    );
  }

  if (mode === "css") {
    const rgb = color
      .rgb()
      .array()
      .map((value) => Math.round(value));

    const handleCssChange: ChangeEventHandler<HTMLInputElement> = (event) => {
      updateColorSafely(() => {
        // Parse rgba(r, g, b, a) format
        const match = event.target.value.match(
          /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/
        );
        if (match) {
          const [, r, g, b, a] = match;
          const newColor = Color.rgb(
            Number.parseInt(r) || 0,
            Number.parseInt(g) || 0,
            Number.parseInt(b) || 0
          ).alpha(a ? Number.parseFloat(a) : 1);

          const [h, s, l] = newColor.hsl().array();
          setHue(!isNaN(h) ? h : 0);
          setSaturation(!isNaN(s) ? s : 0);
          setLightness(!isNaN(l) ? l : 0);
          setAlpha((newColor.alpha() || 1) * 100);
        }
      });
    };

    return (
      <div className={cn("w-full shadow-sm", className)} {...props}>
        <Input
          type="text"
          className="h-8 w-full bg-secondary px-2 text-xs shadow-none"
          value={`rgba(${rgb.join(", ")}, ${(alpha / 100).toFixed(2)})`}
          onChange={handleCssChange}
          placeholder="rgba(255, 255, 255, 1.00)"
        />
      </div>
    );
  }

  if (mode === "hsl") {
    const hsl = [
      Math.round(hue),
      Math.round(saturation),
      Math.round(lightness),
    ];

    const handleHslChange = (index: number, value: string) => {
      updateColorSafely(() => {
        const newHsl = [...hsl];
        if (index === 0) {
          // Hue: 0-360
          newHsl[index] = Math.max(
            0,
            Math.min(360, Number.parseInt(value) || 0)
          );
          setHue(newHsl[index]);
        } else {
          // Saturation and Lightness: 0-100
          newHsl[index] = Math.max(
            0,
            Math.min(100, Number.parseInt(value) || 0)
          );
          if (index === 1) {
            setSaturation(newHsl[index]);
          } else {
            setLightness(newHsl[index]);
          }
        }
      });
    };

    const handleAlphaChange: ChangeEventHandler<HTMLInputElement> = (event) => {
      const newAlpha = Math.max(
        0,
        Math.min(100, Number.parseInt(event.target.value) || 0)
      );
      setAlpha(newAlpha);
    };

    return (
      <div
        className={cn("-space-x-px flex items-center shadow-sm", className)}
        {...props}
      >
        {hsl.map((value, index) => (
          <Input
            key={index}
            type="number"
            value={value}
            onChange={(e) => handleHslChange(index, e.target.value)}
            min={0}
            max={index === 0 ? 360 : 100}
            className={cn(
              "h-8 rounded-r-none bg-secondary px-2 text-xs shadow-none w-12",
              index && "rounded-l-none"
            )}
          />
        ))}
        <div className="relative">
          <Input
            type="number"
            value={Math.round(alpha)}
            onChange={handleAlphaChange}
            min={0}
            max={100}
            className="h-8 w-[3.25rem] rounded-l-none bg-secondary px-2 pr-6 text-xs shadow-none"
          />
          <span className="-translate-y-1/2 absolute top-1/2 right-2 text-muted-foreground text-xs">
            %
          </span>
        </div>
      </div>
    );
  }

  return null;
};
