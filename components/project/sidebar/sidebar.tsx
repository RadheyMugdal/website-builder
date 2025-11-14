import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowUp,
  EllipsisVertical,
  MessageCircle,
  Paintbrush,
  Send,
  Trash,
  User,
  Bot,
} from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import Config from "./config/Config";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
};

const Sidebar = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Hello! I'm here to help you build your website. What would you like to create?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [selectedElement, setSelectedElement] = useState("div");
  const [activeTab, setActiveTab] = useState("chat");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (!input.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages([...messages, newMessage]);
    setInput("");

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "I'm processing your request...",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiResponse]);
    }, 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <aside className="flex flex-col w-full h-full bg-sidebar">
      <Tabs
        defaultValue="chat"
        className=" h-full w-full"
        onValueChange={setActiveTab}
      >
        <div className=" px-2 py-3 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger>
                <EllipsisVertical size={16} />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" className="  w-44">
                <DropdownMenuItem>Go to Dashboard</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <h1 className="text-sm font-semibold">Untitled Project</h1>
          </div>
          <div>
            <TabsList defaultValue={"chat"}>
              <TabsTrigger value="chat" className="gap-1">
                <MessageCircle className="size-3.5" />
                {activeTab === "chat" && <span className="text-xs">Chat</span>}
              </TabsTrigger>
              <TabsTrigger value="config" className="gap-1">
                <Paintbrush className="size-3.5" />
                {activeTab === "config" && (
                  <span className="text-xs">Config</span>
                )}
              </TabsTrigger>
            </TabsList>
          </div>
        </div>
        <TabsContent
          value="chat"
          className="h-[calc(100vh-60px)] flex flex-col overflow-hidden"
        >
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-2.5 space-y-2 min-h-0 scrollbar-hide">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <p className="text-sm">Start a conversation...</p>
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-2 ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {message.role === "assistant" && (
                      <div className="shrink-0 w-6 h-6 rounded-md bg-linear-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-sm">
                        <Bot size={13} className="text-white" />
                      </div>
                    )}
                    <div
                      className={`rounded-xl px-3 py-2 max-w-[85%] ${
                        message.role === "user"
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "bg-muted/50 border border-border"
                      }`}
                    >
                      <p className="text-sm leading-[1.6] whitespace-pre-wrap wrap-break-word">
                        {message.content}
                      </p>
                      <span
                        className={`text-[9px] mt-1 block ${
                          message.role === "user"
                            ? "opacity-70"
                            : "text-muted-foreground"
                        }`}
                        suppressHydrationWarning
                      >
                        {message.timestamp.toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </span>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} className="pb-4" />
              </>
            )}
          </div>

          {/* Input Area */}
          <div className="p-2.5  shrink-0">
            <div className="relative bg-accent rounded-lg p-1.5">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your message..."
                className="w-full h-16 bg-transparent resize-none outline-none px-2 py-1.5 text-sm"
              />
              <div className="flex items-center justify-between px-1">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-[10px] h-5 px-1.5 rounded"
                    >
                      {selectedElement}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="min-w-[100px]">
                    <DropdownMenuItem
                      onClick={() => setSelectedElement("div")}
                      className="text-xs py-1"
                    >
                      div
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setSelectedElement("button")}
                      className="text-xs py-1"
                    >
                      button
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setSelectedElement("section")}
                      className="text-xs py-1"
                    >
                      section
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setSelectedElement("header")}
                      className="text-xs py-1"
                    >
                      header
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button
                  onClick={handleSendMessage}
                  disabled={!input.trim()}
                  variant={"default"}
                  size={"icon-sm"}
                  className="rounded-full h-6 w-6"
                >
                  <ArrowUp size={13} />
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="config" className=" h-full overflow-hidden ">
          <Config />
        </TabsContent>
      </Tabs>
    </aside>
  );
};

export default Sidebar;
