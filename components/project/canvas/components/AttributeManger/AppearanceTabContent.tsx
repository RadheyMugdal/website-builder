
import { TabsContent } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from '@/components/ui/input';
import { Ban, ChevronDown, DotSquare, Scan, ScanLine, Square, SquareDashed } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Command, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { useEditor } from '@/provider/editor-provider';
import {
    extractBackgroundColorFromClassName,
    updateBackgroundColorClass,
    BackgroundColor,
    BorderColor,
    extractBorderTypeFromClassName,
    BorderType,
    updateBorderType,
    extractBorderWidthFromClassName,
} from '@/lib/tailwind-utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


export const ColorTabContent = () => {
    const { state, dispatch } = useEditor();
    const selectedElement = state.editor.selectedElement?.selectedElement;
    const frameId = state.editor.selectedElement?.frameId;
    const className = selectedElement?.props?.className || '';

    // Get current frame to access theme colors
    const currentFrame = frameId ? state.editor.frames.find(f => f.id === frameId) : null;
    const themeColors = currentFrame?.theme?.colors || {};

    // Get current background color (default to 'inherit' if not found)
    const currentBackgroundColor = extractBackgroundColorFromClassName(className) || 'inherit';


    const currentBorderType = extractBorderTypeFromClassName(className) || 'none';

    const currentBorderWidth = extractBorderWidthFromClassName(className) || null;
    // Handle background color change
    const handleBackgroundColorChange = (newColor: BackgroundColor) => {
        if (!selectedElement || !frameId) return;

        const updatedClassName = updateBackgroundColorClass(className, newColor);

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

    // Map CSS variable names to Tailwind background color classes
    const backgroundColorVariableToClass: Record<string, BackgroundColor> = {
        '--background': 'bg-background',
        '--foreground': 'bg-foreground',
        '--card': 'bg-card',
        '--card-foreground': 'bg-card-foreground',
        '--popover': 'bg-popover',
        '--popover-foreground': 'bg-popover-foreground',
        '--primary': 'bg-primary',
        '--primary-foreground': 'bg-primary-foreground',
        '--secondary': 'bg-secondary',
        '--secondary-foreground': 'bg-secondary-foreground',
        '--muted': 'bg-muted',
        '--muted-foreground': 'bg-muted-foreground',
        '--accent': 'bg-accent',
        '--accent-foreground': 'bg-accent-foreground',
        '--destructive': 'bg-destructive',
        '--destructive-foreground': 'bg-destructive-foreground',
        '--border': 'bg-border',
        '--input': 'bg-input',
        '--ring': 'bg-ring',
    };

    // Get available theme colors for background
    const availableBackgroundColors = Object.entries(themeColors)
        .filter(([key]) => backgroundColorVariableToClass[key])
        .map(([key, value]) => ({
            cssVar: key,
            colorValue: value as string,
            tailwindClass: backgroundColorVariableToClass[key],
            displayName: key.replace('--', '').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        }))
        .sort((a, b) => a.displayName.localeCompare(b.displayName));

    // Format display name for background color
    const formatBackgroundColorLabel = (color: BackgroundColor): string => {
        if (color === 'inherit') return 'Inherit';
        return color.replace('bg-', '').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    };

    // Get the current selected background color's display info
    const getCurrentBackgroundColorInfo = () => {
        if (currentBackgroundColor === 'inherit') {
            return { colorValue: 'transparent', displayName: 'Inherit' };
        }
        const colorEntry = availableBackgroundColors.find(c => c.tailwindClass === currentBackgroundColor);
        if (colorEntry) {
            return { colorValue: colorEntry.colorValue, displayName: colorEntry.displayName };
        }
        return { colorValue: 'transparent', displayName: formatBackgroundColorLabel(currentBackgroundColor) };
    };

    const currentBackgroundColorInfo = getCurrentBackgroundColorInfo();

    const handleBorderTypeChange = (newType: BorderType) => {
        if (!selectedElement || !frameId) return;

        const updatedClassName = updateBorderType(className, newType);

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
    }

    return (
        <TabsContent value="color" className=' space-y-2'>
            <Accordion type="single" collapsible defaultValue="color" >
                <AccordionItem value="color">
                    <AccordionTrigger className="!py-0  !pb-2 ">Background</AccordionTrigger>
                    <AccordionContent>
                        <Popover>
                            <PopoverTrigger asChild className=' w-full'>
                                <Button variant="outline" className=' justify-between px-2'>
                                    <div className='flex items-center justify-between w-full gap-2'>
                                        <div
                                            className='w-5 h-5 rounded-sm border border-border'
                                            style={{
                                                backgroundColor: currentBackgroundColorInfo.colorValue === 'transparent' ? 'transparent' : currentBackgroundColorInfo.colorValue
                                            }}
                                        >
                                        </div>
                                        <div className='flex-1  text-start'>
                                            {currentBackgroundColorInfo.displayName}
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
                                            onSelect={() => handleBackgroundColorChange('inherit')}
                                        >
                                            <div className='flex items-center gap-2 w-full'>
                                                <div className='w-5 h-5 rounded-sm border border-border bg-transparent'></div>
                                                <span>Inherit</span>
                                            </div>
                                        </CommandItem>
                                        {availableBackgroundColors.map((color) => (
                                            <CommandItem
                                                key={color.tailwindClass}
                                                value={color.tailwindClass}
                                                onSelect={() => handleBackgroundColorChange(color.tailwindClass)}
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
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
            <Accordion type="single" collapsible defaultValue="border" >
                <AccordionItem value="border">
                    <AccordionTrigger className="!py-0  !pb-2 ">Border</AccordionTrigger>
                    <AccordionContent className=' space-y-2'>

                        <div className='flex flex-col gap-2'>
                            <Label>Style</Label>
                            <Select value={currentBorderType} onValueChange={handleBorderTypeChange}>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Border type" />
                                </SelectTrigger>

                                <SelectContent>
                                    <SelectItem value="none">
                                        <div className="flex items-center gap-2">

                                            None
                                        </div>
                                    </SelectItem>

                                    <SelectItem value="solid">
                                        <div className="flex items-center gap-2">

                                            Solid
                                        </div>
                                    </SelectItem>

                                    <SelectItem value="dashed">
                                        <div className="flex items-center gap-2">
                                            Dashed
                                        </div>
                                    </SelectItem>

                                    <SelectItem value="dotted">
                                        <div className="flex items-center gap-2">

                                            Dotted
                                        </div>
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className='flex flex-col gap-2'>
                            <Label>Width</Label>
                            <Input value={currentBorderWidth || undefined} placeholder='Width (px)' />
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </TabsContent>
    )
}

