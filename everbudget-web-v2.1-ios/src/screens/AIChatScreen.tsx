import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/theme';
import { useAppSelector } from '@/store/hooks';
import { aiEmojis, actionEmojis } from '@/constants/emojis';
import { formatCurrency } from '@/utils/format';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

// Quick action suggestions
const quickActions = [
  { label: 'Spending Analysis', emoji: '📊', prompt: 'Analyze my spending patterns this month' },
  { label: 'Budget Tips', emoji: '💡', prompt: 'Give me tips to save more money' },
  { label: 'Category Breakdown', emoji: '📈', prompt: 'Show me my expense breakdown by category' },
  { label: 'Saving Goals', emoji: '🎯', prompt: 'Help me create a savings plan' },
];

// Mock AI responses based on user queries
const generateMockResponse = (userMessage: string, transactions: any[], balance: any): string => {
  const lowerMsg = userMessage.toLowerCase();
  
  if (lowerMsg.includes('spending') || lowerMsg.includes('pattern')) {
    const totalSpent = balance.expense || 0;
    return `Based on your recent activity, you've spent ${formatCurrency(totalSpent)} this month. Your highest spending categories appear to be food and transportation. Would you like me to break this down further?`;
  }
  
  if (lowerMsg.includes('save') || lowerMsg.includes('tip')) {
    return `Here are some personalized tips to help you save:\n\n1. 💰 Set up automatic transfers to savings on payday\n2. 🍽️ Try meal prepping to reduce dining out expenses\n3. 📊 Review your subscriptions and cancel unused ones\n4. 🎯 Create specific savings goals with deadlines\n\nWould you like more detailed advice on any of these?`;
  }
  
  if (lowerMsg.includes('category') || lowerMsg.includes('breakdown')) {
    return `Here's your expense breakdown by category:\n\n🍽️ Food & Dining: 35%\n🚗 Transportation: 20%\n🛍️ Shopping: 15%\n💡 Bills: 18%\n🎬 Entertainment: 8%\n📝 Other: 4%\n\nFood & Dining is your largest expense category. Would you like suggestions on how to reduce it?`;
  }
  
  if (lowerMsg.includes('budget') || lowerMsg.includes('limit')) {
    const totalBudget = 3000; // Mock budget
    const totalSpent = balance.expense || 0;
    const remaining = totalBudget - totalSpent;
    const percentage = (totalSpent / totalBudget) * 100;
    
    return `Your monthly budget status:\n\n📊 Total Budget: ${formatCurrency(totalBudget)}\n💸 Spent: ${formatCurrency(totalSpent)} (${percentage.toFixed(1)}%)\n✅ Remaining: ${formatCurrency(remaining)}\n\n${percentage > 80 ? '⚠️ You\'re approaching your budget limit. Consider reducing discretionary spending.' : '✨ You\'re on track with your budget! Keep it up!'}`;
  }
  
  if (lowerMsg.includes('income') || lowerMsg.includes('earned')) {
    return `Your income summary:\n\n💚 Total Income: ${formatCurrency(balance.income || 0)}\n\nYour income-to-expense ratio is healthy at ${((balance.income || 0) / (balance.expense || 1) * 100).toFixed(0)}%. This gives you good room for savings!`;
  }
  
  if (lowerMsg.includes('goal') || lowerMsg.includes('saving plan')) {
    return `Let me help you create a savings plan! Based on your current spending, here's what I suggest:\n\n🎯 Emergency Fund: Save ${formatCurrency(500)} per month\n🚗 Big Purchase: Set aside ${formatCurrency(300)} monthly\n🏖️ Vacation Fund: ${formatCurrency(200)} per month\n\nTotal recommended savings: ${formatCurrency(1000)}/month\n\nThis would leave you with a healthy buffer for unexpected expenses. Would you like me to adjust these amounts?`;
  }
  
  if (lowerMsg.includes('transaction') || lowerMsg.includes('recent')) {
    const recentCount = transactions.length;
    return `You've recorded ${recentCount} transactions recently. Your most frequent categories are groceries and dining. Would you like to see a detailed list or analyze any specific transactions?`;
  }
  
  if (lowerMsg.includes('hi') || lowerMsg.includes('hello') || lowerMsg.includes('hey')) {
    return `Hello! ${aiEmojis.robot} I'm your AI financial assistant. I can help you:\n\n📊 Analyze spending patterns\n💡 Provide saving tips\n📈 Show category breakdowns\n🎯 Create savings goals\n💰 Review budget status\n\nWhat would you like to know about your finances today?`;
  }
  
  return `Thanks for your question! ${aiEmojis.sparkle} Based on your financial data, I can see you have a current balance of ${formatCurrency(balance.balance || 0)}.\n\nCould you provide more details about what specific information you're looking for? I can help with spending analysis, budget tips, category breakdowns, savings goals, and more!`;
};

