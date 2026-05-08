/**
 * ============================================
 * AI PROVIDER - AI State Context
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Context provider for managing AI state, message history,
 * insights, and thinking state across the application.
 * 
 * @module AIProvider
 * @requires react
 */

import React, {
  createContext,
  useContext,
  useCallback,
  useReducer,
  useMemo,
  useRef,
  ReactNode,
} from 'react';
import { Message, Suggestion, Insight } from './ChatInterface';
import { useHaptics } from './useHaptics';

// ============================================
// TYPES & INTERFACES
// ============================================

/**
 * AI conversation/session
 */
export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
  context?: Record<string, unknown>;
}

/**
 * AI state
 */
export interface AIState {
  /** Whether AI is currently processing */
  isThinking: boolean;
  /** Current conversation */
  currentConversation: Conversation | null;
  /** All conversations */
  conversations: Conversation[];
  /** Current suggestions */
  suggestions: Suggestion[];
  /** Current insights */
  insights: Insight[];
  /** Whether chat is open */
  isChatOpen: boolean;
  /** Error state */
  error: string | null;
  /** AI capabilities/status */
  capabilities: {
    canAnalyzeSpending: boolean;
    canCreateBudgets: boolean;
    canSetGoals: boolean;
    isOnline: boolean;
  };
}

/**
 * AI actions
 */
export type AIAction =
  | { type: 'SET_THINKING'; payload: boolean }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'UPDATE_MESSAGE'; payload: { id: string; updates: Partial<Message> } }
  | { type: 'DELETE_MESSAGE'; payload: string }
  | { type: 'CLEAR_MESSAGES' }
  | { type: 'SET_SUGGESTIONS'; payload: Suggestion[] }
  | { type: 'ADD_SUGGESTION'; payload: Suggestion }
  | { type: 'REMOVE_SUGGESTION'; payload: string }
  | { type: 'SET_INSIGHTS'; payload: Insight[] }
  | { type: 'ADD_INSIGHT'; payload: Insight }
  | { type: 'REMOVE_INSIGHT'; payload: string }
  | { type: 'SET_CHAT_OPEN'; payload: boolean }
  | { type: 'SET_CONVERSATION'; payload: Conversation | null }
  | { type: 'ADD_CONVERSATION'; payload: Conversation }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_CAPABILITIES'; payload: Partial<AIState['capabilities']> }
  | { type: 'RESET_STATE' };

/**
 * AI context value
 */
export interface AIContextValue extends AIState {
  /** Send a message to AI */
  sendMessage: (content: string) => Promise<void>;
  /** Open chat interface */
  openChat: () => void;
  /** Close chat interface */
  closeChat: () => void;
  /** Toggle chat interface */
  toggleChat: () => void;
  /** Clear current conversation */
  clearConversation: () => void;
  /** Add an insight */
  addInsight: (insight: Omit<Insight, 'id'>) => string;
  /** Remove an insight */
  removeInsight: (id: string) => void;
  /** Dismiss all insights */
  dismissAllInsights: () => void;
  /** Execute a suggestion */
  executeSuggestion: (suggestionId: string) => void;
  /** Generate contextual suggestions */
  generateSuggestions: (context?: string) => Suggestion[];
  /** Set error */
  setError: (error: string | null) => void;
  /** Start a new conversation */
  startNewConversation: () => void;
  /** Load conversation by ID */
  loadConversation: (id: string) => void;
}

// ============================================
// INITIAL STATE
// ============================================

const initialState: AIState = {
  isThinking: false,
  currentConversation: null,
  conversations: [],
  suggestions: [],
  insights: [],
  isChatOpen: false,
  error: null,
  capabilities: {
    canAnalyzeSpending: true,
    canCreateBudgets: true,
    canSetGoals: true,
    isOnline: true,
  },
};

// ============================================
// REDUCER
// ============================================

