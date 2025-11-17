import React from 'react'
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Box, Paintbrush, Text } from 'lucide-react';
import { BoxTabContent } from './BoxTabContent';
import { TextTabContent } from './TextTabContent';
import { ColorTabContent } from './AppearanceTabContent';


const AttributeManger = () => {
    return (
        <Tabs defaultValue="box">
            <TabsList defaultValue="box">
                <TabsTrigger value="box">
                    <Box />
                </TabsTrigger>
                <TabsTrigger value="text">
                    <Text />
                </TabsTrigger>
                <TabsTrigger value="color">
                    <Paintbrush />
                </TabsTrigger>
            </TabsList>
            <BoxTabContent />
            <TextTabContent />
            <ColorTabContent />
        </Tabs>
    )
}

export default AttributeManger
