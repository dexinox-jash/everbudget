/**
 * 🤖 Everbudget AI Chat Component
 * iOS Messages-style chat interface for budget AI assistant
 * 
 * Features:
 * - iMessage-style bubbles
 * - Suggested prompts
 * - Typing indicator
 * - Budget-focused AI responses
 * - Quick action cards
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { useTheme } from '@/theme';
import { 
  X, 
  Send, 
  Mic, 
  TrendingUp, 
  PieChart, 
  Wallet,
  PiggyBank,
  ChevronRight
} from 'lucide-react';

// Message types
interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: number;
  quickActions?: QuickAction[];
  chartData?: ChartData;
}

interface QuickAction {
  label: string;
  action: string;
  icon?: React.ReactNode;
}

interface ChartData {
  type: 'bar' | 'pie' | 'line';
  data: number[];
  labels: string[];
}

// User data interface for AI analysis
interface UserData {
  totalBudget: number;
  totalSpent: number;
  remaining: number;
  categories: Array<{
    name: string;
    budget: number;
    spent: number;
    color: string;
  }>;
  recentTransactions: Array<{
    description: string;
    amount: number;
    date: number;
    type: 'income' | 'expense';
  }>;
}

// Props
interface EverbudgetAIChatProps {
  isOpen: boolean;
  onClose: () => void;
  userData?: UserData;
}

// Suggested prompts
const SUGGESTED_PROMPTS = [
  { label: 'Analyze my spending', icon: <TrendingUp size={14} />, query: 'analyze spending' },
  { label: 'How am I doing?', icon: <Wallet size={14} />, query: 'budget status' },
  { label: 'Suggest savings', icon: <PiggyBank size={14} />, query: 'suggest savings' },
  { label: 'Category breakdown', icon: <PieChart size={14} />, query: 'category breakdown' },
];

// AI Response Logic
const getAIResponse = (input: string, userData?: UserData): { content: string; quickActions?: QuickAction[] } => {
  const lower = input.toLowerCase();

  // Budget analysis
  if (lower.includes('budget') || lower.includes('spending') || lower.includes('analyze')) {
    return analyzeBudget(userData);
  }

  // Category management
  if (lower.includes('category') || lower.includes('categories') || lower.includes('breakdown')) {
    return suggestCategories(userData);
  }

  // Savings recommendations
  if (lower.includes('save') || lower.includes('saving')) {
    return suggestSavings(userData);
  }

  // Budget alerts
  if (lower.includes('alert') || lower.includes('warning')) {
    return checkAlerts(userData);
  }

  // Status check
  if (lower.includes('how am i doing') || lower.includes('status')) {
    return getBudgetStatus(userData);
  }

  // Default response
  return {
    content: "I can help you with:\n\n💰 Budget calculations and analysis\n📊 Spending insights and patterns\n🎯 Financial goal planning\n🏷️ Category management\n⚠️ Budget alerts and warnings\n💡 Savings recommendations\n\nWhat would you like to know about your finances?",
    quickActions: [
      { label: 'View spending analysis', action: 'analyze spending' },
      { label: 'Check budget status', action: 'budget status' },
      { label: 'Get saving tips', action: 'suggest savings' },
    ]
  };
};

// Budget analysis
const analyzeBudget = (userData?: UserData): { content: string; quickActions?: QuickAction[] } => {
  if (!userData) {
    return {
      content: "I'd be happy to analyze your spending! Please connect your budget data first so I can provide personalized insights.",
    };
  }

  const spentPercent = userData.totalBudget > 0 
    ? (userData.totalSpent / userData.totalBudget) * 100 
    : 0;
  const remaining = userData.remaining;
  const daysInMonth = 30;
  const dayOfMonth = new Date().getDate();
  const daysRemaining = daysInMonth - dayOfMonth;
  const dailyBudget = remaining / Math.max(daysRemaining, 1);

  let analysis = `📊 **Spending Analysis**\n\n`;
  analysis += `You've spent **$${userData.totalSpent.toFixed(2)}** of your **$${userData.totalBudget.toFixed(2)}** budget (${spentPercent.toFixed(1)}%)\n\n`;

  if (spentPercent > 90) {
    analysis += `⚠️ You're at **${spentPercent.toFixed(0)}%** of your budget with ${daysRemaining} days remaining. Consider reducing non-essential spending.\n\n`;
  } else if (spentPercent > 75) {
    analysis += `⚡ You're at **${spentPercent.toFixed(0)}%** of your budget. Keep an eye on your spending for the remaining ${daysRemaining} days.\n\n`;
  } else {
    analysis += `✅ You're doing well! You have **$${remaining.toFixed(2)}** left (${(100 - spentPercent).toFixed(1)}% of budget).\n\n`;
  }

  analysis += `💡 You can spend about **$${dailyBudget.toFixed(2)}/day** to stay on track.`;

  // Find top spending category
  const topCategory = [...userData.categories].sort((a, b) => b.spent - a.spent)[0];
  if (topCategory && topCategory.spent > 0) {
    const catPercent = (topCategory.spent / userData.totalSpent) * 100;
    analysis += `\n\n🏷️ Your top spending category is **${topCategory.name}** at **$${topCategory.spent.toFixed(2)}** (${catPercent.toFixed(0)}% of total).`;
  }

  return {
    content: analysis,
    quickActions: [
      { label: 'View categories', action: 'category breakdown' },
      { label: 'Saving suggestions', action: 'suggest savings' },
    ]
  };
};

// Category suggestions
const suggestCategories = (userData?: UserData): { content: string; quickActions?: QuickAction[] } => {
  if (!userData || userData.categories.length === 0) {
    return {
      content: "I don't see any category data yet. Once you add transactions with categories, I can help you analyze your spending patterns and suggest optimizations!",
    };
  }

  let response = `🏷️ **Category Breakdown**\n\n`;
  
  const sortedCategories = [...userData.categories].sort((a, b) => b.spent - a.spent);
  
  sortedCategories.forEach(cat => {
    const percent = (cat.spent / cat.budget) * 100;
    const status = percent > 100 ? '🔴' : percent > 80 ? '🟡' : '🟢';
    response += `${status} **${cat.name}**: $${cat.spent.toFixed(2)} / $${cat.budget.toFixed(2)} (${percent.toFixed(0)}%)\n`;
  });

  // Find over-budget categories
  const overBudget = sortedCategories.filter(c => c.spent > c.budget);
  if (overBudget.length > 0) {
    response += `\n⚠️ **Over Budget:** ${overBudget.map(c => c.name).join(', ')}`;
  }

  return {
    content: response,
    quickActions: [
      { label: 'Adjust budgets', action: 'adjust budgets' },
      { label: 'Spending analysis', action: 'analyze spending' },
    ]
  };
};

// Savings suggestions
const suggestSavings = (userData?: UserData): { content: string; quickActions?: QuickAction[] } => {
  if (!userData) {
    return {
      content: "I'd love to help you save! Connect your budget data and I can analyze your spending patterns to find saving opportunities.",
    };
  }

  let suggestions = `💰 **Savings Recommendations**\n\n`;
  
  const savingsRate = userData.totalBudget > 0
    ? ((userData.totalBudget - userData.totalSpent) / userData.totalBudget) * 100
    : 0;
  
  if (savingsRate >= 20) {
    suggestions += `🌟 Excellent! You're on track to save **${savingsRate.toFixed(0)}%** of your budget this month.\n\n`;
  } else if (savingsRate >= 10) {
    suggestions += `👍 Good progress! You're saving **${savingsRate.toFixed(0)}%** of your budget. Try to reach 20% for better financial health.\n\n`;
  } else {
    suggestions += `💡 Opportunity to save more. Currently at **${savingsRate.toFixed(0)}%** savings rate.\n\n`;
  }

  suggestions += `**Quick Wins:**\n`;
  
  // Check for categories over budget
  const overBudget = userData.categories.filter(c => c.spent > c.budget);
  if (overBudget.length > 0) {
    suggestions += `• Review ${overBudget.length} categor${overBudget.length === 1 ? 'y' : 'ies'} over budget\n`;
  }
  
  // Check spending velocity
  const daysInMonth = 30;
  const dayOfMonth = new Date().getDate();
  const expectedSpend = (userData.totalBudget / daysInMonth) * dayOfMonth;
  if (userData.totalSpent > expectedSpend * 1.1) {
    const daysRemaining = Math.max(daysInMonth - dayOfMonth, 1);
    suggestions += `• Reduce daily spending by $${((userData.totalSpent - expectedSpend) / daysRemaining).toFixed(2)} to stay on track\n`;
  }
  
  suggestions += `• Set up automatic savings for 10% of income\n`;
  suggestions += `• Review subscriptions for unused services\n`;

  return {
    content: suggestions,
    quickActions: [
      { label: 'Set savings goal', action: 'set savings goal' },
      { label: 'Full analysis', action: 'analyze spending' },
    ]
  };
};

// Check alerts
const checkAlerts = (userData?: UserData): { content: string; quickActions?: QuickAction[] } => {
  if (!userData) {
    return {
      content: "No alerts to show. Connect your budget data to receive personalized alerts and warnings.",
    };
  }

  const alerts: string[] = [];
  
  // Check overall budget
  const spentPercent = userData.totalBudget > 0 
    ? (userData.totalSpent / userData.totalBudget) * 100 
    : 0;
  if (spentPercent > 90) {
    alerts.push(`🔴 **Critical**: You've spent ${spentPercent.toFixed(0)}% of your total budget`);
  } else if (spentPercent > 75) {
    alerts.push(`🟡 **Warning**: You've spent ${spentPercent.toFixed(0)}% of your total budget`);
  }
  
  // Check category budgets
  userData.categories.forEach(cat => {
    const catPercent = (cat.spent / cat.budget) * 100;
    if (catPercent > 100) {
      alerts.push(`🔴 **${cat.name}**: Over budget by $${(cat.spent - cat.budget).toFixed(2)}`);
    } else if (catPercent > 90) {
      alerts.push(`🟡 **${cat.name}**: At ${catPercent.toFixed(0)}% of budget`);
    }
  });

  if (alerts.length === 0) {
    return {
      content: `✅ **All Clear!**\n\nNo budget alerts at this time. You're staying within your budget limits. Keep up the good work!`,
      quickActions: [
        { label: 'View spending', action: 'analyze spending' },
        { label: 'Savings tips', action: 'suggest savings' },
      ]
    };
  }

  return {
    content: `⚠️ **Budget Alerts**\n\n${alerts.join('\n\n')}`,
    quickActions: [
      { label: 'View details', action: 'analyze spending' },
      { label: 'Adjust budgets', action: 'adjust budgets' },
    ]
  };
};

// Budget status
const getBudgetStatus = (userData?: UserData): { content: string; quickActions?: QuickAction[] } => {
  if (!userData) {
    return {
      content: "Connect your budget data to see how you're doing!",
    };
  }

  const spentPercent = userData.totalBudget > 0 
    ? (userData.totalSpent / userData.totalBudget) * 100 
    : 0;
  const remaining = userData.remaining;
  const daysRemaining = 30 - new Date().getDate();

  let status = `📊 **Budget Status**\n\n`;
  
  if (spentPercent < 50) {
    status += `🌟 **Great job!** You're under 50% of your budget.\n\n`;
  } else if (spentPercent < 75) {
    status += `👍 **On track!** You're managing your budget well.\n\n`;
  } else if (spentPercent < 90) {
    status += `⚡ **Caution!** You're at ${spentPercent.toFixed(0)}% of budget.\n\n`;
  } else {
    status += `🔴 **Alert!** You're at ${spentPercent.toFixed(0)}% of budget.\n\n`;
  }

  status += `**Spent:** $${userData.totalSpent.toFixed(2)} / $${userData.totalBudget.toFixed(2)}\n`;
  status += `**Remaining:** $${remaining.toFixed(2)}\n`;
  status += `**Days left:** ${daysRemaining}\n`;
  status += `**Daily allowance:** $${(remaining / Math.max(daysRemaining, 1)).toFixed(2)}`;

  return {
    content: status,
    quickActions: [
      { label: 'Full analysis', action: 'analyze spending' },
      { label: 'Category view', action: 'category breakdown' },
    ]
  };
};

// Typing indicator component
const TypingIndicator = () => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      padding: '12px 16px',
      background: '#2C2C2E',
      borderRadius: '18px',
      width: 'fit-content',
    }}
  >
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        style={{
          width: '6px',
          height: '6px',
          background: '#8E8E93',
          borderRadius: '50%',
          animation: `typingBounce 1.4s infinite ease-in-out both`,
          animationDelay: `${i * 0.16}s`,
        }}
      />
    ))}
  </div>
);

// Main component
export default function EverbudgetAIChat({ isOpen, onClose, userData }: EverbudgetAIChatProps) {
  const { theme } = useTheme();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      type: 'ai',
      content: "Hello! I'm your Everbudget AI assistant 🤖\n\nI can help you with budget calculations, spending analysis, savings recommendations, and more.\n\nWhat would you like to know about your finances?",
      timestamp: Date.now(),
      quickActions: [
        { label: 'Analyze spending', action: 'analyze spending' },
        { label: 'Budget status', action: 'budget status' },
        { label: 'Save money', action: 'suggest savings' },
      ]
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Send message handler
  const handleSend = useCallback(() => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: `user_${Date.now()}`,
      type: 'user',
      content: inputValue.trim(),
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI response delay
    setTimeout(() => {
      const response = getAIResponse(userMessage.content, userData);
      const aiMessage: Message = {
        id: `ai_${Date.now()}`,
        type: 'ai',
        content: response.content,
        timestamp: Date.now(),
        quickActions: response.quickActions,
      };
      setMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
    }, 1000 + Math.random() * 500);
  }, [inputValue, userData]);

  // Handle quick action
  const handleQuickAction = useCallback((action: string) => {
    const userMessage: Message = {
      id: `user_${Date.now()}`,
      type: 'user',
      content: action,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    setTimeout(() => {
      const response = getAIResponse(action, userData);
      const aiMessage: Message = {
        id: `ai_${Date.now()}`,
        type: 'ai',
        content: response.content,
        timestamp: Date.now(),
        quickActions: response.quickActions,
      };
      setMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
    }, 800);
  }, [userData]);

  // Handle key press
  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  // Auto-grow textarea
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 100)}px`;
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        display: 'flex',
        flexDirection: 'column',
        background: theme.colors.background,
      }}
    >
      {/* Inject styles */}
      <style>{`
        @keyframes typingBounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.5; }
          40% { transform: scale(1); opacity: 1; }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        .chat-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .chat-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .chat-scrollbar::-webkit-scrollbar-thumb {
          background: ${theme.colors.border};
          border-radius: 2px;
        }
      `}</style>

      {/* Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
          background: `${theme.colors.surface}F0`,
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          borderBottom: `1px solid ${theme.colors.border}`,
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${theme.colors.primary}20 0%, ${theme.colors.primary}40 100%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
            }}
          >
            🤖
          </div>
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: '16px',
                fontWeight: 600,
                color: theme.colors.text,
              }}
            >
              Everbudget AI
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: '12px',
                color: theme.colors.textMuted,
              }}
            >
              Ask about your budget
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            border: 'none',
            background: theme.colors.card,
            color: theme.colors.textSecondary,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          aria-label="Close chat"
        >
          <X size={18} />
        </button>
      </header>

      {/* Suggested Prompts */}
      <div
        style={{
          padding: '12px 16px',
          background: theme.colors.background,
          borderBottom: `1px solid ${theme.colors.border}`,
          overflowX: 'auto',
          display: 'flex',
          gap: '8px',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {SUGGESTED_PROMPTS.map((prompt, index) => (
          <button
            key={index}
            onClick={() => handleQuickAction(prompt.query)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '20px',
              border: `1px solid ${theme.colors.border}`,
              background: theme.colors.card,
              color: theme.colors.text,
              fontSize: '13px',
              fontWeight: 500,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              flexShrink: 0,
            }}
          >
            <span style={{ color: theme.colors.primary }}>{prompt.icon}</span>
            {prompt.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          background: theme.colors.background,
        }}
        className="chat-scrollbar"
      >
        {messages.map((message) => (
          <div
            key={message.id}
            style={{
              display: 'flex',
              flexDirection: message.type === 'user' ? 'row-reverse' : 'row',
              alignItems: 'flex-end',
              gap: '8px',
            }}
          >
            {/* Avatar for AI */}
            {message.type === 'ai' && (
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${theme.colors.primary}30 0%, ${theme.colors.primary}50 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  flexShrink: 0,
                }}
              >
                🤖
              </div>
            )}

            {/* Message bubble */}
            <div
              style={{
                maxWidth: '75%',
                padding: '12px 16px',
                borderRadius: message.type === 'user' 
                  ? '18px 18px 4px 18px' 
                  : '18px 18px 18px 4px',
                background: message.type === 'user' 
                  ? '#0A84FF' 
                  : '#2C2C2E',
                color: message.type === 'user' 
                  ? '#FFFFFF' 
                  : theme.colors.text,
                fontSize: '15px',
                lineHeight: '1.5',
                wordBreak: 'break-word',
                whiteSpace: 'pre-wrap',
              }}
            >
              {message.content}

              {/* Quick actions */}
              {message.quickActions && message.quickActions.length > 0 && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    marginTop: '12px',
                    paddingTop: '12px',
                    borderTop: `1px solid ${message.type === 'user' ? 'rgba(255,255,255,0.2)' : theme.colors.border}`,
                  }}
                >
                  {message.quickActions.map((action, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleQuickAction(action.action)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: `1px solid ${message.type === 'user' ? 'rgba(255,255,255,0.3)' : theme.colors.border}`,
                        background: message.type === 'user' 
                          ? 'rgba(255,255,255,0.15)' 
                          : theme.colors.card,
                        color: message.type === 'user' ? '#FFFFFF' : theme.colors.text,
                        fontSize: '13px',
                        fontWeight: 500,
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {action.label}
                      <ChevronRight size={14} style={{ opacity: 0.6 }} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '8px',
            }}
          >
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${theme.colors.primary}30 0%, ${theme.colors.primary}50 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
              }}
            >
              🤖
            </div>
            <TypingIndicator />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div
        style={{
          padding: '12px 16px',
          paddingBottom: 'max(12px, env(safe-area-inset-bottom, 12px))',
          background: theme.colors.surface,
          borderTop: `1px solid ${theme.colors.border}`,
          display: 'flex',
          alignItems: 'flex-end',
          gap: '10px',
        }}
      >
        {/* Microphone button */}
        <button
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            border: 'none',
            background: theme.colors.card,
            color: theme.colors.textSecondary,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
          aria-label="Voice input"
        >
          <Mic size={18} />
        </button>

        {/* Text input */}
        <div
          style={{
            flex: 1,
            background: theme.colors.card,
            borderRadius: '20px',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            border: `1px solid ${theme.colors.border}`,
          }}
        >
          <textarea
            ref={inputRef}
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyPress}
            placeholder="Ask about your budget..."
            rows={1}
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              color: theme.colors.text,
              fontSize: '15px',
              lineHeight: '1.4',
              resize: 'none',
              outline: 'none',
              fontFamily: 'inherit',
              maxHeight: '100px',
            }}
          />
        </div>

        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={!inputValue.trim() || isTyping}
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            border: 'none',
            background: inputValue.trim() && !isTyping ? '#0A84FF' : theme.colors.card,
            color: inputValue.trim() && !isTyping ? '#FFFFFF' : theme.colors.textMuted,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: inputValue.trim() && !isTyping ? 'pointer' : 'not-allowed',
            flexShrink: 0,
            transition: 'all 0.2s ease',
          }}
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}

// Export types for external use
export type { EverbudgetAIChatProps, UserData, Message };
