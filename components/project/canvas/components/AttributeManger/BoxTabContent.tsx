import { useEffect, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from '@/components/ui/input';
import { Scan, Square } from 'lucide-react';
import { useEditor } from '@/provider/editor-provider';
import {
    extractPaddingFromClassName,
    extractMarginFromClassName,
    updateSpacingClasses,
    SpacingSides,
} from '@/lib/tailwind-utils';

export const BoxTabContent = () => {
    const { state, dispatch } = useEditor();
    const selectedElement = state.editor.selectedElement?.selectedElement;
    const frameId = state.editor.selectedElement?.frameId;
    const className = selectedElement?.props?.className || '';

    // Padding state
    const [paddingMode, setPaddingMode] = useState<'all-side' | 'multiple-side'>('all-side');
    const [paddingAll, setPaddingAll] = useState<number | ''>('');
    const [paddingTop, setPaddingTop] = useState<number | ''>('');
    const [paddingRight, setPaddingRight] = useState<number | ''>('');
    const [paddingBottom, setPaddingBottom] = useState<number | ''>('');
    const [paddingLeft, setPaddingLeft] = useState<number | ''>('');

    // Margin state
    const [marginMode, setMarginMode] = useState<'all-side' | 'multiple-side'>('all-side');
    const [marginAll, setMarginAll] = useState<number | ''>('');
    const [marginTop, setMarginTop] = useState<number | ''>('');
    const [marginRight, setMarginRight] = useState<number | ''>('');
    const [marginBottom, setMarginBottom] = useState<number | ''>('');
    const [marginLeft, setMarginLeft] = useState<number | ''>('');

    // Update padding values from className when selectedElement changes
    useEffect(() => {
        if (!selectedElement) return;

        const padding = extractPaddingFromClassName(className);
        if (padding) {
            // Check if all sides are equal
            if (padding.top === padding.right && padding.right === padding.bottom &&
                padding.bottom === padding.left && padding.top !== undefined) {
                setPaddingAll(padding.top);
                setPaddingMode('all-side');
                setPaddingTop('');
                setPaddingRight('');
                setPaddingBottom('');
                setPaddingLeft('');
            } else {
                setPaddingMode('multiple-side');
                setPaddingAll('');
                setPaddingTop(padding.top ?? '');
                setPaddingRight(padding.right ?? '');
                setPaddingBottom(padding.bottom ?? '');
                setPaddingLeft(padding.left ?? '');
            }
        } else {
            setPaddingAll('');
            setPaddingTop('');
            setPaddingRight('');
            setPaddingBottom('');
            setPaddingLeft('');
        }
    }, [selectedElement, className]);

    // Update margin values from className when selectedElement changes
    useEffect(() => {
        if (!selectedElement) return;

        const margin = extractMarginFromClassName(className);
        if (margin) {
            // Check if all sides are equal
            if (margin.top === margin.right && margin.right === margin.bottom &&
                margin.bottom === margin.left && margin.top !== undefined) {
                setMarginAll(margin.top);
                setMarginMode('all-side');
                setMarginTop('');
                setMarginRight('');
                setMarginBottom('');
                setMarginLeft('');
            } else {
                setMarginMode('multiple-side');
                setMarginAll('');
                setMarginTop(margin.top ?? '');
                setMarginRight(margin.right ?? '');
                setMarginBottom(margin.bottom ?? '');
                setMarginLeft(margin.left ?? '');
            }
        } else {
            setMarginAll('');
            setMarginTop('');
            setMarginRight('');
            setMarginBottom('');
            setMarginLeft('');
        }
    }, [selectedElement, className]);

    // Update className with new padding
    const updatePadding = (spacing: SpacingSides | null) => {
        if (!selectedElement || !frameId) return;

        const updatedClassName = updateSpacingClasses(className, spacing, 'p');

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

    // Update className with new margin
    const updateMargin = (spacing: SpacingSides | null) => {
        if (!selectedElement || !frameId) return;

        const updatedClassName = updateSpacingClasses(className, spacing, 'm');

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

    // Padding handlers
    const handlePaddingAllChange = (value: string) => {
        const numValue = value === '' ? '' : parseInt(value);
        setPaddingAll(numValue);

        if (numValue === '' || numValue === 0) {
            updatePadding(null);
        } else {
            updatePadding({ top: numValue, right: numValue, bottom: numValue, left: numValue });
        }
    };

    const handlePaddingSideChange = (side: 'top' | 'right' | 'bottom' | 'left', value: string) => {
        const numValue = value === '' ? undefined : parseInt(value);

        // Build spacing object using current state values and the new value
        const getCurrentValue = (currentState: number | '', newSide: 'top' | 'right' | 'bottom' | 'left') => {
            if (newSide === side) return numValue;
            return currentState === '' ? undefined : (typeof currentState === 'number' ? currentState : undefined);
        };

        const spacing: SpacingSides = {
            top: getCurrentValue(paddingTop, 'top'),
            right: getCurrentValue(paddingRight, 'right'),
            bottom: getCurrentValue(paddingBottom, 'bottom'),
            left: getCurrentValue(paddingLeft, 'left'),
        };

        // Remove undefined values
        Object.keys(spacing).forEach(key => {
            if (spacing[key as keyof SpacingSides] === undefined) {
                delete spacing[key as keyof SpacingSides];
            }
        });

        // Update state
        if (side === 'top') setPaddingTop(numValue ?? '');
        if (side === 'right') setPaddingRight(numValue ?? '');
        if (side === 'bottom') setPaddingBottom(numValue ?? '');
        if (side === 'left') setPaddingLeft(numValue ?? '');

        if (Object.keys(spacing).length === 0) {
            updatePadding(null);
        } else {
            updatePadding(spacing);
        }
    };

    // Margin handlers
    const handleMarginAllChange = (value: string) => {
        const numValue = value === '' ? '' : parseInt(value);
        setMarginAll(numValue);

        if (numValue === '' || numValue === 0) {
            updateMargin(null);
        } else {
            updateMargin({ top: numValue, right: numValue, bottom: numValue, left: numValue });
        }
    };

    const handleMarginSideChange = (side: 'top' | 'right' | 'bottom' | 'left', value: string) => {
        const numValue = value === '' ? undefined : parseInt(value);

        // Build spacing object using current state values and the new value
        const getCurrentValue = (currentState: number | '', newSide: 'top' | 'right' | 'bottom' | 'left') => {
            if (newSide === side) return numValue;
            return currentState === '' ? undefined : (typeof currentState === 'number' ? currentState : undefined);
        };

        const spacing: SpacingSides = {
            top: getCurrentValue(marginTop, 'top'),
            right: getCurrentValue(marginRight, 'right'),
            bottom: getCurrentValue(marginBottom, 'bottom'),
            left: getCurrentValue(marginLeft, 'left'),
        };

        // Remove undefined values
        Object.keys(spacing).forEach(key => {
            if (spacing[key as keyof SpacingSides] === undefined) {
                delete spacing[key as keyof SpacingSides];
            }
        });

        // Update state
        if (side === 'top') setMarginTop(numValue ?? '');
        if (side === 'right') setMarginRight(numValue ?? '');
        if (side === 'bottom') setMarginBottom(numValue ?? '');
        if (side === 'left') setMarginLeft(numValue ?? '');

        if (Object.keys(spacing).length === 0) {
            updateMargin(null);
        } else {
            updateMargin(spacing);
        }
    };

    return (
        <TabsContent value="box">
            <Accordion type="single" collapsible defaultValue="padding">
                <AccordionItem value="padding" >
                    <AccordionTrigger className=" !py-0 !pb-2 ">Padding</AccordionTrigger>
                    <AccordionContent>
                        <Tabs value={paddingMode} onValueChange={(v) => {
                            const newMode = v as 'all-side' | 'multiple-side';
                            if (newMode === 'multiple-side' && paddingMode === 'all-side' && typeof paddingAll === 'number') {
                                // Populate all individual inputs with the all-side value
                                setPaddingTop(paddingAll);
                                setPaddingRight(paddingAll);
                                setPaddingBottom(paddingAll);
                                setPaddingLeft(paddingAll);
                            }
                            setPaddingMode(newMode);
                        }}>
                            <div className='flex gap-2'>
                                <Input
                                    type='number'
                                    placeholder="px"
                                    value={paddingMode === 'all-side' ? paddingAll : ''}
                                    onChange={(e) => handlePaddingAllChange(e.target.value)}
                                    disabled={paddingMode === 'multiple-side'}
                                />
                                <TabsList>
                                    <TabsTrigger value="all-side"><Square /></TabsTrigger>
                                    <TabsTrigger value="multiple-side"><Scan /></TabsTrigger>
                                </TabsList>
                            </div>
                            <TabsContent value="multiple-side" className='flex gap-1'>
                                <div className='flex flex-col items-center   gap-1'>
                                    <Input
                                        type='number'
                                        placeholder="px"
                                        value={paddingTop}
                                        onChange={(e) => handlePaddingSideChange('top', e.target.value)}
                                    />
                                    <span>T</span>
                                </div>
                                <div className='flex flex-col items-center   gap-1'>
                                    <Input
                                        type='number'
                                        placeholder="px"
                                        value={paddingRight}
                                        onChange={(e) => handlePaddingSideChange('right', e.target.value)}
                                    />
                                    <span>R</span>
                                </div>
                                <div className='flex flex-col items-center   gap-1'>
                                    <Input
                                        type='number'
                                        placeholder="px"
                                        value={paddingBottom}
                                        onChange={(e) => handlePaddingSideChange('bottom', e.target.value)}
                                    />
                                    <span>B</span>
                                </div>
                                <div className='flex flex-col items-center   gap-1'>
                                    <Input
                                        type='number'
                                        placeholder="px"
                                        value={paddingLeft}
                                        onChange={(e) => handlePaddingSideChange('left', e.target.value)}
                                    />
                                    <span>L</span>
                                </div>
                            </TabsContent>
                        </Tabs>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
            <Accordion type="single" collapsible defaultValue="margin" >
                <AccordionItem value="margin">
                    <AccordionTrigger className="!py-0  !pb-2 ">Margin</AccordionTrigger>
                    <AccordionContent>
                        <Tabs value={marginMode} onValueChange={(v) => {
                            const newMode = v as 'all-side' | 'multiple-side';
                            if (newMode === 'multiple-side' && marginMode === 'all-side' && typeof marginAll === 'number') {
                                // Populate all individual inputs with the all-side value
                                setMarginTop(marginAll);
                                setMarginRight(marginAll);
                                setMarginBottom(marginAll);
                                setMarginLeft(marginAll);
                            }
                            setMarginMode(newMode);
                        }}>
                            <div className='flex gap-2'>
                                <Input
                                    type='number'
                                    placeholder="px"
                                    value={marginMode === 'all-side' ? marginAll : ''}
                                    onChange={(e) => handleMarginAllChange(e.target.value)}
                                    disabled={marginMode === 'multiple-side'}
                                />
                                <TabsList>
                                    <TabsTrigger value="all-side"><Square /></TabsTrigger>
                                    <TabsTrigger value="multiple-side"><Scan /></TabsTrigger>
                                </TabsList>
                            </div>
                            <TabsContent value="multiple-side" className='flex gap-1'>
                                <div className='flex flex-col items-center   gap-1'>
                                    <Input
                                        type='number'
                                        placeholder="px"
                                        value={marginTop}
                                        onChange={(e) => handleMarginSideChange('top', e.target.value)}
                                    />
                                    <span>T</span>
                                </div>
                                <div className='flex flex-col items-center   gap-1'>
                                    <Input
                                        type='number'
                                        placeholder="px"
                                        value={marginRight}
                                        onChange={(e) => handleMarginSideChange('right', e.target.value)}
                                    />
                                    <span>R</span>
                                </div>
                                <div className='flex flex-col items-center   gap-1'>
                                    <Input
                                        type='number'
                                        placeholder="px"
                                        value={marginBottom}
                                        onChange={(e) => handleMarginSideChange('bottom', e.target.value)}
                                    />
                                    <span>B</span>
                                </div>
                                <div className='flex flex-col items-center   gap-1'>
                                    <Input
                                        type='number'
                                        placeholder="px"
                                        value={marginLeft}
                                        onChange={(e) => handleMarginSideChange('left', e.target.value)}
                                    />
                                    <span>L</span>
                                </div>
                            </TabsContent>
                        </Tabs>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </TabsContent>
    )
}