const aiReducer = (state: AIState, action: AIAction): AIState => {
  switch (action.type) {
    case 'SET_THINKING':
      return { ...state, isThinking: action.payload };

    case 'ADD_MESSAGE': {
      const updatedConversation = state.currentConversation
        ? {
            ...state.currentConversation,
            messages: [...state.currentConversation.messages, action.payload],
            updatedAt: new Date(),
          }
        : {
            id: `conv-${Date.now()}`,
            title: 'New Conversation',
            messages: [action.payload],
            createdAt: new Date(),
            updatedAt: new Date(),
          };

      return {
        ...state,
        currentConversation: updatedConversation,
        conversations: state.conversations.some((c) => c.id === updatedConversation.id)
          ? state.conversations.map((c) =>
              c.id === updatedConversation.id ? updatedConversation : c
            )
          : [updatedConversation, ...state.conversations],
      };
    }

    case 'UPDATE_MESSAGE': {
      if (!state.currentConversation) return state;

      const updatedConversation = {
        ...state.currentConversation,
        messages: state.currentConversation.messages.map((msg) =>
          msg.id === action.payload.id ? { ...msg, ...action.payload.updates } : msg
        ),
      };

      return {
        ...state,
        currentConversation: updatedConversation,
        conversations: state.conversations.map((c) =>
          c.id === updatedConversation.id ? updatedConversation : c
        ),
      };
    }

    case 'DELETE_MESSAGE': {
      if (!state.currentConversation) return state;

      const updatedConversation = {
        ...state.currentConversation,
        messages: state.currentConversation.messages.filter(
          (msg) => msg.id !== action.payload
        ),
      };

      return {
        ...state,
        currentConversation: updatedConversation,
        conversations: state.conversations.map((c) =>
          c.id === updatedConversation.id ? updatedConversation : c
        ),
      };
    }

    case 'CLEAR_MESSAGES': {
      if (!state.currentConversation) return state;

      const clearedConversation = {
        ...state.currentConversation,
        messages: [],
      };

      return {
        ...state,
        currentConversation: clearedConversation,
        conversations: state.conversations.map((c) =>
          c.id === clearedConversation.id ? clearedConversation : c
        ),
      };
    }

    case 'SET_SUGGESTIONS':
      return { ...state, suggestions: action.payload };

    case 'ADD_SUGGESTION':
      return {
        ...state,
        suggestions: [...state.suggestions, action.payload],
      };

    case 'REMOVE_SUGGESTION':
      return {
        ...state,
        suggestions: state.suggestions.filter((s) => s.id !== action.payload),
      };

    case 'SET_INSIGHTS':
      return { ...state, insights: action.payload };

    case 'ADD_INSIGHT':
      return {
        ...state,
        insights: [action.payload, ...state.insights].slice(0, 5),
      };

    case 'REMOVE_INSIGHT':
      return {
        ...state,
        insights: state.insights.filter((i) => i.id !== action.payload),
      };

    case 'SET_CHAT_OPEN':
      return { ...state, isChatOpen: action.payload };

    case 'SET_CONVERSATION':
      return { ...state, currentConversation: action.payload };

    case 'ADD_CONVERSATION':
      return {
        ...state,
        conversations: [action.payload, ...state.conversations],
      };

    case 'SET_ERROR':
      return { ...state, error: action.payload };

    case 'SET_CAPABILITIES':
      return {
        ...state,
        capabilities: { ...state.capabilities, ...action.payload },
      };

    case 'RESET_STATE':
      return initialState;

    default:
      return state;
  }
};

// ============================================
// CONTEXT
// ============================================

const AIContext = createContext<AIContextValue | null>(null);

// ============================================
// PROVIDER PROPS
// ============================================

export interface AIProviderProps {
  children: ReactNode;
  /** Initial conversation data */
  initialConversations?: Conversation[];
  /** AI service URL or handler */
  aiService?: {
    sendMessage: (message: string, context?: unknown) => Promise<{ response: string; actions?: unknown[] }>;
  };
  /** Default suggestions */
  defaultSuggestions?: Suggestion[];
  /** Callback when message sent */
  onMessageSent?: (message: Message) => void;
  /** Callback when insight added */
  onInsightAdded?: (insight: Insight) => void;
}

// ============================================
// PROVIDER COMPONENT
// ============================================

