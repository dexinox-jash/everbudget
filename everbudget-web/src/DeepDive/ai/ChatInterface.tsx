/**
 * ============================================
 * CHAT INTERFACE - Bottom Sheet Chat
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * A bottom sheet style chat interface with drag-to-dismiss,
 * spring animations, and contextual suggestions.
 * 
 * @module ChatInterface
 * @requires framer-motion
 * @requires lucide-react
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useAnimation,
  useMotionValue,
  useTransform,
  PanInfo,
  Variants,
} from 'framer-motion';
import {
  Send,
  X,
  ChevronDown,
  Sparkles,
  User,
  Bot,
  MoreHorizontal,
} from 'lucide-react';
import { colors, spacing, borderRadius, shadows } from '../design-system/tokens';

// ============================================
// TYPES & INTERFACES
// ============================================

export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  status?: 'sending' | 'sent' | 'error';
  actions?: MessageAction[];
}

export interface MessageAction {
  id: string;
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'destructive';
}

export interface Suggestion {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
}

export interface ChatInterfaceProps {
  /** Whether the chat is open */
  isOpen: boolean;
  /** Callback when chat should close */
  onClose: () => void;
  /** Array of messages to display */
  messages: Message[];
  /** Callback when user sends a message */
  onSend: (message: string) => void;
  /** Suggestions to show above input */
  suggestions?: Suggestion[];
  /** Whether AI is typing */
  isTyping?: boolean;
  /** Custom placeholder text */
  placeholder?: string;
  /** Custom className */
  className?: string;
  /** Header title */
  title?: string;
  /** Disable drag to dismiss */
  disableDrag?: boolean;
  /** Callback when drag starts */
  onDragStart?: () => void;
  /** Callback when drag ends */
  onDragEnd?: (dismissed: boolean) => void;
}

// ============================================
// ANIMATION CONFIGURATIONS
// ============================================

/** Chat slide up animation */
const sheetVariants: Variants = {
  hidden: {
    y: '100%',
    opacity: 0,
  },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
      mass: 0.8,
    },
  },
  exit: {
    y: '100%',
    opacity: 0,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 35,
    },
  },
};

/** Backdrop fade animation */
const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

/** Message bubble animation */
const messageVariants: Variants = {
  hidden: (sender: 'user' | 'ai') => ({
    opacity: 0,
    y: 20,
    x: sender === 'user' ? 20 : -20,
    scale: 0.95,
  }),
  visible: {
    opacity: 1,
    y: 0,
    x: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 30,
    },
  },
};

/** Typing indicator animation */
const typingDotVariants: Variants = {
  animate: {
    y: [0, -6, 0],
    transition: {
      duration: 0.6,
      ease: 'easeInOut',
      repeat: Infinity,
    },
  },
};

/** Suggestion chip animation */
const suggestionVariants: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.9 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: i * 0.05,
      type: 'spring',
      stiffness: 400,
      damping: 25,
    },
  }),
  exit: {
    opacity: 0,
    scale: 0.9,
    transition: { duration: 0.15 },
  },
};

/** Drag configuration */
const DRAG_THRESHOLD = 100;
const DRAG_VELOCITY = 500;

// ============================================
// SUB-COMPONENTS
// ============================================

/**
 * Typing Indicator - Animated dots showing AI is typing
 */
const TypingIndicator: React.FC = () => (
  <motion.div
    className="flex items-center gap-1 px-4 py-3 rounded-2xl"
    style={{
      background: colors.glass[200],
      borderRadius: borderRadius.xl,
      width: 'fit-content',
    }}
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.9 }}
  >
    {[0, 1, 2].map((i) => (
      <motion.div
        key={i}
        className="w-2 h-2 rounded-full"
        style={{ background: colors.text.tertiary }}
        variants={typingDotVariants}
        animate="animate"
        transition={{ delay: i * 0.15 }}
      />
    ))}
  </motion.div>
);

/**
 * Message Bubble - Individual chat message
 */
