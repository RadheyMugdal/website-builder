// Tailwind spacing scale mapping (in pixels)
// Common Tailwind spacing values: 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72, 80, 96
const TAILWIND_SPACING_MAP: Record<string, number> = {
  '0': 0,
  '0.5': 2,
  '1': 4,
  '1.5': 6,
  '2': 8,
  '2.5': 10,
  '3': 12,
  '3.5': 14,
  '4': 16,
  '5': 20,
  '6': 24,
  '7': 28,
  '8': 32,
  '9': 36,
  '10': 40,
  '11': 44,
  '12': 48,
  '14': 56,
  '16': 64,
  '20': 80,
  '24': 96,
  '28': 112,
  '32': 128,
  '36': 144,
  '40': 160,
  '44': 176,
  '48': 192,
  '52': 208,
  '56': 224,
  '60': 240,
  '64': 256,
  '72': 288,
  '80': 320,
  '96': 384,
};

// Reverse mapping: pixel to Tailwind class value
const PIXEL_TO_TAILWIND: Record<number, string> = {};
Object.entries(TAILWIND_SPACING_MAP).forEach(([key, value]) => {
  PIXEL_TO_TAILWIND[value] = key;
});

export type SpacingSides = {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
};

/**
 * Parse a Tailwind spacing class (padding or margin) to pixel value
 * Examples: 'p-12' -> 48, 'pt-4' -> 16, 'px-6' -> 24
 */
function parseTailwindSpacingClass(className: string, prefix: 'p' | 'm'): number | null {
  const regex = new RegExp(`^${prefix}(?:t|r|b|l|x|y)?-(.+)$`);
  const match = className.match(regex);
  
  if (!match) return null;
  
  const value = match[1];
  
  // Handle custom values like [12px]
  if (value.startsWith('[') && value.endsWith('px]')) {
    const pixelValue = parseInt(value.slice(1, -3));
    return isNaN(pixelValue) ? null : pixelValue;
  }
  
  // Handle standard Tailwind values
  if (value in TAILWIND_SPACING_MAP) {
    return TAILWIND_SPACING_MAP[value];
  }
  
  // Try parsing as number (for fractional values like 2.5)
  const numValue = parseFloat(value);
  if (!isNaN(numValue)) {
    return Math.round(numValue * 4); // Tailwind uses 4px base unit
  }
  
  return null;
}

/**
 * Extract all padding values from className string
 */