export const AIProvider: React.FC<AIProviderProps> = ({
  children,
  initialConversations = [],
  aiService,
  defaultSuggestions = [],
  onMessageSent,
  onInsightAdded,
}) => {
  const [state, dispatch] = useReducer(aiReducer, {
    ...initialState,
    conversations: initialConversations,
    suggestions: defaultSuggestions,
  });

  const haptics = useHaptics();
  const messageQueueRef = useRef<string[]>([]);

  // Generate unique ID
  const generateId = useCallback((prefix: string) => {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  // Send message to AI
  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim()) return;

      // Create user message
      const userMessage: Message = {
        id: generateId('msg'),
        content: content.trim(),
        sender: 'user',
        timestamp: new Date(),
        status: 'sent',
      };

      // Add user message
      dispatch({ type: 'ADD_MESSAGE', payload: userMessage });
      onMessageSent?.(userMessage);

      // Haptic feedback
      haptics.trigger('tap');

      // Set thinking state
      dispatch({ type: 'SET_THINKING', payload: true });

      try {
        // Simulate AI response (replace with actual AI service)
        let aiResponse: { response: string; actions?: unknown[] };

        if (aiService) {
          aiResponse = await aiService.sendMessage(content, {
            conversationId: state.currentConversation?.id,
            messageHistory: state.currentConversation?.messages,
          });
        } else {
          // Mock response for demo
          await new Promise((resolve) => setTimeout(resolve, 1500));
          aiResponse = generateMockResponse(content);
        }

        // Create AI message
        const aiMessage: Message = {
          id: generateId('msg'),
          content: aiResponse.response,
          sender: 'ai',
          timestamp: new Date(),
          status: 'sent',
        };

        dispatch({ type: 'ADD_MESSAGE', payload: aiMessage });

        // Generate contextual suggestions based on response
        const newSuggestions = generateContextualSuggestions(aiResponse.response);
        dispatch({ type: 'SET_SUGGESTIONS', payload: newSuggestions });

        // Success haptic
        haptics.trigger('success');
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to get response';
        dispatch({ type: 'SET_ERROR', payload: errorMessage });
        haptics.trigger('error');
      } finally {
        dispatch({ type: 'SET_THINKING', payload: false });
      }
    },
    [state.currentConversation, aiService, generateId, haptics, onMessageSent]
  );

  // Open chat
  const openChat = useCallback(() => {
    dispatch({ type: 'SET_CHAT_OPEN', payload: true });
    haptics.trigger('selection');
  }, [haptics]);

  // Close chat
  const closeChat = useCallback(() => {
    dispatch({ type: 'SET_CHAT_OPEN', payload: false });
    haptics.trigger('selection');
  }, [haptics]);

  // Toggle chat
  const toggleChat = useCallback(() => {
    dispatch({ type: 'SET_CHAT_OPEN', payload: !state.isChatOpen });
    haptics.trigger('selection');
  }, [state.isChatOpen, haptics]);

  // Clear conversation
  const clearConversation = useCallback(() => {
    dispatch({ type: 'CLEAR_MESSAGES' });
    haptics.trigger('tap');
  }, [haptics]);

  // Add insight
  const addInsight = useCallback(
    (insight: Omit<Insight, 'id'>) => {
      const newInsight: Insight = {
        ...insight,
        id: generateId('insight'),
      };

      dispatch({ type: 'ADD_INSIGHT', payload: newInsight });
      onInsightAdded?.(newInsight);

      // Haptic feedback
      haptics.trigger('notification');

      return newInsight.id;
    },
    [generateId, haptics, onInsightAdded]
  );

  // Remove insight
  const removeInsight = useCallback(
    (id: string) => {
      dispatch({ type: 'REMOVE_INSIGHT', payload: id });
      haptics.trigger('tap');
    },
    [haptics]
  );

  // Dismiss all insights
  const dismissAllInsights = useCallback(() => {
    dispatch({ type: 'SET_INSIGHTS', payload: [] });
    haptics.trigger('tap');
  }, [haptics]);

  // Execute suggestion
  const executeSuggestion = useCallback(
    (suggestionId: string) => {
      const suggestion = state.suggestions.find((s) => s.id === suggestionId);
      if (suggestion) {
        suggestion.onClick();
        haptics.trigger('medium');
      }
    },
    [state.suggestions, haptics]
  );

  // Generate contextual suggestions
  const generateSuggestions = useCallback(
    (context?: string): Suggestion[] => {
      const baseSuggestions: Suggestion[] = [
        {
          id: generateId('sugg'),
          label: 'Analyze my spending',
          icon: '💰',
          onClick: () => sendMessage('Analyze my spending patterns'),
        },
        {
          id: generateId('sugg'),
          label: 'Set a budget',
          icon: '🎯',
          onClick: () => sendMessage('Help me set a budget'),
        },
        {
          id: generateId('sugg'),
          label: 'Saving tips',
          icon: '💡',
          onClick: () => sendMessage('Give me some saving tips'),
        },
      ];

      if (context?.includes('spend')) {
        baseSuggestions.push({
          id: generateId('sugg'),
          label: 'View transactions',
          icon: '📊',
          onClick: () => sendMessage('Show my recent transactions'),
        });
      }

      return baseSuggestions;
    },
    [generateId, sendMessage]
  );

  // Set error
  const setError = useCallback((error: string | null) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  }, []);

  // Start new conversation
  const startNewConversation = useCallback(() => {
    const newConversation: Conversation = {
      id: generateId('conv'),
      title: 'New Conversation',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    dispatch({ type: 'SET_CONVERSATION', payload: newConversation });
    dispatch({ type: 'ADD_CONVERSATION', payload: newConversation });
    haptics.trigger('medium');
  }, [generateId, haptics]);

  // Load conversation
  const loadConversation = useCallback(
    (id: string) => {
      const conversation = state.conversations.find((c) => c.id === id);
      if (conversation) {
        dispatch({ type: 'SET_CONVERSATION', payload: conversation });
        haptics.trigger('selection');
      }
    },
    [state.conversations, haptics]
  );

  // Context value
  const contextValue = useMemo<AIContextValue>(
    () => ({
      ...state,
      sendMessage,
      openChat,
      closeChat,
      toggleChat,
      clearConversation,
      addInsight,
      removeInsight,
      dismissAllInsights,
      executeSuggestion,
      generateSuggestions,
      setError,
      startNewConversation,
      loadConversation,
    }),
    [
      state,
      sendMessage,
      openChat,
      closeChat,
      toggleChat,
      clearConversation,
      addInsight,
      removeInsight,
      dismissAllInsights,
      executeSuggestion,
      generateSuggestions,
      setError,
      startNewConversation,
      loadConversation,
    ]
  );

  return <AIContext.Provider value={contextValue}>{children}</AIContext.Provider>;
};

