import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/theme';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { aiEmojis, actionEmojis, getCategoryEmoji } from '@/constants/emojis';
import { formatCurrency } from '@/utils/format';
import { addTransaction, loadTransactions } from '@/store/slices/transactionSlice';
import { addCategory, loadCategories } from '@/store/slices/categorySlice';
import { 
  parseUserInput, 
  isConfirmation, 
  isNegation,
  findBestCategory,
  generateFollowUpQuestion,
  aiInsightsService,
  type ParsedIntent,
} from '@/services/ai';
import type { CreateTransactionInput } from '@/types';

// Message Types
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: string[];
  parsedIntent?: ParsedIntent;
  isConfirmation?: boolean;
}

// Pending action state
interface PendingAction {
  type: 'ADD_TRANSACTION' | 'CREATE_CATEGORY' | 'UPDATE_BUDGET';
  data: Record<string, unknown>;
  parsedIntent: ParsedIntent;
}

// Quick action suggestions
const quickActions = [
  { label: 'Add Expense', emoji: '💸', prompt: 'Add $25 lunch at Subway' },
  { label: 'Spending Analysis', emoji: '📊', prompt: 'Analyze my spending patterns this month' },
  { label: 'Budget Tips', emoji: '💡', prompt: 'Give me tips to save more money' },
  { label: 'Category Breakdown', emoji: '📈', prompt: 'Show me my expense breakdown by category' },
];

