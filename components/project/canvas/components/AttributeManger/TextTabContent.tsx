
import { TabsContent } from "@/components/ui/tabs";
import { AlignCenter, AlignLeft, AlignRight, BringToFront, ChevronDown } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Command, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { useEditor } from '@/provider/editor-provider';
import {
    extractTextSizeFromClassName,
    updateTextSizeClass,
    TAILWIND_TEXT_SIZES,
    TextSize,
    extractFontWeightFromClassName,
    updateFontWeightClass,
    TAILWIND_FONT_WEIGHTS,
    FontWeight,
    extractTextAlignFromClassName,
    updateTextAlignClass,
    TextAlign,
    extractTextColorFromClassName,
    updateTextColorClass,
    TextColor,
} from '@/lib/tailwind-utils';

export const TextTabContent = () => {
    const { state, dispatch } = useEditor();
    const selectedElement = state.editor.selectedElement?.selectedElement;
    const frameId = state.editor.selectedElement?.frameId;
    const className = selectedElement?.props?.className || '';

    // Get current frame to access theme colors
    const currentFrame = frameId ? state.editor.frames.find(f => f.id === frameId) : null;
    const themeColors = currentFrame?.theme?.colors || {};

    // Get current text size
    const currentTextSize = extractTextSizeFromClassName(className) || 'inherit';

    // Get current font weight (default to 'normal' if not found)
    const currentFontWeight = extractFontWeightFromClassName(className) || 'normal';

    // Get current text alignment (default to 'inherit' if not found)
    const currentTextAlign = extractTextAlignFromClassName(className) || 'inherit';

    // Get current text color (default to 'inherit' if not found)
    const currentTextColor = extractTextColorFromClassName(className) || 'inherit';

    // Handle text size change
    const handleTextSizeChange = (newSize: TextSize) => {
        if (!selectedElement || !frameId) return;

        const updatedClassName = updateTextSizeClass(className, newSize);

        dispatch({
            type: "UPDATE_FRAME_ELEMENT",
            payload: {
                frameId: frameId,
                nodeId: selectedElement.id,
                nodeBlock: {
                    ...selectedElement,
                    props: {
                        ...selectedElement.props,
                        className: updatedClassName,
                    },
                },
            },
        });
    };

    // Handle font weight change
    const handleFontWeightChange = (newWeight: FontWeight) => {
        if (!selectedElement || !frameId) return;

        const updatedClassName = updateFontWeightClass(className, newWeight);

        dispatch({
            type: "UPDATE_FRAME_ELEMENT",
            payload: {
                frameId: frameId,
                nodeId: selectedElement.id,
                nodeBlock: {
                    ...selectedElement,
                    props: {
                        ...selectedElement.props,
                        className: updatedClassName,
                    },
                },
            },
        });
    };

    // Handle text alignment change
    const handleTextAlignChange = (newAlign: string) => {
        if (!selectedElement || !frameId) return;

        // Map UI values to TextAlign type
        const alignValue: TextAlign = newAlign === 'start' ? 'text-left' :
            newAlign === 'center' ? 'text-center' :
                newAlign === 'right' ? 'text-right' :
                    'inherit';

        const updatedClassName = updateTextAlignClass(className, alignValue);

        dispatch({
            type: "UPDATE_FRAME_ELEMENT",
            payload: {
                frameId: frameId,
                nodeId: selectedElement.id,
                nodeBlock: {
                    ...selectedElement,
                    props: {
                        ...selectedElement.props,
                        className: updatedClassName,
                    },
                },
            },
        });
    };

    // Format display name for text size
    const formatTextSizeLabel = (size: TextSize): string => {
        if (size === 'inherit') return 'Inherit';
        return size.replace('text-', '').toUpperCase();
    };

    // Format display name for font weight
    const formatFontWeightLabel = (weight: FontWeight): string => {
        if (weight === 'normal') return 'Normal';
        return weight.replace('font-', '').charAt(0).toUpperCase() + weight.replace('font-', '').slice(1);
    };

    // Handle text color change
    const handleTextColorChange = (newColor: TextColor) => {
        if (!selectedElement || !frameId) return;

        const updatedClassName = updateTextColorClass(className, newColor);

        dispatch({
            type: "UPDATE_FRAME_ELEMENT",
            payload: {
                frameId: frameId,
                nodeId: selectedElement.id,
                nodeBlock: {
                    ...selectedElement,
                    props: {
                        ...selectedElement.props,
                        className: updatedClassName,
                    },
                },
            },
        });
    };

    // Map CSS variable names to Tailwind text color classes
    const colorVariableToClass: Record<string, TextColor> = {
        '--foreground': 'text-foreground',
        '--muted-foreground': 'text-muted-foreground',
        '--card-foreground': 'text-card-foreground',
        '--popover-foreground': 'text-popover-foreground',
        '--primary': 'text-primary',
        '--primary-foreground': 'text-primary-foreground',
        '--secondary': 'text-secondary',
        '--secondary-foreground': 'text-secondary-foreground',
        '--accent': 'text-accent',
        '--accent-foreground': 'text-accent-foreground',
        '--destructive': 'text-destructive',
        '--muted': 'text-muted',
    };

    // Get available theme colors for text
    const availableTextColors = Object.entries(themeColors)
        .filter(([key]) => colorVariableToClass[key])
        .map(([key, value]) => ({
            cssVar: key,
            colorValue: value as string,
            tailwindClass: colorVariableToClass[key],
            displayName: key.replace('--', '').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        }))
        .sort((a, b) => a.displayName.localeCompare(b.displayName));

    // Format display name for text color
    const formatTextColorLabel = (color: TextColor): string => {
        if (color === 'inherit') return 'Inherit';
        return color.replace('text-', '').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    };

    // Get the current selected color's display info
    const getCurrentColorInfo = () => {
        if (currentTextColor === 'inherit') {
            return { colorValue: 'transparent', displayName: 'Inherit' };
        }
        const colorEntry = availableTextColors.find(c => c.tailwindClass === currentTextColor);
        if (colorEntry) {
            return { colorValue: colorEntry.colorValue, displayName: colorEntry.displayName };
        }
        return { colorValue: 'transparent', displayName: formatTextColorLabel(currentTextColor) };
    };

    const currentColorInfo = getCurrentColorInfo();

    return (
        <TabsContent value="text" className=' space-y-2'>
            <div className='flex gap-2'>
                <div className='flex flex-col flex-1 gap-2'>
                    <Label>Font Size</Label>
                    <Select value={currentTextSize} onValueChange={handleTextSizeChange}>
                        <SelectTrigger className=' w-full'>
                            <SelectValue placeholder="Inherit" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Font Sizes</SelectLabel>
                                {TAILWIND_TEXT_SIZES.map((size) => (
                                    <SelectItem key={size} value={size}>
                                        {formatTextSizeLabel(size)}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>
                <div className='flex flex-col flex-1 gap-2'>
                    <Label>Font weight</Label>
                    <Select value={currentFontWeight} onValueChange={handleFontWeightChange}>
                        <SelectTrigger className=' w-full'>
                            <SelectValue placeholder="Normal" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Font Weights</SelectLabel>
                                {TAILWIND_FONT_WEIGHTS.map((weight) => (
                                    <SelectItem key={weight} value={weight}>
                                        {formatFontWeightLabel(weight)}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div className='flex flex-col gap-2'>
                <Label>Text align</Label>
                <ToggleGroup
                    type="single"
                    value={currentTextAlign === 'text-left' ? 'start' :
                        currentTextAlign === 'text-center' ? 'center' :
                            currentTextAlign === 'text-right' ? 'right' :
                                'inherit'}
                    onValueChange={handleTextAlignChange}
                    variant={"outline"}
                >
                    <ToggleGroupItem value="inherit" className=''><BringToFront /></ToggleGroupItem>
                    <ToggleGroupItem value="start" className=''><AlignLeft /></ToggleGroupItem>
                    <ToggleGroupItem value="center"><AlignCenter /></ToggleGroupItem>
                    <ToggleGroupItem value="right"><AlignRight /></ToggleGroupItem>
                </ToggleGroup>
            </div>
            <div className='flex flex-col gap-2'>
                <Label>Font color</Label>
                <Popover>
                    <PopoverTrigger asChild>
                        <Button variant="outline" className=' justify-between px-2'>
                            <div className='flex items-center justify-between w-full gap-2'>
                                <div
                                    className='w-5 h-5 rounded-sm border border-border'
                                    style={{
                                        backgroundColor: currentColorInfo.colorValue === 'transparent' ? 'transparent' : currentColorInfo.colorValue
                                    }}
                                >
                                </div>
                                <div className='flex-1  text-start'>
                                    {currentColorInfo.displayName}
                                </div>
                                <div>
                                    <ChevronDown />
                                </div>
                            </div>
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className=' p-2 max-w-[255px] '>
                        <Command className=' w-full'>
                            <CommandInput placeholder="Search..." />
                            <CommandList>
                                <CommandItem
                                    value="inherit"
                                    onSelect={() => handleTextColorChange('inherit')}
                                >
                                    <div className='flex items-center gap-2 w-full'>
                                        <div className='w-5 h-5 rounded-sm border border-border bg-transparent'></div>
                                        <span>Inherit</span>
                                    </div>
                                </CommandItem>
                                {availableTextColors.map((color) => (
                                    <CommandItem
                                        key={color.tailwindClass}
                                        value={color.tailwindClass}
                                        onSelect={() => handleTextColorChange(color.tailwindClass)}
                                    >
                                        <div className='flex items-center gap-2 w-full'>
                                            <div
                                                className='w-5 h-5 rounded-sm border border-border'
                                                style={{ backgroundColor: color.colorValue }}
                                            ></div>
                                            <span>{color.displayName}</span>
                                        </div>
                                    </CommandItem>
                                ))}
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>

            </div>
        </TabsContent>
    )
}