export function extractPaddingFromClassName(className: string | undefined): SpacingSides | null {
  if (!className) return null;
  
  const classes = className.trim().split(/\s+/);
  const padding: SpacingSides = {};
  
  // Check for all-side padding: p-{value}
  const allSideMatch = classes.find(c => /^p-\d/.test(c) || /^p-\[/.test(c));
  if (allSideMatch) {
    const value = parseTailwindSpacingClass(allSideMatch, 'p');
    if (value !== null) {
      return { top: value, right: value, bottom: value, left: value };
    }
  }
  
  // Check for individual sides
  const ptMatch = classes.find(c => /^pt-/.test(c));
  const prMatch = classes.find(c => /^pr-/.test(c));
  const pbMatch = classes.find(c => /^pb-/.test(c));
  const plMatch = classes.find(c => /^pl-/.test(c));
  
  // Check for x/y axis
  const pxMatch = classes.find(c => /^px-/.test(c));
  const pyMatch = classes.find(c => /^py-/.test(c));
  
  if (pxMatch) {
    const value = parseTailwindSpacingClass(pxMatch, 'p');
    if (value !== null) {
      padding.left = value;
      padding.right = value;
    }
  }
  
  if (pyMatch) {
    const value = parseTailwindSpacingClass(pyMatch, 'p');
    if (value !== null) {
      padding.top = value;
      padding.bottom = value;
    }
  }
  
  if (ptMatch) {
    const value = parseTailwindSpacingClass(ptMatch, 'p');
    if (value !== null) padding.top = value;
  }
  
  if (prMatch) {
    const value = parseTailwindSpacingClass(prMatch, 'p');
    if (value !== null) padding.right = value;
  }
  
  if (pbMatch) {
    const value = parseTailwindSpacingClass(pbMatch, 'p');
    if (value !== null) padding.bottom = value;
  }
  
  if (plMatch) {
    const value = parseTailwindSpacingClass(plMatch, 'p');
    if (value !== null) padding.left = value;
  }
  
  // Return null if no padding found, otherwise return padding object
  if (Object.keys(padding).length === 0) return null;
  
  return padding;
}

/**
 * Extract all margin values from className string
 */
export function extractMarginFromClassName(className: string | undefined): SpacingSides | null {
  if (!className) return null;
  
  const classes = className.trim().split(/\s+/);
  const margin: SpacingSides = {};
  
  // Check for all-side margin: m-{value}
  const allSideMatch = classes.find(c => /^m-\d/.test(c) || /^m-\[/.test(c));
  if (allSideMatch) {
    const value = parseTailwindSpacingClass(allSideMatch, 'm');
    if (value !== null) {
      return { top: value, right: value, bottom: value, left: value };
    }
  }
  
  // Check for individual sides
  const mtMatch = classes.find(c => /^mt-/.test(c));
  const mrMatch = classes.find(c => /^mr-/.test(c));
  const mbMatch = classes.find(c => /^mb-/.test(c));
  const mlMatch = classes.find(c => /^ml-/.test(c));
  
  // Check for x/y axis
  const mxMatch = classes.find(c => /^mx-/.test(c));
  const myMatch = classes.find(c => /^my-/.test(c));
  
  if (mxMatch) {
    const value = parseTailwindSpacingClass(mxMatch, 'm');
    if (value !== null) {
      margin.left = value;
      margin.right = value;
    }
  }
  
  if (myMatch) {
    const value = parseTailwindSpacingClass(myMatch, 'm');
    if (value !== null) {
      margin.top = value;
      margin.bottom = value;
    }
  }
  
  if (mtMatch) {
    const value = parseTailwindSpacingClass(mtMatch, 'm');
    if (value !== null) margin.top = value;
  }
  
  if (mrMatch) {
    const value = parseTailwindSpacingClass(mrMatch, 'm');
    if (value !== null) margin.right = value;
  }
  
  if (mbMatch) {
    const value = parseTailwindSpacingClass(mbMatch, 'm');
    if (value !== null) margin.bottom = value;
  }
  
  if (mlMatch) {
    const value = parseTailwindSpacingClass(mlMatch, 'm');
    if (value !== null) margin.left = value;
  }
  
  // Return null if no margin found, otherwise return margin object
  if (Object.keys(margin).length === 0) return null;
  
  return margin;
}

/**
 * Convert pixel value to Tailwind class value (returns class value string or null)
 */
function pixelToTailwindValue(pixels: number): string | null {
  // Exact match
  if (pixels in PIXEL_TO_TAILWIND) {
    return PIXEL_TO_TAILWIND[pixels];
  }
  
  // Check if it's a multiple of 4 (standard Tailwind unit)
  if (pixels % 4 === 0) {
    const value = pixels / 4;
    // Check if it's a standard value
    if (value.toString() in TAILWIND_SPACING_MAP) {
      return value.toString();
    }
  }
  
  return null; // Cannot be represented as standard Tailwind class
}

/**
 * Convert spacing values to Tailwind classes and remove old spacing classes
 */
export function updateSpacingClasses(
  className: string | undefined,
  spacing: SpacingSides | null,
  prefix: 'p' | 'm'
): string {
  if (!className) className = '';
  
  const classes = className.trim().split(/\s+/).filter(c => c);
  
  // Remove all existing spacing classes for this prefix
  const spacingPattern = new RegExp(`^${prefix}(?:t|r|b|l|x|y)?-`);
  const filteredClasses = classes.filter(c => !spacingPattern.test(c));
  
  if (!spacing || (spacing.top === undefined && spacing.right === undefined && 
      spacing.bottom === undefined && spacing.left === undefined)) {
    return filteredClasses.join(' ');
  }
  
  const { top, right, bottom, left } = spacing;
  
  // Check if all sides are equal
  if (top !== undefined && right !== undefined && bottom !== undefined && left !== undefined &&
      top === right && right === bottom && bottom === left) {
    const twValue = pixelToTailwindValue(top);
    if (twValue !== null) {
      filteredClasses.push(`${prefix}-${twValue}`);
    } else {
      filteredClasses.push(`${prefix}-[${top}px]`);
    }
    return filteredClasses.join(' ');
  }
  
  // Individual sides
  if (top !== undefined) {
    const twValue = pixelToTailwindValue(top);
    if (twValue !== null) {
      filteredClasses.push(`${prefix}t-${twValue}`);
    } else {
      filteredClasses.push(`${prefix}t-[${top}px]`);
    }
  }
  
  if (right !== undefined) {
    const twValue = pixelToTailwindValue(right);
    if (twValue !== null) {
      filteredClasses.push(`${prefix}r-${twValue}`);
    } else {
      filteredClasses.push(`${prefix}r-[${right}px]`);
    }
  }
  
  if (bottom !== undefined) {
    const twValue = pixelToTailwindValue(bottom);
    if (twValue !== null) {
      filteredClasses.push(`${prefix}b-${twValue}`);
    } else {
      filteredClasses.push(`${prefix}b-[${bottom}px]`);
    }
  }
  
  if (left !== undefined) {
    const twValue = pixelToTailwindValue(left);
    if (twValue !== null) {
      filteredClasses.push(`${prefix}l-${twValue}`);
    } else {
      filteredClasses.push(`${prefix}l-[${left}px]`);
    }
  }
  
  return filteredClasses.join(' ');
}

/**
 * All Tailwind CSS text size classes (excluding 'inherit' which is not a Tailwind class)
 */
const TAILWIND_TEXT_SIZE_CLASSES = [
  'text-xs',
  'text-sm',
  'text-base',
  'text-lg',
  'text-xl',
  'text-2xl',
  'text-3xl',
  'text-4xl',
  'text-5xl',
  'text-6xl',
  'text-7xl',
  'text-8xl',
  'text-9xl',
] as const;

/**
 * All available text size options (including 'inherit' for UI purposes)
 */
export const TAILWIND_TEXT_SIZES = [
  'inherit',
  ...TAILWIND_TEXT_SIZE_CLASSES,
] as const;

export type TextSize = typeof TAILWIND_TEXT_SIZES[number];

/**
 * Extract text size class from className string
 * Returns the text size class or null if not found
 */
export function extractTextSizeFromClassName(className: string | undefined): TextSize | null {
  if (!className) return null;
  
  const classes = className.trim().split(/\s+/);
  
  // Find any text size class (only check actual Tailwind classes, not 'inherit')
  const textSizeClass = classes.find(c => TAILWIND_TEXT_SIZE_CLASSES.includes(c as typeof TAILWIND_TEXT_SIZE_CLASSES[number]));
  
  if (textSizeClass) {
    return textSizeClass as TextSize;
  }
  
  return null;
}

/**
 * Update text size class in className string
 * Removes existing text size classes and adds the new one
 * If newSize is 'inherit', removes all text size classes
 */
export function updateTextSizeClass(
  className: string | undefined,
  newSize: TextSize
): string {
  if (!className) className = '';
  
  const classes = className.trim().split(/\s+/).filter(c => c);
  
  // Remove all existing text size classes (only check actual Tailwind classes)
  const filteredClasses = classes.filter(c => !TAILWIND_TEXT_SIZE_CLASSES.includes(c as typeof TAILWIND_TEXT_SIZE_CLASSES[number]));
  
  // If newSize is 'inherit', just return without any text size class
  if (newSize === 'inherit') {
    return filteredClasses.join(' ');
  }
  
  // Add the new text size class
  filteredClasses.push(newSize);
  
  return filteredClasses.join(' ');
}

/**
 * All Tailwind CSS font weight classes
 */
const TAILWIND_FONT_WEIGHT_CLASSES = [
  'font-thin',
  'font-extralight',
  'font-light',
  'font-normal',
  'font-medium',
  'font-semibold',
  'font-bold',
  'font-extrabold',
  'font-black',
] as const;

/**
 * All available font weight options (including 'normal' for UI purposes when no class is present)
 */
export const TAILWIND_FONT_WEIGHTS = [
  'normal',
  ...TAILWIND_FONT_WEIGHT_CLASSES,
] as const;

export type FontWeight = typeof TAILWIND_FONT_WEIGHTS[number];

/**
 * Extract font weight class from className string
 * Returns the font weight class or null if not found
 * If no font weight is found, returns 'normal' (not a Tailwind class, but the default CSS value)
 */
export function extractFontWeightFromClassName(className: string | undefined): FontWeight | null {
  if (!className) return null;
  
  const classes = className.trim().split(/\s+/);
  
  // Find any font weight class
  const fontWeightClass = classes.find(c => TAILWIND_FONT_WEIGHT_CLASSES.includes(c as typeof TAILWIND_FONT_WEIGHT_CLASSES[number]));
  
  if (fontWeightClass) {
    return fontWeightClass as FontWeight;
  }
  
  return null;
}

/**
 * Update font weight class in className string
 * Removes existing font weight classes and adds the new one
 * If newWeight is 'normal', removes all font weight classes
 */
export function updateFontWeightClass(
  className: string | undefined,
  newWeight: FontWeight
): string {
  if (!className) className = '';
  
  const classes = className.trim().split(/\s+/).filter(c => c);
  
  // Remove all existing font weight classes
  const filteredClasses = classes.filter(c => !TAILWIND_FONT_WEIGHT_CLASSES.includes(c as typeof TAILWIND_FONT_WEIGHT_CLASSES[number]));
  
  // If newWeight is 'normal', just return without any font weight class
  if (newWeight === 'normal') {
    return filteredClasses.join(' ');
  }
  
  // Add the new font weight class
  filteredClasses.push(newWeight);
  
  return filteredClasses.join(' ');
}

/**
 * All Tailwind CSS text alignment classes
 */
const TAILWIND_TEXT_ALIGN_CLASSES = [
  'text-left',
  'text-center',
  'text-right',
  'text-justify',
  'text-start',
  'text-end',
] as const;

/**
 * All available text alignment options (including 'inherit' for UI purposes)
 */
export const TAILWIND_TEXT_ALIGNS = [
  'inherit',
  'text-left',
  'text-center',
  'text-right',
] as const;

export type TextAlign = typeof TAILWIND_TEXT_ALIGNS[number];

/**
 * Extract text alignment class from className string
 * Returns the text alignment class or null if not found
 */
export function extractTextAlignFromClassName(className: string | undefined): TextAlign | null {
  if (!className) return null;
  
  const classes = className.trim().split(/\s+/);
  
  // Find any text alignment class
  const textAlignClass = classes.find(c => TAILWIND_TEXT_ALIGN_CLASSES.includes(c as typeof TAILWIND_TEXT_ALIGN_CLASSES[number]));
  
  if (textAlignClass) {
    // Map text-start to text-left and text-end to text-right for consistency
    if (textAlignClass === 'text-start') {
      return 'text-left' as TextAlign;
    }
    if (textAlignClass === 'text-end') {
      return 'text-right' as TextAlign;
    }
    // Only return if it's one of our supported values
    if (textAlignClass === 'text-left' || textAlignClass === 'text-center' || textAlignClass === 'text-right') {
      return textAlignClass as TextAlign;
    }
  }
  
  return null;
}

/**
 * Update text alignment class in className string
 * Removes existing text alignment classes and adds the new one
 * If newAlign is 'inherit', removes all text alignment classes
 */
export function updateTextAlignClass(
  className: string | undefined,
  newAlign: TextAlign
): string {
  if (!className) className = '';
  
  const classes = className.trim().split(/\s+/).filter(c => c);
  
  // Remove all existing text alignment classes
  const filteredClasses = classes.filter(c => !TAILWIND_TEXT_ALIGN_CLASSES.includes(c as typeof TAILWIND_TEXT_ALIGN_CLASSES[number]));
  
  // If newAlign is 'inherit', just return without any text alignment class
  if (newAlign === 'inherit') {
    return filteredClasses.join(' ');
  }
  
  // Add the new text alignment class
  filteredClasses.push(newAlign);
  
  return filteredClasses.join(' ');
}

/**
 * All Tailwind CSS text color classes (shadcn theme colors)
 */
const TAILWIND_TEXT_COLOR_CLASSES = [
  'text-foreground',
  'text-muted-foreground',
  'text-card-foreground',
  'text-popover-foreground',
  'text-primary',
  'text-primary-foreground',
  'text-secondary',
  'text-secondary-foreground',
  'text-accent',
  'text-accent-foreground',
  'text-destructive',
  'text-muted',
] as const;

/**
 * All available text color options (including 'inherit' for UI purposes)
 */
export const TAILWIND_TEXT_COLORS = [
  'inherit',
  ...TAILWIND_TEXT_COLOR_CLASSES,
] as const;

export type TextColor = typeof TAILWIND_TEXT_COLORS[number];

/**
 * Extract text color class from className string
 * Returns the text color class or null if not found
 */
export function extractTextColorFromClassName(className: string | undefined): TextColor | null {
  if (!className) return null;
  
  const classes = className.trim().split(/\s+/);
  
  // Find any text color class
  const textColorClass = classes.find(c => TAILWIND_TEXT_COLOR_CLASSES.includes(c as typeof TAILWIND_TEXT_COLOR_CLASSES[number]));
  
  if (textColorClass) {
    return textColorClass as TextColor;
  }
  
  return null;
}

/**
 * Update text color class in className string
 * Removes existing text color classes and adds the new one
 * If newColor is 'inherit', removes all text color classes
 */
export function updateTextColorClass(
  className: string | undefined,
  newColor: TextColor
): string {
  if (!className) className = '';
  
  const classes = className.trim().split(/\s+/).filter(c => c);
  
  // Remove all existing text color classes
  const filteredClasses = classes.filter(c => !TAILWIND_TEXT_COLOR_CLASSES.includes(c as typeof TAILWIND_TEXT_COLOR_CLASSES[number]));
  
  // If newColor is 'inherit', just return without any text color class
  if (newColor === 'inherit') {
    return filteredClasses.join(' ');
  }
  
  // Add the new text color class
  filteredClasses.push(newColor);
  
  return filteredClasses.join(' ');
}

/**
 * All Tailwind CSS background color classes (shadcn theme colors)
 */
const TAILWIND_BACKGROUND_COLOR_CLASSES = [
  'bg-background',
  'bg-foreground',
  'bg-card',
  'bg-card-foreground',
  'bg-popover',
  'bg-popover-foreground',
  'bg-primary',
  'bg-primary-foreground',
  'bg-secondary',
  'bg-secondary-foreground',
  'bg-muted',
  'bg-muted-foreground',
  'bg-accent',
  'bg-accent-foreground',
  'bg-destructive',
  'bg-destructive-foreground',
  'bg-border',
  'bg-input',
  'bg-ring',
] as const;

const TAILWIND_BORDER_COLOR_CLASSES = [
  'border-border',
] as const;

/**
 * All available background color options (including 'inherit' for UI purposes)
 */
export const TAILWIND_BACKGROUND_COLORS = [
  'inherit',
  ...TAILWIND_BACKGROUND_COLOR_CLASSES,
] as const;

export type BackgroundColor = typeof TAILWIND_BACKGROUND_COLORS[number];

export type BorderColor= typeof TAILWIND_BACKGROUND_COLORS[number];

/**
 * Extract background color class from className string
 * Returns the background color class or null if not found
 */
export function extractBackgroundColorFromClassName(className: string | undefined): BackgroundColor | null {
  if (!className) return null;
  
  const classes = className.trim().split(/\s+/);
  
  // Find any background color class
  const backgroundColorClass = classes.find(c => TAILWIND_BACKGROUND_COLOR_CLASSES.includes(c as typeof TAILWIND_BACKGROUND_COLOR_CLASSES[number]));
  
  if (backgroundColorClass) {
    return backgroundColorClass as BackgroundColor;
  }
  
  return null;
}

/**
 * Update background color class in className string
 * Removes existing background color classes and adds the new one
 * If newColor is 'inherit', removes all background color classes
 */
export function updateBackgroundColorClass(
  className: string | undefined,
  newColor: BackgroundColor
): string {
  if (!className) className = '';
  
  const classes = className.trim().split(/\s+/).filter(c => c);
  
  // Remove all existing background color classes
  const filteredClasses = classes.filter(c => !TAILWIND_BACKGROUND_COLOR_CLASSES.includes(c as typeof TAILWIND_BACKGROUND_COLOR_CLASSES[number]));
  
  // If newColor is 'inherit', just return without any background color class
  if (newColor === 'inherit') {
    return filteredClasses.join(' ');
  }
  
  // Add the new background color class
  filteredClasses.push(newColor);
  
  return filteredClasses.join(' ');
}


export type BorderType='none'|'solid'|'dashed'|'dotted';

export function extractBorderTypeFromClassName(className:string):BorderType{
  if(!className) return 'none';
   // dashed
   if (/\bborder-dashed\b/.test(className)) return 'dashed';

   // dotted
   if (/\bborder-dotted\b/.test(className)) return 'dotted';
 
   // solid (represented only by plain "border")
   if (/\bborder\b/.test(className)) return 'solid';
 
   return 'none';

}

export function updateBorderType(className: string, newType: BorderType): string {
  const current = extractBorderTypeFromClassName(className);

  // remove any existing border type first
  className = className
    .replace(/\bborder-dashed\b/, "")
    .replace(/\bborder-dotted\b/, "")
    .replace(/\bborder\b(?!-)/, ""); // plain "border"

  className = className.trim();

  // now add new border type
  if (newType === "none") return className;

  if (newType === "solid") {
    return `${className} border`.trim();
  }

  return `${className} border-${newType}`.trim();
}


export function extractBorderWidthFromClassName(className:string){
  const prefix = 'border';
  const regex = new RegExp(`^${prefix}(?:t|r|b|l|x|y)?-(.+)$`);
  const match = className.match(regex);
  
  if (!match) return null;

  const value = match[1];

  // Check if it's a standard value
  if (value.startsWith('[') && value.endsWith('px]')) {
    const pixelValue = parseInt(value.slice(1, -3));
    return isNaN(pixelValue) ? null : pixelValue;
  }

 
  // Handle standard Tailwind values
  if (value in TAILWIND_SPACING_MAP) {
    return TAILWIND_SPACING_MAP[value];
  }
  
  // Try parsing as number (for fractional values like 2.5)
  const numValue = parseFloat(value);
  if (!isNaN(numValue)) {
    return Math.round(numValue * 4); // Tailwind uses 4px base unit
  }
  
  return null;
}