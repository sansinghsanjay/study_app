"use client";

import React, { useState, useEffect, useRef } from "react";
import { Sparkles, MessageSquare, BookOpen, BrainCircuit, Send, Loader2, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import { marked } from "marked";

interface Tab {
  filePath: string;
  fileName: string;
  originalContent: string;
  editedContent: string;
  mode: "raw" | "view";
  isEditing: boolean;
}

interface AIPanelProps {
  activeTab: Tab | null;
  geminiKey: string;
}

interface Flashcard {
  question: string;
  answer: string;
}

interface ChatMessage {
  role: "user" | "model" | "assistant";
  content: string;
}

type AIPanelTab = "summary" | "flashcards" | "chat";

export default function AIPanel({ activeTab, geminiKey }: AIPanelProps) {
  const [activeAITab, setActiveAITab] = useState<AIPanelTab>("summary");
  
  // Summary States
  const [summary, setSummary] = useState<string>("");
  const [summaryHtml, setSummaryHtml] = useState<string>("");
  const [loadingSummary, setLoadingSummary] = useState<boolean>(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  // Flashcard States
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
  const [cardFlipped, setCardFlipped] = useState<boolean>(false);
  const [loadingFlashcards, setLoadingFlashcards] = useState<boolean>(false);
  const [flashcardError, setFlashcardError] = useState<string | null>(null);

  // Chat States
  const [chats, setChats] = useState<{ [filePath: string]: ChatMessage[] }>({});
  const [inputValue, setInputValue] = useState<string>("");
  const [loadingChat, setLoadingChat] = useState<boolean>(false);
  const [chatError, setChatError] = useState<string | null>(null);
  
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Scroll chat history to bottom on new messages
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats, loadingChat]);

  // Clean states when switching active tabs
  useEffect(() => {
    setSummary("");
    setSummaryHtml("");
    setSummaryError(null);
    setFlashcards([]);
    setFlashcardError(null);
    setCardFlipped(false);
    setCurrentCardIndex(0);
    setChatError(null);
  }, [activeTab?.filePath]);

  if (!activeTab) {
    return (
      <div className="ai-panel">
        <div className="workspace-empty" style={{ padding: "20px" }}>
          <Sparkles className="empty-logo" size={48} />
          <span style={{ fontSize: "14px", fontWeight: 500, color: "var(--text-muted)" }}>
            Select a markdown file to unlock AI study tools.
          </span>
        </div>
      </div>
    );
  }

  // API Call: Summarize Note
  const generateSummary = async () => {
    setLoadingSummary(true);
    setSummaryError(null);
    try {
      const response = await fetch("/api/ai/summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(geminiKey ? { "x-gemini-key": geminiKey } : {}),
        },
        body: JSON.stringify({ content: activeTab.editedContent }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to generate summary");
      }

      const data = await response.json();
      setSummary(data.summary);
      
      const html = marked.parse(data.summary);
      if (html instanceof Promise) {
        html.then((res) => setSummaryHtml(res));
      } else {
        setSummaryHtml(html as string);
      }
    } catch (err: any) {
      console.error(err);
      setSummaryError(err.message || "Failed to connect to AI server");
    } finally {
      setLoadingSummary(false);
    }
  };

  // API Call: Flashcards Note
  const generateFlashcards = async () => {
    setLoadingFlashcards(true);
    setFlashcardError(null);
    setCardFlipped(false);
    setCurrentCardIndex(0);
    try {
      const response = await fetch("/api/ai/flashcards", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(geminiKey ? { "x-gemini-key": geminiKey } : {}),
        },
        body: JSON.stringify({ content: activeTab.editedContent }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to compile flashcards");
      }

      const data = await response.json();
      setFlashcards(data.flashcards || []);
    } catch (err: any) {
      console.error(err);
      setFlashcardError(err.message || "Failed to connect to AI server");
    } finally {
      setLoadingFlashcards(false);
    }
  };

  // API Call: Send Chat Query
  const sendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || loadingChat) return;

    const query = inputValue.trim();
    setInputValue("");
    setChatError(null);

    const currentFileChats = chats[activeTab.filePath] || [];
    const updatedChats: ChatMessage[] = [
      ...currentFileChats,
      { role: "user", content: query },
    ];

    setChats((prev) => ({
      ...prev,
      [activeTab.filePath]: updatedChats,
    }));

    setLoadingChat(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(geminiKey ? { "x-gemini-key": geminiKey } : {}),
        },
        body: JSON.stringify({
          content: activeTab.editedContent,
          message: query,
          history: currentFileChats,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "AI could not process chat");
      }

      const data = await response.json();
      
      setChats((prev) => ({
        ...prev,
        [activeTab.filePath]: [
          ...updatedChats,
          { role: "model", content: data.reply },
        ],
      }));
    } catch (err: any) {
      console.error(err);
      setChatError(err.message || "Error receiving chat reply");
    } finally {
      setLoadingChat(false);
    }
  };

  const currentChats = chats[activeTab.filePath] || [];

  return (
    <div className="ai-panel">
      {/* Sidebar Tool-Tab headers */}
      <div className="ai-tab-header">
        <button
          className={`ai-tab-btn ${activeAITab === "summary" ? "active" : ""}`}
          onClick={() => setActiveAITab("summary")}
        >
          <BookOpen size={14} /> Summary
        </button>
        <button
          className={`ai-tab-btn ${activeAITab === "flashcards" ? "active" : ""}`}
          onClick={() => setActiveAITab("flashcards")}
        >
          <BrainCircuit size={14} /> Flashcards
        </button>
        <button
          className={`ai-tab-btn ${activeAITab === "chat" ? "active" : ""}`}
          onClick={() => setActiveAITab("chat")}
        >
          <MessageSquare size={14} /> Chat
        </button>
      </div>

      <div className="ai-panel-content">
        {/* Module 1: AI Summary */}
        {activeAITab === "summary" && (
          <div className="ai-summary-container">
            {summaryHtml ? (
              <>
                <div className="ai-summary-body markdown-view" style={{ fontSize: "14px", padding: "16px" }} dangerouslySetInnerHTML={{ __html: summaryHtml }} />
                <button className="btn-pill" style={{ justifyContent: "center" }} onClick={generateSummary} disabled={loadingSummary}>
                  <RefreshCw size={13} /> Re-generate
                </button>
              </>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "16px", flex: 1 }}>
                <BookOpen size={36} style={{ color: "var(--accent-indigo)", opacity: 0.5 }} />
                <span style={{ fontSize: "13px", color: "var(--text-secondary)", textAlign: "center" }}>
                  Generate a structured markdown summary of "{activeTab.fileName}" instantly.
                </span>
                {summaryError && (
                  <span style={{ fontSize: "12px", color: "var(--accent-rose)", textAlign: "center" }}>{summaryError}</span>
                )}
                <button className="primary-btn" onClick={generateSummary} disabled={loadingSummary}>
                  {loadingSummary ? (
                    <>
                      <Loader2 size={14} className="loading-spinner" /> Summarizing...
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} /> Summarize Note
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Module 2: AI Study Flashcards */}
        {activeAITab === "flashcards" && (
          <div className="ai-flashcards-container">
            {flashcards.length > 0 ? (
              <>
                {/* 3D Flip Card Container */}
                <div
                  className={`flashcard-stage ${cardFlipped ? "flipped" : ""}`}
                  onClick={() => setCardFlipped(!cardFlipped)}
                >
                  <div className="flashcard-inner">
                    <div className="flashcard-face flashcard-front">
                      <div className="flashcard-badge">Question</div>
                      <div className="flashcard-text">{flashcards[currentCardIndex].question}</div>
                      <div style={{ position: "absolute", bottom: "16px", fontSize: "11px", color: "var(--text-muted)" }}>
                        Click to flip and reveal answer
                      </div>
                    </div>
                    <div className="flashcard-face flashcard-back">
                      <div className="flashcard-badge">Answer</div>
                      <div className="flashcard-text">{flashcards[currentCardIndex].answer}</div>
                      <div style={{ position: "absolute", bottom: "16px", fontSize: "11px", color: "var(--text-muted)" }}>
                        Click to flip back
                      </div>
                    </div>
                  </div>
                </div>

                {/* Navigation Bar */}
                <div className="flashcards-nav">
                  <button
                    className="icon-btn"
                    disabled={currentCardIndex === 0}
                    onClick={() => {
                      setCardFlipped(false);
                      setTimeout(() => setCurrentCardIndex((idx) => idx - 1), 150);
                    }}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span style={{ fontSize: "13px" }}>
                    Card {currentCardIndex + 1} of {flashcards.length}
                  </span>
                  <button
                    className="icon-btn"
                    disabled={currentCardIndex === flashcards.length - 1}
                    onClick={() => {
                      setCardFlipped(false);
                      setTimeout(() => setCurrentCardIndex((idx) => idx + 1), 150);
                    }}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>

                <button className="btn-pill" style={{ justifyContent: "center", width: "100%" }} onClick={generateFlashcards} disabled={loadingFlashcards}>
                  <RefreshCw size={13} /> Re-generate Cards
                </button>
              </>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "16px", flex: 1 }}>
                <BrainCircuit size={36} style={{ color: "var(--accent-indigo)", opacity: 0.5 }} />
                <span style={{ fontSize: "13px", color: "var(--text-secondary)", textAlign: "center" }}>
                  Generate study quiz cards to test your knowledge of key concepts in "{activeTab.fileName}".
                </span>
                {flashcardError && (
                  <span style={{ fontSize: "12px", color: "var(--accent-rose)", textAlign: "center" }}>{flashcardError}</span>
                )}
                <button className="primary-btn" onClick={generateFlashcards} disabled={loadingFlashcards}>
                  {loadingFlashcards ? (
                    <>
                      <Loader2 size={14} className="loading-spinner" /> Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} /> Create Flashcards
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Module 3: AI grounding Study Chat */}
        {activeAITab === "chat" && (
          <div className="ai-chat-container">
            {currentChats.length === 0 ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "12px", flex: 1, padding: "20px" }}>
                <MessageSquare size={32} style={{ color: "var(--accent-indigo)", opacity: 0.4 }} />
                <span style={{ fontSize: "13px", color: "var(--text-secondary)", textAlign: "center" }}>
                  Grounded Chat: Ask any questions about "{activeTab.fileName}" and get answers immediately!
                </span>
              </div>
            ) : (
              <div className="ai-chat-history">
                {currentChats.map((msg, index) => (
                  <div key={index} className={`chat-bubble ${msg.role === "user" ? "user" : "ai"}`}>
                    <div
                      style={{ whiteSpace: "pre-wrap", overflowX: "auto" }}
                      dangerouslySetInnerHTML={{ __html: msg.role === "user" ? msg.content : marked.parse(msg.content) }}
                    />
                  </div>
                ))}
                {loadingChat && (
                  <div className="chat-bubble ai" style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--text-muted)" }}>
                    <Loader2 size={14} className="loading-spinner" /> Tutor is thinking...
                  </div>
                )}
                {chatError && (
                  <div style={{ color: "var(--accent-rose)", fontSize: "12px", padding: "4px" }}>{chatError}</div>
                )}
                <div ref={chatBottomRef} />
              </div>
            )}

            <form onSubmit={sendChatMessage} className="ai-chat-input-area">
              <input
                type="text"
                className="text-input"
                placeholder="Ask your tutor something..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={loadingChat}
              />
              <button type="submit" className="icon-btn active" style={{ height: "42px", width: "42px" }} disabled={loadingChat || !inputValue.trim()}>
                <Send size={15} />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