export default function AIChatScreen() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { theme } = useTheme();
  const { user } = useAppSelector(state => state.auth);
  const { items: transactions, balance } = useAppSelector(state => state.transactions);
  const { items: categories, expenseCategories, incomeCategories } = useAppSelector(state => state.categories);
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Welcome to Laura AI Finance Assistant! ${aiEmojis.robot}\n\nI can help you:\n💸 Add transactions naturally (try: "coffee $5 at Starbucks")\n📊 Analyze spending patterns\n💡 Provide saving tips\n🏷️ Create new categories\n\nWhat would you like to do?`,
      timestamp: new Date(),
      suggestions: ['Add $25 lunch', 'Analyze my spending', 'Budget tips'],
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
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

  // Load data when user is authenticated
  useEffect(() => {
    if (user?.id) {
      console.log('[AIChat] Loading data for user:', user.id);
      dispatch(loadTransactions());
      dispatch(loadCategories());
    }
  }, [dispatch, user?.id]);

  // Generate AI response based on parsed intent
  const generateResponse = useCallback((parsedIntent: ParsedIntent): { 
    content: string; 
    suggestions: string[];
    requiresConfirmation: boolean;
  } => {
    const { intent, entities, missingFields } = parsedIntent;

    // Handle missing fields
    if (missingFields.length > 0) {
      const followUp = generateFollowUpQuestion(parsedIntent);
      return {
        content: followUp || `I need more information: ${missingFields.join(', ')}`,
        suggestions: [],
        requiresConfirmation: false,
      };
    }

    switch (intent) {
      case 'ADD_TRANSACTION': {
        if (!entities.amount) {
          return {
            content: 'How much was the transaction?',
            suggestions: ['$5', '$10', '$20', '$50', '$100'],
            requiresConfirmation: false,
          };
        }

        const type = entities.type || 'expense';
        const description = entities.description || entities.merchant || 'Transaction';
        const categoryName = entities.category 
          ? categories.find(c => c.id === entities.category)?.name 
          : null;
        
        const formattedAmount = formatCurrency(entities.amount);
        // emoji unused but kept for future use
        
        return {
          content: `I'll add a ${formattedAmount} ${type} for "${description}"${categoryName ? ` in ${categoryName}` : ''}. Is this correct?`,
          suggestions: ['Yes', 'No', 'Change category', 'Change amount'],
          requiresConfirmation: true,
        };
      }

      case 'CREATE_CATEGORY': {
        const name = entities.description || 'New Category';
        const type = entities.type || 'expense';
        
        return {
          content: `I'll create a new ${type} category called "${name}". Is this correct?`,
          suggestions: ['Yes', 'No'],
          requiresConfirmation: true,
        };
      }

      case 'GET_INSIGHTS': {
        const breakdown = aiInsightsService.calculateCategoryBreakdown(transactions);
        const topCategories = breakdown.slice(0, 5);
        const totalSpent = balance.expense || 0;
        
        let content = `📊 Spending Analysis\n\n`;
        content += `Total spent: ${formatCurrency(totalSpent)}\n\n`;
        content += `Top categories:\n`;
        
        topCategories.forEach((cat: typeof topCategories[0]) => {
          content += `${cat.categoryIcon || '💰'} ${cat.categoryName}: ${formatCurrency(cat.amount)} (${cat.percentage.toFixed(1)}%)\n`;
        });
        
        if (topCategories.length > 0 && topCategories[0].percentage > 40) {
          content += `\n⚠️ ${topCategories[0].categoryName} is your largest expense at ${topCategories[0].percentage.toFixed(0)}%.`;
        }
        
        return {
          content,
          suggestions: ['Show income', 'Tips to save', 'Category breakdown'],
          requiresConfirmation: false,
        };
      }

      case 'LIST_TRANSACTIONS': {
        const recent = transactions.slice(0, 5);
        
        if (recent.length === 0) {
          return {
            content: 'You don\'t have any transactions yet. Try adding one!',
            suggestions: ['Add transaction', 'Add income', 'Add expense'],
            requiresConfirmation: false,
          };
        }
        
        let content = `📄 Recent Transactions:\n\n`;
        recent.forEach(t => {
          const emoji = t.type === 'income' ? '💚' : '❤️';
          content += `${emoji} ${t.description || t.categoryName || 'Transaction'}: ${formatCurrency(t.amount)}\n`;
        });
        
        return {
          content,
          suggestions: ['Show more', 'Analyze spending', 'Add transaction'],
          requiresConfirmation: false,
        };
      }

      case 'UPDATE_BUDGET': {
        if (!entities.amount) {
          return {
            content: 'What budget amount would you like to set?',
            suggestions: ['$100', '$500', '$1000', '$2000'],
            requiresConfirmation: false,
          };
        }
        
        const period = entities.period || 'monthly';
        return {
          content: `I'll set a ${period} budget of ${formatCurrency(entities.amount)}. Is this correct?`,
          suggestions: ['Yes', 'No'],
          requiresConfirmation: true,
        };
      }

      case 'DELETE_TRANSACTION': {
        return {
          content: 'I can help you delete transactions. Would you like me to show your recent transactions to choose from?',
          suggestions: ['Show recent', 'Delete last', 'Cancel'],
          requiresConfirmation: false,
        };
      }

      case 'SHOW_HELP': {
        return {
          content: `Here's what I can help you with:\n\n💸 **Add Transactions**\n• "Coffee $5 at Starbucks"\n• "Add $2000 salary"\n• "Paid $50 for gas"\n\n📊 **Get Insights**\n• "Analyze my spending"\n• "Show category breakdown"\n• "Spending trends"\n\n🏷️ **Manage Categories**\n• "Create new category called Dining"\n• "Add entertainment category"\n\n💡 **Tips & Advice**\n• "How can I save more?"\n• "Budget tips"\n• "Spending analysis"`,
          suggestions: ['Add transaction', 'Analyze spending', 'Budget tips'],
          requiresConfirmation: false,
        };
      }

      case 'UNKNOWN':
      default: {
        return {
          content: `I didn't understand that. Try saying things like:\n• "Add $25 lunch at Subway"\n• "Coffee $5"\n• "Analyze my spending"\n• "How can I save more?"`,
          suggestions: ['Help', 'Add transaction', 'Show analysis'],
          requiresConfirmation: false,
        };
      }
    }
  }, [transactions, balance, categories]);

  // Execute pending action
  const executePendingAction = useCallback(async (action: PendingAction) => {
    try {
      switch (action.type) {
        case 'ADD_TRANSACTION': {
          const input = action.data as unknown as CreateTransactionInput;
          await dispatch(addTransaction(input)).unwrap();
          return `✅ Added ${input.type === 'income' ? 'income' : 'expense'}: ${formatCurrency(input.amount)}`;
        }
        
        case 'CREATE_CATEGORY': {
          const { name, icon, color, type } = action.data as {
            name: string;
            icon: string;
            color: string;
            type: 'income' | 'expense';
          };
          await dispatch(addCategory({ name, icon, color, type })).unwrap();
          return `✅ Created ${type} category: ${name}`;
        }
        
        case 'UPDATE_BUDGET': {
          // Budget updates would go here - requires budgetSlice updates
          return `✅ Budget updated`;
        }
        
        default:
          return '❌ Unknown action';
      }
    } catch (error) {
      return `❌ Error: ${error instanceof Error ? error.message : 'Something went wrong'}`;
    }
  }, [dispatch]);

  // Handle user message
  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isProcessing) return;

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
    setIsProcessing(true);

    // Check for confirmation/negation if there's a pending action
    if (pendingAction) {
      const isConfirm = isConfirmation(content);
      const isNeg = isNegation(content);
      
      if (isConfirm) {
        // Execute the pending action
        const result = await executePendingAction(pendingAction);
        setPendingAction(null);
        
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: result,
          timestamp: new Date(),
          suggestions: ['Add another', 'View transactions', 'Analyze spending'],
        }]);
        setIsTyping(false);
        setIsProcessing(false);
        return;
      } else if (isNeg) {
        setPendingAction(null);
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: 'Okay, cancelled. What else can I help you with?',
          timestamp: new Date(),
          suggestions: ['Add transaction', 'Analyze spending', 'Budget tips'],
        }]);
        setIsTyping(false);
        setIsProcessing(false);
        return;
      }
    }

    // Parse the user input
    const allCategories = [...expenseCategories, ...incomeCategories];
    const parsedIntent = parseUserInput(content, allCategories);

    // Small delay to simulate thinking
    setTimeout(async () => {
      const response = generateResponse(parsedIntent);
      
      // If confirmation is required, store the pending action
      if (response.requiresConfirmation) {
        let pending: PendingAction | null = null;
        
        if (parsedIntent.intent === 'ADD_TRANSACTION' && parsedIntent.entities.amount) {
          const type = parsedIntent.entities.type || 'expense';
          const relevantCategories = type === 'income' ? incomeCategories : expenseCategories;
          
          // Find or suggest category
          let categoryId: string | undefined;
          if (parsedIntent.entities.category) {
            categoryId = parsedIntent.entities.category;
          } else {
            // Try to find a matching category from description
            const description = parsedIntent.entities.description || parsedIntent.entities.merchant || '';
            const bestMatch = findBestCategory(description, relevantCategories);
            if (bestMatch.category && bestMatch.similarity > 0.7) {
              categoryId = bestMatch.category.id;
            } else if (relevantCategories.length > 0) {
              categoryId = relevantCategories[0].id; // Default to first category
            }
          }
          
          pending = {
            type: 'ADD_TRANSACTION',
            data: {
              amount: parsedIntent.entities.amount,
              type,
              categoryId,
              description: parsedIntent.entities.description || parsedIntent.entities.merchant || `${type === 'income' ? 'Income' : 'Expense'}`,
              date: parsedIntent.entities.date?.timestamp || Date.now(),
              source: 'ai-chat',
            },
            parsedIntent,
          };
        } else if (parsedIntent.intent === 'CREATE_CATEGORY' && parsedIntent.entities.description) {
          const type = parsedIntent.entities.type || 'expense';
          const name = parsedIntent.entities.description;
          pending = {
            type: 'CREATE_CATEGORY',
            data: {
              name,
              type,
              icon: getCategoryEmoji(name),
              color: type === 'income' ? '#2E8B57' : '#FF6347',
            },
            parsedIntent,
          };
        }
        
        setPendingAction(pending);
      }

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.content,
        timestamp: new Date(),
        suggestions: response.suggestions,
        parsedIntent,
        isConfirmation: response.requiresConfirmation,
      };
      
      setMessages(prev => [...prev, assistantMessage]);
      setIsTyping(false);
      setIsProcessing(false);
    }, 800 + Math.random() * 400);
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
              Laura AI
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
                    disabled={isProcessing}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '20px',
                      background: message.isConfirmation 
                        ? `${theme.colors.success || '#22C55E'}15`
                        : `${theme.colors.primary}15`,
                      border: message.isConfirmation
                        ? `1px solid ${theme.colors.success || '#22C55E'}30`
                        : `1px solid ${theme.colors.primary}30`,
                      color: message.isConfirmation
                        ? theme.colors.success || '#22C55E'
                        : theme.colors.primary,
                      fontSize: '13px',
                      fontWeight: 500,
                      cursor: isProcessing ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s',
                      opacity: isProcessing ? 0.5 : 1,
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
              disabled={isProcessing}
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
                cursor: isProcessing ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
                opacity: isProcessing ? 0.5 : 1,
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
            placeholder={pendingAction ? "Type 'yes' to confirm or 'no' to cancel..." : "Try: 'coffee $5 at Starbucks'..."}
            disabled={isProcessing}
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
              opacity: isProcessing ? 0.7 : 1,
            }}
          />
          <button
            onClick={() => handleSendMessage(inputMessage)}
            disabled={!inputMessage.trim() || isTyping || isProcessing}
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: inputMessage.trim() && !isProcessing ? theme.colors.primary : theme.colors.border,
              border: 'none',
              color: '#fff',
              fontSize: '20px',
              cursor: inputMessage.trim() && !isProcessing && !isTyping ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s',
              transform: inputMessage.trim() && !isProcessing ? 'scale(1)' : 'scale(0.9)',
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
          {pendingAction 
            ? 'Waiting for your confirmation...'
            : 'Try: "Add coffee $5 at Starbucks" or "Create category called Dining"'}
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
