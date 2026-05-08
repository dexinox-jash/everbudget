/**
 * 🏷️ Categories Screen (iOS Style)
 * Manage income and expense categories with iOS native app aesthetics
 */

import { useEffect, useState, useRef, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loadCategories, addCategory, deleteCategory, updateCategory } from '@/store/slices/categorySlice';
import { actionEmojis } from '@/constants/emojis';
import type { Category } from '@/types';

// iOS Colors
const IOS_COLORS = {
  background: '#000000',
  card: '#1C1C1E',
  cardPressed: '#2C2C2E',
  separator: '#2C2C2E',
  incomeGreen: '#34C759',
  expenseRed: '#FF3B30',
  textPrimary: '#FFFFFF',
  textSecondary: '#8E8E93',
  textTertiary: '#636366',
  blue: '#0A84FF',
  gray: '#8E8E93',
};

// Preset category colors (iOS style)
const PRESET_COLORS = [
  '#FF3B30', // Red
  '#FF9500', // Orange
  '#FFCC00', // Yellow
  '#34C759', // Green
  '#30D158', // Mint
  '#00C7BE', // Teal
  '#32ADE6', // Cyan
  '#007AFF', // Blue
  '#5856D6', // Indigo
  '#AF52DE', // Purple
  '#FF2D55', // Pink
  '#A2845E', // Brown
  '#8E8E93', // Gray
];

// Preset emojis for categories
const PRESET_EMOJIS = [
  '💰', '💵', '💸', '💳', '🏦', '📈', '📉',
  '💻', '💼', '🎁', '🏆', '💎', '🤑',
  '🍽️', '🛒', '🍜', '☕', '🍕', '🍔',
  '🚗', '⛽', '🚌', '🚕', '✈️', '🏨',
  '🛍️', '👕', '👟', '💄', '📱', '💻',
  '🎬', '🎮', '🎵', '🎨', '📚', '🏀',
  '💡', '🔌', '💧', '📞', '🌐', '🏠',
  '🏥', '💊', '💪', '🩺', '🌡️',
  '📚', '🎓', '✏️', '🎒',
  '🏖️', '🎢', '🎪', '🎯',
  '🐶', '🐱', '🌱', '🎄',
  '🔧', '🛋️', '🚿', '🛏️',
  '❤️', '🎉', '🎂', '🎃',
];

// Chevron Right Icon
const ChevronRightIcon = () => (
  <svg width="8" height="14" viewBox="0 0 8 14" fill="none">
    <path
      d="M1 1L7 7L1 13"
      stroke={IOS_COLORS.textTertiary}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Plus Icon
const PlusIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 5V19M5 12H19"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Reorder Handle Icon
const ReorderHandleIcon = () => (
  <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
    <path
      d="M4 3H16M4 7H16M4 11H16"
      stroke={IOS_COLORS.textTertiary}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

// Category Icon Component
const CategoryIcon = ({ icon, color, size = 40 }: { icon: string; color: string; size?: number }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: color + '20', // 20% opacity
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: size * 0.5,
      flexShrink: 0,
    }}
  >
    {icon}
  </div>
);

// Color Dot Component
const ColorDot = ({ color, isSelected, onClick }: { color: string; isSelected: boolean; onClick: () => void }) => (
  <button
    onClick={onClick}
    style={{
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: color,
      border: isSelected ? `3px solid ${IOS_COLORS.textPrimary}` : '3px solid transparent',
      boxShadow: isSelected ? `0 0 0 2px ${color}` : 'none',
      cursor: 'pointer',
      padding: 0,
      transition: 'all 0.15s ease',
    }}
  />
);

// Swipeable Category Item Component
interface CategoryItemProps {
  category: Category;
  isEditMode: boolean;
  onEdit: (category: Category) => void;
  onDelete: (id: string) => void;
  onReorder: (dragIndex: number, hoverIndex: number) => void;
}

