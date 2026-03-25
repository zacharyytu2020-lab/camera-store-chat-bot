"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Bot, LogOut, MessageSquare, Plus, Send, Settings, Menu } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

export default function ChatPage() {
    const [messages, setMessages] = useState([
        { role: "assistant", content: "Hello! How can I help you today?" }
    ])
    const [input, setInput] = useState("")
    const [sidebarOpen, setSidebarOpen] = useState(false)

    const [isLoading, setIsLoading] = useState(false)

    const handleSend = async () => {
        if (!input.trim() || isLoading) return
        const userMessage = { role: "user", content: input }

        // Optimistically update UI
        const newMessages = [...messages, userMessage]
        setMessages(newMessages)
        setInput("")
        setIsLoading(true)

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages: newMessages }),
            })

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}))
                throw new Error(errorData.error || "Failed to fetch response")
            }

            const data = await response.json()
            setMessages(prev => [...prev, { role: "assistant", content: data.text }])
        } catch (error: unknown) {
            console.error("Chat error:", error)
            setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I encountered an error. Please check your API key." }])
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex h-screen bg-background overflow-hidden">
            {/* Sidebar */}
            <div className={cn(
                "fixed inset-y-0 left-0 z-50 w-64 transform bg-muted/40 border-r transition-transform duration-200 ease-in-out md:relative md:translate-x-0",
                sidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="flex h-full flex-col">
                    <div className="p-4">
                        <Button variant="outline" className="w-full justify-start space-x-2" onClick={() => setMessages([])}>
                            <Plus className="h-4 w-4" />
                            <span>New Chat</span>
                        </Button>
                    </div>

                    <div className="flex-1 overflow-auto px-2 py-2">
                        <div className="space-y-1">
                            <p className="px-2 text-xs font-medium text-muted-foreground mb-2">Today</p>
                            <Button variant="ghost" className="w-full justify-start text-sm font-normal truncate">
                                <MessageSquare className="mr-2 h-4 w-4" />
                                Previous conversation...
                            </Button>
                            <Button variant="ghost" className="w-full justify-start text-sm font-normal truncate">
                                <MessageSquare className="mr-2 h-4 w-4" />
                                React components help
                            </Button>
                        </div>
                    </div>

                    <div className="border-t p-4">
                        <div className="flex items-center gap-3 mb-4">
                            <Avatar>
                                <AvatarImage src="/placeholder-user.jpg" />
                                <AvatarFallback>JD</AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col">
                                <span className="text-sm font-medium">John Doe</span>
                                <span className="text-xs text-muted-foreground">Free Plan</span>
                            </div>
                        </div>
                        <div className="space-y-1">
                            <Button variant="ghost" size="sm" className="w-full justify-start">
                                <Settings className="mr-2 h-4 w-4" />
                                Settings
                            </Button>
                            <Link href="/auth">
                                <Button variant="ghost" size="sm" className="w-full justify-start text-destructive hover:text-destructive">
                                    <LogOut className="mr-2 h-4 w-4" />
                                    Log out
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex flex-1 flex-col h-full relative">
                <header className="flex items-center gap-2 border-b p-4 md:hidden">
                    <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
                        <Menu className="h-5 w-5" />
                    </Button>
                    <span className="font-semibold">Chat</span>
                </header>

                <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-4">
                    {messages.map((m, i) => (
                        <div
                            key={i}
                            className={cn(
                                "flex w-full items-start gap-3",
                                m.role === "user" ? "justify-end" : "justify-start"
                            )}
                        >
                            {m.role === "assistant" && (
                                <Avatar className="mt-0.5 h-8 w-8">
                                    <AvatarFallback className="bg-primary text-primary-foreground"><Bot className="h-4 w-4" /></AvatarFallback>
                                </Avatar>
                            )}
                            <div
                                className={cn(
                                    "rounded-lg px-4 py-2 max-w-[80%]",
                                    m.role === "user"
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted text-foreground"
                                )}
                            >
                                <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                            </div>
                            {m.role === "user" && (
                                <Avatar className="mt-0.5 h-8 w-8">
                                    <AvatarFallback>JD</AvatarFallback>
                                </Avatar>
                            )}
                        </div>
                    ))}
                </div>

                <div className="p-4 bg-background border-t">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault()
                            handleSend()
                        }}
                        className="mx-auto flex w-full max-w-3xl items-center space-x-2"
                    >
                        <Input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type your message..."
                            className="flex-1"
                        />
                        <Button type="submit" size="icon">
                            <Send className="h-4 w-4" />
                            <span className="sr-only">Send</span>
                        </Button>
                    </form>
                    <div className="text-center mt-2">
                        <p className="text-xs text-muted-foreground">Bot can make mistakes. Consider checking important information.</p>
                    </div>
                </div>
            </div>

            {/* Overlay for mobile sidebar */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}
        </div>
    )
}