// ============================================
// HOOK
// ============================================

/**
 * useAI - Hook to access AI context
 * 
 * @returns AI context value
 * @throws Error if used outside AIProvider
 */
export const useAI = (): AIContextValue => {
  const context = useContext(AIContext);

  if (!context) {
    throw new Error('useAI must be used within an AIProvider');
  }

  return context;
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Generate mock AI response for demo
 */
const generateMockResponse = (message: string): { response: string; actions?: unknown[] } => {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('spend') || lowerMessage.includes('transaction')) {
    return {
      response:
        "Based on your recent activity, you've spent $1,240 this month. Your top categories are:\n\n🍔 Dining: $340\n🛍️ Shopping: $280\n🚗 Transport: $195\n\nYou're 15% under your monthly budget. Great job!",
      actions: [
        { label: 'View details', type: 'navigate' },
        { label: 'Set alert', type: 'action' },
      ],
    };
  }

  if (lowerMessage.includes('budget')) {
    return {
      response:
        "I can help you create a budget! Based on your spending history, I recommend:\n\n• Monthly limit: $2,500\n• Dining out: $400 (you usually spend $340)\n• Shopping: $350\n• Emergency fund: $200\n\nWould you like me to set these up?",
      actions: [
        { label: 'Set budget', type: 'action' },
        { label: 'Adjust amounts', type: 'navigate' },
      ],
    };
  }

  if (lowerMessage.includes('save') || lowerMessage.includes('tip')) {
    return {
      response:
        "Here are some personalized saving tips:\n\n1. 💳 You could save $45/month by reducing dining out by just 2 meals\n2. 🏦 Set up auto-transfer of $100 to savings on payday\n3. 📱 Cancel unused subscriptions (I spotted 3 you haven't used)\n\nPotential monthly savings: $180!",
      actions: [
        { label: 'View subscriptions', type: 'navigate' },
        { label: 'Set up auto-save', type: 'action' },
      ],
    };
  }

  if (lowerMessage.includes('goal')) {
    return {
      response:
        "Setting financial goals is great! Here are some suggestions based on your profile:\n\n🎯 Emergency Fund: $6,000 (3 months expenses)\n🚗 New Car: $15,000 in 2 years\n✈️ Vacation: $3,000 in 8 months\n\nWhich would you like to work on?",
      actions: [
        { label: 'Create goal', type: 'action' },
        { label: 'View all goals', type: 'navigate' },
      ],
    };
  }

  return {
    response:
      "I'm here to help with your finances! I can:\n\n• Analyze your spending patterns\n• Help you create and manage budgets\n• Provide personalized saving tips\n• Track your financial goals\n• Answer questions about your accounts\n\nWhat would you like to know?",
    actions: [
      { label: 'Analyze spending', type: 'action' },
      { label: 'View budgets', type: 'navigate' },
    ],
  };
};

/**
 * Generate contextual suggestions based on response
 */
const generateContextualSuggestions = (response: string): Suggestion[] => {
  const suggestions: Suggestion[] = [];
  const lowerResponse = response.toLowerCase();

  if (lowerResponse.includes('spend') || lowerResponse.includes('$')) {
    suggestions.push({
      id: `sugg-${Date.now()}-1`,
      label: 'View transactions',
      onClick: () => {},
    });
  }

  if (lowerResponse.includes('budget')) {
    suggestions.push({
      id: `sugg-${Date.now()}-2`,
      label: 'Edit budget',
      onClick: () => {},
    });
  }

  if (lowerResponse.includes('save')) {
    suggestions.push({
      id: `sugg-${Date.now()}-3`,
      label: 'Set up auto-save',
      onClick: () => {},
    });
  }

  if (lowerResponse.includes('goal')) {
    suggestions.push({
      id: `sugg-${Date.now()}-4`,
      label: 'Track progress',
      onClick: () => {},
    });
  }

  // Always add these
  suggestions.push(
    {
      id: `sugg-${Date.now()}-5`,
      label: 'Tell me more',
      onClick: () => {},
    },
    {
      id: `sugg-${Date.now()}-6`,
      label: 'Thanks!',
      onClick: () => {},
    }
  );

  return suggestions;
};

// ============================================
// DISPLAY NAME
// ============================================

AIProvider.displayName = 'AIProvider';

export default AIProvider;