const CategoryItem = ({ category, isEditMode, onEdit, onDelete }: CategoryItemProps) => {
  const [translateX, setTranslateX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(0);
  const currentX = useRef(0);

  const handleTouchStart = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    startX.current = clientX;
    currentX.current = clientX;
    setIsDragging(true);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    if (!isDragging || isEditMode) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    currentX.current = clientX;
    const diff = currentX.current - startX.current;
    
    if (diff < 0) {
      setTranslateX(Math.max(diff, -100));
    } else {
      setTranslateX(0);
    }
  }, [isDragging, isEditMode]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
    if (translateX < -60) {
      setTranslateX(-80);
    } else {
      setTranslateX(0);
    }
  }, [translateX]);

  return (
    <div style={{ position: 'relative', marginBottom: 1 }}>
      {/* Delete Background */}
      <div
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: '80px',
          backgroundColor: IOS_COLORS.expenseRed,
          borderRadius: '0 12px 12px 0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 0,
        }}
      >
        <span style={{ fontSize: '22px' }}>{actionEmojis.delete}</span>
      </div>

      {/* Card Content */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleTouchStart}
        onMouseMove={handleTouchMove}
        onMouseUp={handleTouchEnd}
        onMouseLeave={handleTouchEnd}
        onClick={() => !isDragging && onEdit(category)}
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '12px 16px',
          minHeight: 56,
          backgroundColor: IOS_COLORS.card,
          borderRadius: 12,
          transform: `translateX(${translateX}px)`,
          transition: isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.4, 0.0, 0.2, 1)',
          cursor: isEditMode ? 'grab' : 'pointer',
          position: 'relative',
          zIndex: 1,
          userSelect: 'none',
        }}
      >
        {/* Reorder Handle (Edit Mode) */}
        {isEditMode && (
          <div
            style={{
              marginRight: 12,
              cursor: 'grab',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <ReorderHandleIcon />
          </div>
        )}

        {/* Category Icon */}
        <CategoryIcon icon={category.icon} color={category.color} />

        {/* Category Name */}
        <span
          style={{
            flex: 1,
            marginLeft: 12,
            color: IOS_COLORS.textPrimary,
            fontSize: 16,
            fontWeight: 400,
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          }}
        >
          {category.name}
        </span>

        {/* Color Indicator */}
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: category.color,
            marginRight: 12,
          }}
        />

        {/* Disclosure Indicator */}
        {!isEditMode && <ChevronRightIcon />}
      </div>

      {/* Hidden Delete Button */}
      {translateX <= -60 && (
        <button
          onClick={() => {
            onDelete(category.id);
            setTranslateX(0);
          }}
          style={{
            position: 'absolute',
            right: '16px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '48px',
            height: '48px',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            zIndex: 2,
          }}
          aria-label="Delete category"
        />
      )}
    </div>
  );
};

// Segmented Control Component
interface SegmentedControlProps {
  segments: { value: 'income' | 'expense'; label: string }[];
  selected: 'income' | 'expense';
  onChange: (value: 'income' | 'expense') => void;
}

const SegmentedControl = ({ segments, selected, onChange }: SegmentedControlProps) => (
  <div
    style={{
      display: 'flex',
      backgroundColor: IOS_COLORS.card,
      borderRadius: 10,
      padding: 2,
      margin: '0 16px',
    }}
  >
    {segments.map((segment) => (
      <button
        key={segment.value}
        onClick={() => onChange(segment.value)}
        style={{
          flex: 1,
          padding: '8px 16px',
          borderRadius: 8,
          border: 'none',
          backgroundColor: selected === segment.value ? IOS_COLORS.blue + '30' : 'transparent',
          color: selected === segment.value ? IOS_COLORS.blue : IOS_COLORS.textSecondary,
          fontSize: 15,
          fontWeight: selected === segment.value ? 600 : 400,
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
        }}
      >
        {segment.label}
      </button>
    ))}
  </div>
);

// Add/Edit Category Modal
interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (category: Partial<Category>) => void;
  editingCategory: Category | null;
  defaultType: 'income' | 'expense';
}