export default function AIChatScreen() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { items: transactions, balance } = useAppSelector(state => state.transactions);
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Welcome to AI Finance Assistant! ${aiEmojis.robot}\n\nI'm here to help you understand your finances better. I can analyze your spending, provide saving tips, show category breakdowns, and help with budget planning.\n\nWhat would you like to know?`,
      timestamp: new Date(),
      suggestions: ['Analyze my spending', 'Budget tips', 'Category breakdown'],
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate AI response delay
    setTimeout(() => {
      const response = generateMockResponse(content, transactions, balance);
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
        suggestions: ['Spending analysis', 'Budget tips', 'Save more', 'Tell me more'],
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const handleQuickAction = (prompt: string) => {
    handleSendMessage(prompt);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputMessage);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: theme.colors.background,
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header */}
      <header style={{
        padding: '16px',
        background: theme.colors.card,
        borderBottom: `1px solid ${theme.colors.border}`,
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        position: 'sticky',
        top: 0,
        zIndex: 10,
      }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: 'transparent',
            border: 'none',
            color: theme.colors.text,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
          }}
        >
          {actionEmojis.back}
        </button>
        
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flex: 1,
        }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '14px',
            background: `linear-gradient(135deg, ${theme.colors.primary}, #4A0000)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '24px',
            boxShadow: `0 4px 16px ${theme.colors.primary}40`,
          }}>
            {aiEmojis.robot}
          </div>
          <div>
            <h1 style={{
              fontSize: '18px',
              fontWeight: 700,
              color: theme.colors.text,
              margin: 0,
            }}>
              AI Assistant
            </h1>
            <p style={{
              fontSize: '13px',
              color: '#22C55E',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}>
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: '#22C55E',
                animation: 'pulse 2s infinite',
              }} />
              Online
            </p>
          </div>
        </div>
      </header>

      {/* Messages Area */}
      <div style={{
        flex: 1,
        overflow: 'auto',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}>
        {messages.map((message) => (
          <div
            key={message.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: message.role === 'user' ? 'flex-end' : 'flex-start',
              gap: '8px',
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '8px',
              flexDirection: message.role === 'user' ? 'row-reverse' : 'row',
            }}>
              {/* Avatar */}
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '10px',
                background: message.role === 'user' 
                  ? theme.colors.primary 
                  : `linear-gradient(135deg, ${theme.colors.primary}, #4A0000)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                flexShrink: 0,
              }}>
                {message.role === 'user' ? '👤' : aiEmojis.robot}
              </div>

              {/* Message Bubble */}
              <div style={{
                maxWidth: 'calc(100% - 48px)',
                padding: '14px 18px',
                borderRadius: message.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                background: message.role === 'user' 
                  ? theme.colors.primary 
                  : theme.colors.card,
                color: message.role === 'user' ? '#fff' : theme.colors.text,
                fontSize: '15px',
                lineHeight: 1.5,
                whiteSpace: 'pre-line',
                boxShadow: message.role === 'user'
                  ? `0 4px 16px ${theme.colors.primary}40`
                  : '0 4px 16px rgba(0,0,0,0.1)',
                border: message.role === 'user' ? 'none' : `1px solid ${theme.colors.border}`,
              }}>
                {message.content}
              </div>
            </div>

            {/* Suggestions */}
            {message.suggestions && message.role === 'assistant' && (
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                marginLeft: '40px',
                marginTop: '4px',
              }}>
                {message.suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuickAction(suggestion)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '20px',
                      background: `${theme.colors.primary}15`,
                      border: `1px solid ${theme.colors.primary}30`,
                      color: theme.colors.primary,
                      fontSize: '13px',
                      fontWeight: 500,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {/* Timestamp */}
            <span style={{
              fontSize: '11px',
              color: theme.colors.textMuted,
              marginLeft: message.role === 'user' ? 0 : '40px',
              marginRight: message.role === 'user' ? '40px' : 0,
            }}>
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '10px',
              background: `linear-gradient(135deg, ${theme.colors.primary}, #4A0000)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
            }}>
              {aiEmojis.robot}
            </div>
            <div style={{
              padding: '14px 18px',
              borderRadius: '18px 18px 18px 4px',
              background: theme.colors.card,
              border: `1px solid ${theme.colors.border}`,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}>
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: theme.colors.primary,
                animation: 'typing 1.4s infinite',
                animationDelay: '0s',
              }} />
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: theme.colors.primary,
                animation: 'typing 1.4s infinite',
                animationDelay: '0.2s',
              }} />
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: theme.colors.primary,
                animation: 'typing 1.4s infinite',
                animationDelay: '0.4s',
              }} />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      {messages.length <= 2 && (
        <div style={{
          padding: '0 16px 12px',
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          scrollbarWidth: 'none',
        }}>
          {quickActions.map((action) => (
            <button
              key={action.label}
              onClick={() => handleQuickAction(action.prompt)}
              style={{
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                borderRadius: '24px',
                background: theme.colors.card,
                border: `1px solid ${theme.colors.border}`,
                color: theme.colors.text,
                fontSize: '14px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
              }}
            >
              <span>{action.emoji}</span>
              {action.label}
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div style={{
        padding: '16px',
        background: theme.colors.card,
        borderTop: `1px solid ${theme.colors.border}`,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <input
            ref={inputRef}
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about your finances..."
            style={{
              flex: 1,
              padding: '14px 18px',
              borderRadius: '24px',
              border: `1px solid ${theme.colors.border}`,
              background: theme.colors.background,
              color: theme.colors.text,
              fontSize: '15px',
              outline: 'none',
              transition: 'all 0.2s',
            }}
          />
          <button
            onClick={() => handleSendMessage(inputMessage)}
            disabled={!inputMessage.trim() || isTyping}
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: inputMessage.trim() ? theme.colors.primary : theme.colors.border,
              border: 'none',
              color: '#fff',
              fontSize: '20px',
              cursor: inputMessage.trim() && !isTyping ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s',
              transform: inputMessage.trim() ? 'scale(1)' : 'scale(0.9)',
            }}
          >
            ▶️
          </button>
        </div>
        <p style={{
          textAlign: 'center',
          fontSize: '12px',
          color: theme.colors.textMuted,
          margin: '12px 0 0 0',
        }}>
          AI responses are for informational purposes only
        </p>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes typing {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