const MessageBubble: React.FC<{ message: Message }> = ({ message }) => {
  const isUser = message.sender === 'user';

  return (
    <motion.div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
      variants={messageVariants}
      initial="hidden"
      animate="visible"
      custom={message.sender}
      layout
    >
      <div className={`flex items-end gap-2 max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
          style={{
            background: isUser ? colors.glass[200] : `linear-gradient(135deg, ${colors.primary.cyan}40, ${colors.primary.blue}40)`,
          }}
        >
          {isUser ? (
            <User size={16} color={colors.text.secondary} />
          ) : (
            <Bot size={16} color={colors.primary.cyan} />
          )}
        </div>

        {/* Message content */}
        <div className="flex flex-col gap-1">
          <div
            className={`px-4 py-3 rounded-2xl ${isUser ? 'rounded-br-md' : 'rounded-bl-md'}`}
            style={{
              background: isUser
                ? `linear-gradient(135deg, ${colors.primary.cyan}, ${colors.primary.blue})`
                : colors.glass[200],
              color: isUser ? colors.text.inverse : colors.text.primary,
            }}
          >
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
          </div>

          {/* Timestamp */}
          <span
            className="text-xs px-1"
            style={{ color: colors.text.tertiary }}
          >
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>

          {/* Message actions */}
          {message.actions && message.actions.length > 0 && (
            <div className="flex gap-2 mt-2">
              {message.actions.map((action) => (
                <button
                  key={action.id}
                  onClick={action.onClick}
                  className="px-3 py-1.5 text-xs font-medium rounded-full transition-all hover:scale-105 active:scale-95"
                  style={{
                    background: action.variant === 'primary' ? colors.primary.cyan : colors.glass[200],
                    color: action.variant === 'primary' ? colors.text.inverse : colors.text.primary,
                  }}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

/**
 * Suggestion Chips - Contextual action suggestions
 */
const SuggestionChips: React.FC<{
  suggestions: Suggestion[];
  onSuggestionClick: (suggestion: Suggestion) => void;
}> = ({ suggestions, onSuggestionClick }) => (
  <motion.div
    className="flex gap-2 overflow-x-auto pb-2 px-4 hide-scrollbar"
    initial="hidden"
    animate="visible"
    exit="exit"
  >
    {suggestions.map((suggestion, i) => (
      <motion.button
        key={suggestion.id}
        variants={suggestionVariants}
        custom={i}
        onClick={() => onSuggestionClick(suggestion)}
        className="flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all hover:scale-105 active:scale-95"
        style={{
          background: colors.glass[200],
          border: `1px solid ${colors.glass.border}`,
          color: colors.text.primary,
        }}
        whileHover={{ backgroundColor: colors.glass[300] }}
        whileTap={{ scale: 0.95 }}
      >
        {suggestion.icon}
        <span className="text-sm">{suggestion.label}</span>
      </motion.button>
    ))}
  </motion.div>
);

// ============================================
// MAIN COMPONENT
// ============================================

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  isOpen,
  onClose,
  messages,
  onSend,
  suggestions = [],
  isTyping = false,
  placeholder = 'Ask Eve anything...',
  className = '',
  title = 'Eve - Your AI Assistant',
  disableDrag = false,
  onDragStart,
  onDragEnd,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const controls = useAnimation();
  const y = useMotionValue(0);
  const opacity = useTransform(y, [0, 300], [1, 0]);
  const scale = useTransform(y, [0, 300], [1, 0.95]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  // Handle send message
  const handleSend = useCallback(() => {
    const trimmed = inputValue.trim();
    if (trimmed) {
      onSend(trimmed);
      setInputValue('');
      setShowSuggestions(false);
      
      // Haptic feedback
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(10);
      }
    }
  }, [inputValue, onSend]);

  // Handle suggestion click
  const handleSuggestionClick = useCallback((suggestion: Suggestion) => {
    suggestion.onClick();
    setShowSuggestions(false);
  }, []);

  // Handle drag end
  const handleDragEnd = useCallback(
    (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const shouldDismiss =
        info.offset.y > DRAG_THRESHOLD || info.velocity.y > DRAG_VELOCITY;

      if (shouldDismiss) {
        controls.start('exit').then(() => {
          onClose();
        });
      } else {
        controls.start('visible');
      }

      onDragEnd?.(shouldDismiss);
    },
    [controls, onClose, onDragEnd]
  );

  // Handle key press
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
      if (e.key === 'Escape') {
        onClose();
      }
    },
    [handleSend, onClose]
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-40"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Chat Sheet */}
          <motion.div
            className={`fixed bottom-0 left-0 right-0 z-50 ${className}`}
            style={{
              height: '80vh',
              maxHeight: '800px',
              borderRadius: `${borderRadius['2xl']} ${borderRadius['2xl']} 0 0`,
              background: colors.surface,
              boxShadow: shadows.glassLg,
              y,
              opacity,
              scale,
            }}
            variants={sheetVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            drag={disableDrag ? false : 'y'}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.2}
            onDragStart={onDragStart}
            onDragEnd={handleDragEnd}
            role="dialog"
            aria-modal="true"
            aria-label="Chat with Eve"
          >
            {/* Drag Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div
                className="w-12 h-1.5 rounded-full cursor-grab active:cursor-grabbing"
                style={{ background: colors.glass[300] }}
              />
            </div>

            {/* Header */}
            <div
              className="flex items-center justify-between px-4 pb-4 border-b"
              style={{ borderColor: colors.glass.border }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{
                    background: `linear-gradient(135deg, ${colors.primary.cyan}40, ${colors.primary.blue}40)`,
                  }}
                >
                  <Sparkles size={20} color={colors.primary.cyan} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">{title}</h2>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        background: isTyping ? colors.primary.cyan : colors.income.mint,
                        animation: isTyping ? 'pulse 1s infinite' : 'none',
                      }}
                    />
                    <span className="text-xs" style={{ color: colors.text.tertiary }}>
                      {isTyping ? 'Typing...' : 'Online'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={onClose}
                  className="p-2 rounded-full transition-colors hover:bg-white/10"
                  aria-label="Close chat"
                >
                  <ChevronDown size={20} color={colors.text.secondary} />
                </button>
                <button
                  onClick={onClose}
                  className="p-2 rounded-full transition-colors hover:bg-white/10"
                  aria-label="Close chat"
                >
                  <X size={20} color={colors.text.secondary} />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div
              className="flex-1 overflow-y-auto px-4 py-4 hide-scrollbar"
              style={{ height: 'calc(80vh - 200px)', maxHeight: '600px' }}
              role="log"
              aria-live="polite"
              aria-atomic="false"
            >
              {messages.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center h-full text-center"
                >
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                    style={{
                      background: `linear-gradient(135deg, ${colors.primary.cyan}20, ${colors.primary.blue}20)`,
                    }}
                  >
                    <Sparkles size={32} color={colors.primary.cyan} />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    How can I help you today?
                  </h3>
                  <p className="text-sm max-w-xs" style={{ color: colors.text.tertiary }}>
                    Ask me about your spending, budgets, or financial goals. I'm here to help!
                  </p>
                </motion.div>
              ) : (
                <>
                  {messages.map((message) => (
                    <MessageBubble key={message.id} message={message} />
                  ))}
                  
                  {/* Typing indicator */}
                  <AnimatePresence>
                    {isTyping && (
                      <motion.div
                        className="flex justify-start mb-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <div className="flex items-end gap-2">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center"
                            style={{
                              background: `linear-gradient(135deg, ${colors.primary.cyan}40, ${colors.primary.blue}40)`,
                            }}
                          >
                            <Bot size={16} color={colors.primary.cyan} />
                          </div>
                          <TypingIndicator />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div
              className="px-4 py-4 border-t"
              style={{
                borderColor: colors.glass.border,
                background: colors.elevated,
              }}
            >
              {/* Suggestions */}
              <AnimatePresence>
                {showSuggestions && suggestions.length > 0 && (
                  <div className="mb-3">
                    <SuggestionChips
                      suggestions={suggestions}
                      onSuggestionClick={handleSuggestionClick}
                    />
                  </div>
                )}
              </AnimatePresence>

              {/* Input Field */}
              <div className="flex items-end gap-2">
                <div className="flex-1 relative">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    className="w-full px-4 py-3 pr-10 rounded-2xl text-sm outline-none transition-all"
                    style={{
                      background: colors.glass[200],
                      border: `1px solid ${colors.glass.border}`,
                      color: colors.text.primary,
                    }}
                    aria-label="Message input"
                  />
                  {inputValue && (
                    <button
                      onClick={() => setInputValue('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-white/10"
                      aria-label="Clear input"
                    >
                      <X size={14} color={colors.text.tertiary} />
                    </button>
                  )}
                </div>

                <motion.button
                  onClick={handleSend}
                  disabled={!inputValue.trim()}
                  className="p-3 rounded-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    background: inputValue.trim()
                      ? `linear-gradient(135deg, ${colors.primary.cyan}, ${colors.primary.blue})`
                      : colors.glass[200],
                    color: inputValue.trim() ? colors.text.inverse : colors.text.tertiary,
                  }}
                  whileHover={inputValue.trim() ? { scale: 1.05 } : {}}
                  whileTap={inputValue.trim() ? { scale: 0.95 } : {}}
                  aria-label="Send message"
                >
                  <Send size={20} />
                </motion.button>
              </div>

              {/* Footer hint */}
              <p
                className="text-center text-xs mt-3"
                style={{ color: colors.text.tertiary }}
              >
                Press Enter to send • Escape to close
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// ============================================
// DISPLAY NAME
// ============================================

ChatInterface.displayName = 'ChatInterface';

export default ChatInterface;