const CategoryModal = ({ isOpen, onClose, onSave, editingCategory, defaultType }: CategoryModalProps) => {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('💰');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [type, setType] = useState<'income' | 'expense'>(defaultType);


  useEffect(() => {
    if (editingCategory) {
      setName(editingCategory.name);
      setIcon(editingCategory.icon);
      setColor(editingCategory.color);
      setType(editingCategory.type);
    } else {
      setName('');
      setIcon('💰');
      setColor(PRESET_COLORS[0]);
      setType(defaultType);
    }
  }, [editingCategory, defaultType, isOpen]);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({
      id: editingCategory?.id,
      name: name.trim(),
      icon,
      color,
      type,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
      onClick={onClose}
    >
      {/* Modal Content */}
      <div
        style={{
          backgroundColor: IOS_COLORS.card,
          borderRadius: '24px 24px 0 0',
          padding: '20px 16px 32px',
          animation: 'slideUp 0.3s cubic-bezier(0.4, 0.0, 0.2, 1)',
          maxHeight: '90vh',
          overflow: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle Bar */}
        <div
          style={{
            width: 40,
            height: 5,
            borderRadius: 3,
            backgroundColor: IOS_COLORS.textTertiary,
            margin: '0 auto 20px',
          }}
        />

        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 24,
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: '8px 16px',
              border: 'none',
              background: 'transparent',
              color: IOS_COLORS.blue,
              fontSize: 17,
              fontWeight: 400,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <span
            style={{
              color: IOS_COLORS.textPrimary,
              fontSize: 17,
              fontWeight: 600,
            }}
          >
            {editingCategory ? 'Edit Category' : 'New Category'}
          </span>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            style={{
              padding: '8px 16px',
              border: 'none',
              background: 'transparent',
              color: name.trim() ? IOS_COLORS.blue : IOS_COLORS.textTertiary,
              fontSize: 17,
              fontWeight: 600,
              cursor: name.trim() ? 'pointer' : 'not-allowed',
            }}
          >
            Save
          </button>
        </div>

        {/* Icon Preview */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
          <CategoryIcon icon={icon} color={color} size={64} />
        </div>

        {/* Form Fields */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Name Input */}
          <div
            style={{
              backgroundColor: IOS_COLORS.background,
              borderRadius: 12,
              padding: '12px 16px',
            }}
          >
            <label
              style={{
                display: 'block',
                color: IOS_COLORS.textSecondary,
                fontSize: 13,
                marginBottom: 6,
                fontWeight: 500,
              }}
            >
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Category name"
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                color: IOS_COLORS.textPrimary,
                fontSize: 17,
                outline: 'none',
                padding: 0,
              }}
              autoFocus
            />
          </div>

          {/* Type Selector */}
          <div
            style={{
              backgroundColor: IOS_COLORS.background,
              borderRadius: 12,
              padding: 12,
            }}
          >
            <SegmentedControl
              segments={[
                { value: 'income', label: 'Income' },
                { value: 'expense', label: 'Expense' },
              ]}
              selected={type}
              onChange={setType}
            />
          </div>

          {/* Icon Picker */}
          <div>
            <label
              style={{
                display: 'block',
                color: IOS_COLORS.textSecondary,
                fontSize: 13,
                marginBottom: 10,
                marginLeft: 4,
                fontWeight: 500,
              }}
            >
              Icon
            </label>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(8, 1fr)',
                gap: 8,
                padding: 12,
                backgroundColor: IOS_COLORS.background,
                borderRadius: 12,
                maxHeight: 200,
                overflow: 'auto',
              }}
            >
              {PRESET_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setIcon(emoji)}
                  style={{
                    aspectRatio: '1',
                    borderRadius: 10,
                    border: 'none',
                    backgroundColor: icon === emoji ? IOS_COLORS.blue + '30' : 'transparent',
                    fontSize: 22,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'background-color 0.15s',
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Color Picker */}
          <div>
            <label
              style={{
                display: 'block',
                color: IOS_COLORS.textSecondary,
                fontSize: 13,
                marginBottom: 10,
                marginLeft: 4,
                fontWeight: 500,
              }}
            >
              Color
            </label>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 10,
                padding: 12,
                backgroundColor: IOS_COLORS.background,
                borderRadius: 12,
              }}
            >
              {PRESET_COLORS.map((c) => (
                <ColorDot key={c} color={c} isSelected={color === c} onClick={() => setColor(c)} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

// Empty State Component
const EmptyState = ({ type, onAdd }: { type: 'income' | 'expense'; onAdd: () => void }) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '60px 32px',
      textAlign: 'center',
    }}
  >
    <div
      style={{
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: IOS_COLORS.card,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 48,
        marginBottom: 20,
      }}
    >
      {type === 'income' ? '📈' : '🏷️'}
    </div>
    <h3
      style={{
        color: IOS_COLORS.textPrimary,
        fontSize: 20,
        fontWeight: 600,
        margin: '0 0 8px 0',
      }}
    >
      No {type} categories
    </h3>
    <p
      style={{
        color: IOS_COLORS.textSecondary,
        fontSize: 15,
        margin: '0 0 24px 0',
        lineHeight: 1.4,
      }}
    >
      Create your first {type} category to organize your transactions
    </p>
    <button
      onClick={onAdd}
      style={{
        padding: '12px 24px',
        backgroundColor: IOS_COLORS.blue,
        border: 'none',
        borderRadius: 12,
        color: IOS_COLORS.textPrimary,
        fontSize: 16,
        fontWeight: 600,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <PlusIcon />
      Add Category
    </button>
  </div>
);

// Main Categories Screen
export default function CategoriesScreen() {
  const dispatch = useAppDispatch();
  const { incomeCategories, expenseCategories, isLoading } = useAppSelector((state) => state.categories);

  const [selectedType, setSelectedType] = useState<'income' | 'expense'>('expense');
  const [isEditMode, setIsEditMode] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  useEffect(() => {
    dispatch(loadCategories());
  }, [dispatch]);

  const currentCategories = selectedType === 'income' ? incomeCategories : expenseCategories;

  const handleAddCategory = () => {
    setEditingCategory(null);
    setShowModal(true);
  };

  const handleEditCategory = (category: Category) => {
    if (isEditMode) return;
    setEditingCategory(category);
    setShowModal(true);
  };

  const handleSaveCategory = async (categoryData: Partial<Category>) => {
    if (categoryData.id) {
      // Update existing
      await dispatch(updateCategory({
        id: categoryData.id,
        updates: {
          name: categoryData.name!,
          icon: categoryData.icon!,
          color: categoryData.color!,
          type: categoryData.type!,
        },
      }));
    } else {
      // Create new
      await dispatch(addCategory({
        name: categoryData.name!,
        icon: categoryData.icon!,
        color: categoryData.color!,
        type: categoryData.type!,
      }));
    }
    dispatch(loadCategories());
  };

  const handleDeleteCategory = (id: string) => {
    if (window.confirm('Delete this category? This action cannot be undone.')) {
      dispatch(deleteCategory(id));
    }
  };

  const handleReorder = (_dragIndex: number, _hoverIndex: number) => {
    // Reordering functionality would be implemented here
    // This requires additional state management for drag and drop
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: IOS_COLORS.background,
        paddingBottom: 100,
      }}
    >
      {/* Navigation Header - iOS Large Title Style */}
      <div
        style={{
          padding: '20px 16px 16px',
          background: 'linear-gradient(180deg, #161616 0%, #000000 100%)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          <div>
            <p
              style={{
                fontSize: 14,
                color: IOS_COLORS.textSecondary,
                margin: '0 0 4px 0',
              }}
            >
              Manage
            </p>
            <h1
              style={{
                fontSize: 34,
                fontWeight: 700,
                color: IOS_COLORS.textPrimary,
                margin: 0,
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                letterSpacing: -0.5,
              }}
            >
              Categories
            </h1>
          </div>
          <button
            onClick={() => setIsEditMode(!isEditMode)}
            style={{
              padding: '8px 16px',
              border: 'none',
              background: 'transparent',
              color: IOS_COLORS.blue,
              fontSize: 17,
              fontWeight: 400,
              cursor: 'pointer',
            }}
          >
            {isEditMode ? 'Done' : 'Edit'}
          </button>
        </div>
      </div>

      {/* Segmented Control */}
      <div style={{ marginBottom: 20 }}>
        <SegmentedControl
          segments={[
            { value: 'expense', label: 'Expense' },
            { value: 'income', label: 'Income' },
          ]}
          selected={selectedType}
          onChange={setSelectedType}
        />
      </div>

      {/* Categories List */}
      <div style={{ padding: '0 16px' }}>
        {isLoading ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '60px 32px',
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                border: `3px solid ${IOS_COLORS.card}`,
                borderTop: `3px solid ${IOS_COLORS.blue}`,
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
              }}
            />
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        ) : currentCategories.length === 0 ? (
          <EmptyState type={selectedType} onAdd={handleAddCategory} />
        ) : (
          <div>
            {/* Section Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '8px 4px 12px',
              }}
            >
              <span
                style={{
                  color: IOS_COLORS.textSecondary,
                  fontSize: 13,
                  fontWeight: 500,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                }}
              >
                {currentCategories.length} {selectedType === 'income' ? 'Income' : 'Expense'} Categories
              </span>
            </div>

            {/* Category Items */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
              }}
            >
              {currentCategories.map((category) => (
                <CategoryItem
                  key={category.id}
                  category={category}
                  isEditMode={isEditMode}
                  onEdit={handleEditCategory}
                  onDelete={handleDeleteCategory}
                  onReorder={handleReorder}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Floating Add Button */}
      {!isEditMode && currentCategories.length > 0 && (
        <button
          onClick={handleAddCategory}
          style={{
            position: 'fixed',
            bottom: 100,
            right: 20,
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: IOS_COLORS.blue,
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(10, 132, 255, 0.4)',
            color: IOS_COLORS.textPrimary,
            transition: 'transform 0.2s, box-shadow 0.2s',
            zIndex: 100,
          }}
          aria-label="Add category"
        >
          <PlusIcon />
        </button>
      )}

      {/* Add/Edit Modal */}
      <CategoryModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSave={handleSaveCategory}
        editingCategory={editingCategory}
        defaultType={selectedType}
      />

      {/* Swipe Hint */}
      {currentCategories.length > 0 && !isEditMode && (
        <div
          style={{
            position: 'fixed',
            bottom: 90,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '10px 18px',
            backgroundColor: IOS_COLORS.card,
            borderRadius: 20,
            color: IOS_COLORS.textSecondary,
            fontSize: 12,
            fontWeight: 500,
            pointerEvents: 'none',
            animation: 'fadeInOut 4s ease-in-out',
            zIndex: 99,
          }}
        >
          ← Swipe left to delete
        </div>
      )}

      <style>{`
        @keyframes fadeInOut {
          0%, 100% { opacity: 0; transform: translateX(-50%) translateY(10px); }
          20%, 80% { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>
    </div>
  );
}
