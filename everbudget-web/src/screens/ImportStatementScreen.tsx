/**
 * ============================================
 * IMPORT BANK STATEMENT SCREEN
 * PDF Upload and Auto-extraction
 * ============================================
 */

import { useState, useRef, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addTransaction, loadTransactions } from '@/store/slices/transactionSlice';
import { parseBankStatementPDF, type ParsedTransaction, calculateTotals } from '@/services/pdfParser';
import { motion, AnimatePresence } from 'framer-motion';
import { auroraColors, glass } from '@/theme/aurora';
import { formatCurrency } from '@/utils/format';
import {
  Upload,
  FileText,
  Check,
  X,
  ArrowLeft,
  Loader2,
  AlertCircle,
  RefreshCw,
  Wallet,
  Calendar,
  Building2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Status types
 type ImportStatus = 'idle' | 'parsing' | 'preview' | 'importing' | 'completed' | 'error';

export default function ImportStatementScreen() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { items: categories } = useAppSelector(state => state.categories);
  
  const [status, setStatus] = useState<ImportStatus>('idle');
  const [fileName, setFileName] = useState('');
  const [transactions, setTransactions] = useState<ParsedTransaction[]>([]);
  const [selectedTransactions, setSelectedTransactions] = useState<Set<number>>(new Set());
  const [bankName, setBankName] = useState<string>('');
  const [statementPeriod, setStatementPeriod] = useState<{ start: string; end: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [importProgress, setImportProgress] = useState(0);
  const [importedCount, setImportedCount] = useState(0);

  // Handle file selection
  const handleFileSelect = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
      setErrorMessage('Please select a PDF file');
      setStatus('error');
      return;
    }
    
    setFileName(file.name);
    setStatus('parsing');
    setErrorMessage('');
    
    try {
      const result = await parseBankStatementPDF(file);
      
      if (result.success && result.transactions.length > 0) {
        setTransactions(result.transactions);
        setSelectedTransactions(new Set(result.transactions.map((_, i) => i)));
        setBankName(result.bankName || '');
        setStatementPeriod(result.statementPeriod || null);
        setStatus('preview');
      } else {
        setErrorMessage(result.errors.join('\n') || 'No transactions found in PDF');
        setStatus('error');
      }
    } catch (error) {
      setErrorMessage('Failed to parse PDF. Please try again.');
      setStatus('error');
    }
  }, []);

  // Toggle transaction selection
  const toggleTransaction = useCallback((index: number) => {
    setSelectedTransactions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  }, []);

  // Select/deselect all
  const toggleAll = useCallback(() => {
    if (selectedTransactions.size === transactions.length) {
      setSelectedTransactions(new Set());
    } else {
      setSelectedTransactions(new Set(transactions.map((_, i) => i)));
    }
  }, [selectedTransactions.size, transactions.length]);

  // Find best matching category
  const findCategory = useCallback((description: string, type: 'income' | 'expense') => {
    const lowerDesc = description.toLowerCase();
    const typeCategories = categories.filter(c => c.type === type);
    
    // Simple keyword matching
    const keywords: Record<string, string[]> = {
      'salary': ['salary', 'payroll', 'wage'],
      'food': ['restaurant', 'food', 'grocery', 'swiggy', 'zomato', 'uber eats'],
      'transport': ['uber', 'lyft', 'taxi', 'fuel', 'gas', ' petrol', 'diesel'],
      'shopping': ['amazon', 'flipkart', 'shopping', 'mall', 'store'],
      'bills': ['electricity', 'water', 'gas bill', 'internet', 'phone', 'mobile', 'broadband'],
      'entertainment': ['netflix', 'spotify', 'movie', 'cinema', 'entertainment'],
      'health': ['hospital', 'medical', 'pharmacy', 'doctor', 'health'],
      'travel': ['flight', 'hotel', 'booking', 'airbnb', 'travel'],
      'transfer': ['transfer', 'neft', 'imps', 'rtgs', 'upi'],
    };
    
    for (const [catName, words] of Object.entries(keywords)) {
      if (words.some(w => lowerDesc.includes(w))) {
        const cat = typeCategories.find(c => 
          c.name.toLowerCase().includes(catName) ||
          catName.includes(c.name.toLowerCase())
        );
        if (cat) return cat;
      }
    }
    
    // Return first category of matching type as default
    return typeCategories[0] || null;
  }, [categories]);

  // Import selected transactions
  const handleImport = useCallback(async () => {
    if (selectedTransactions.size === 0) return;
    
    setStatus('importing');
    setImportProgress(0);
    setImportedCount(0);
    
    const toImport = transactions.filter((_, i) => selectedTransactions.has(i));
    let successCount = 0;
    
    for (let i = 0; i < toImport.length; i++) {
      const t = toImport[i];
      const category = findCategory(t.description, t.type);
      
      try {
        await dispatch(addTransaction({
          amount: t.amount,
          type: t.type,
          categoryId: category?.id || '',
          description: t.description,
          date: new Date(t.date).getTime(),
          source: 'bank_statement',
        })).unwrap();
        
        successCount++;
        setImportedCount(successCount);
        setImportProgress(Math.round(((i + 1) / toImport.length) * 100));
      } catch (error) {
        console.error('Failed to import transaction:', error);
      }
    }
    
    // Refresh transactions
    await dispatch(loadTransactions());
    setStatus('completed');
  }, [selectedTransactions, transactions, dispatch, findCategory]);

  // Reset and start over
  const handleReset = useCallback(() => {
    setStatus('idle');
    setFileName('');
    setTransactions([]);
    setSelectedTransactions(new Set());
    setBankName('');
    setStatementPeriod(null);
    setErrorMessage('');
    setImportProgress(0);
    setImportedCount(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const totals = calculateTotals(transactions.filter((_, i) => selectedTransactions.has(i)));

  return (
    <div style={{
      minHeight: '100vh',
      background: auroraColors.void,
      padding: '16px 16px 100px',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        marginBottom: 24,
      }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            background: auroraColors.elevated,
            border: `1px solid ${auroraColors.glass.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: auroraColors.text.primary,
          }}
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 style={{
            fontSize: 22,
            fontWeight: 700,
            color: auroraColors.text.primary,
            margin: 0,
          }}>
            Import Statement
          </h1>
          <p style={{
            fontSize: 13,
            color: auroraColors.text.tertiary,
            margin: 0,
          }}>
            Upload bank statement PDF
          </p>
        </div>
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {/* IDLE - Upload Area */}
        {status === 'idle' && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
            
            <div
              onClick={() => fileInputRef.current?.click()}
              style={{
                background: glass.card.background,
                backdropFilter: glass.card.backdropFilter,
                border: `2px dashed ${auroraColors.glass.border}`,
                borderRadius: 24,
                padding: 48,
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              <div style={{
                width: 80,
                height: 80,
                borderRadius: 24,
                background: `linear-gradient(135deg, ${auroraColors.primary.cyan}20, ${auroraColors.primary.blue}20)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px',
              }}>
                <Upload size={36} color={auroraColors.primary.cyan} />
              </div>
              
              <h3 style={{
                fontSize: 18,
                fontWeight: 600,
                color: auroraColors.text.primary,
                margin: '0 0 8px',
              }}>
                Tap to upload PDF
              </h3>
              
              <p style={{
                fontSize: 14,
                color: auroraColors.text.secondary,
                margin: '0 0 24px',
              }}>
                Bank statement PDF (max 10MB)
              </p>
              
              <div style={{
                display: 'flex',
                gap: 8,
                justifyContent: 'center',
                flexWrap: 'wrap',
              }}>
                {['Chase', 'HDFC', 'ICICI', 'SBI', 'Bank of America'].map(bank => (
                  <span
                    key={bank}
                    style={{
                      padding: '6px 12px',
                      background: auroraColors.elevated,
                      borderRadius: 20,
                      fontSize: 12,
                      color: auroraColors.text.tertiary,
                    }}
                  >
                    {bank}
                  </span>
                ))}
              </div>
            </div>

            {/* Instructions */}
            <div style={{
              marginTop: 24,
              padding: 20,
              background: auroraColors.elevated,
              borderRadius: 16,
              border: `1px solid ${auroraColors.glass.border}`,
            }}>
              <h4 style={{
                fontSize: 14,
                fontWeight: 600,
                color: auroraColors.text.primary,
                margin: '0 0 12px',
              }}>
                How it works
              </h4>
              <ol style={{
                margin: 0,
                paddingLeft: 20,
                color: auroraColors.text.secondary,
                fontSize: 13,
                lineHeight: 1.8,
              }}>
                <li>Upload your bank statement PDF</li>
                <li>Review extracted transactions</li>
                <li>Select transactions to import</li>
                <li>Categories are auto-detected</li>
              </ol>
            </div>
          </motion.div>
        )}

        {/* PARSING - Loading */}
        {status === 'parsing' && (
          <motion.div
            key="parsing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              textAlign: 'center',
              padding: 48,
            }}
          >
            <Loader2 size={48} color={auroraColors.primary.cyan} style={{ animation: 'spin 1s linear infinite' }} />
            <p style={{ color: auroraColors.text.secondary, marginTop: 16 }}>
              Reading PDF...
            </p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </motion.div>
        )}

        {/* PREVIEW - Transaction List */}
        {status === 'preview' && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {/* File Info */}
            <div style={{
              background: glass.card.background,
              backdropFilter: glass.card.backdropFilter,
              border: glass.card.border,
              borderRadius: 16,
              padding: 16,
              marginBottom: 16,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <FileText size={24} color={auroraColors.primary.cyan} />
                <div style={{ flex: 1 }}>
                  <p style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: auroraColors.text.primary,
                    margin: 0,
                  }}>
                    {fileName}
                  </p>
                  {bankName && (
                    <p style={{
                      fontSize: 12,
                      color: auroraColors.text.tertiary,
                      margin: '4px 0 0',
                    }}>
                      <Building2 size={12} style={{ display: 'inline', marginRight: 4 }} />
                      {bankName}
                      {statementPeriod && (
                        <span> • {statementPeriod.start} to {statementPeriod.end}</span>
                      )}
                    </p>
                  )}
                </div>
                <button
                  onClick={handleReset}
                  style={{
                    padding: 8,
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: auroraColors.text.tertiary,
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Summary Stats */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 12,
                paddingTop: 12,
                borderTop: `1px solid ${auroraColors.glass.border}`,
              }}>
                <div>
                  <p style={{ fontSize: 11, color: auroraColors.text.tertiary, margin: 0 }}>Transactions</p>
                  <p style={{ fontSize: 16, fontWeight: 600, color: auroraColors.text.primary, margin: '4px 0 0' }}>
                    {selectedTransactions.size}/{transactions.length}
                  </p>
                </div>
                <div>
                  <p style={{ fontSize: 11, color: auroraColors.text.tertiary, margin: 0 }}>Income</p>
                  <p style={{ fontSize: 16, fontWeight: 600, color: auroraColors.income.mint, margin: '4px 0 0' }}>
                    {formatCurrency(totals.income)}
                  </p>
                </div>
                <div>
                  <p style={{ fontSize: 11, color: auroraColors.text.tertiary, margin: 0 }}>Expense</p>
                  <p style={{ fontSize: 16, fontWeight: 600, color: auroraColors.spending.coral, margin: '4px 0 0' }}>
                    {formatCurrency(totals.expense)}
                  </p>
                </div>
              </div>
            </div>

            {/* Select All Toggle */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}>
              <button
                onClick={toggleAll}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 12px',
                  background: auroraColors.elevated,
                  border: `1px solid ${auroraColors.glass.border}`,
                  borderRadius: 8,
                  color: auroraColors.text.secondary,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                {selectedTransactions.size === transactions.length ? (
                  <><X size={14} /> Deselect All</>
                ) : (
                  <><Check size={14} /> Select All</>
                )}
              </button>
              
              <span style={{ fontSize: 12, color: auroraColors.text.tertiary }}>
                Auto-detected categories
              </span>
            </div>

            {/* Transaction List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 100 }}>
              {transactions.map((t, index) => {
                const isSelected = selectedTransactions.has(index);
                const category = findCategory(t.description, t.type);
                
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => toggleTransaction(index)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 16,
                      background: isSelected ? `${auroraColors.primary.cyan}10` : auroraColors.elevated,
                      border: `1px solid ${isSelected ? auroraColors.primary.cyan : auroraColors.glass.border}`,
                      borderRadius: 12,
                      cursor: 'pointer',
                      opacity: isSelected ? 1 : 0.6,
                    }}
                  >
                    {/* Checkbox */}
                    <div style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      background: isSelected ? auroraColors.primary.cyan : 'transparent',
                      border: `2px solid ${isSelected ? auroraColors.primary.cyan : auroraColors.glass.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      {isSelected && <Check size={14} color={auroraColors.void} />}
                    </div>

                    {/* Icon */}
                    <div style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      background: t.type === 'income' 
                        ? `${auroraColors.income.mint}20`
                        : `${auroraColors.spending.coral}20`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                    }}>
                      {category?.icon || (t.type === 'income' ? '💰' : '💳')}
                    </div>

                    {/* Details */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{
                        fontSize: 14,
                        fontWeight: 500,
                        color: auroraColors.text.primary,
                        margin: 0,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}>
                        {t.description}
                      </p>
                      <p style={{
                        fontSize: 12,
                        color: auroraColors.text.tertiary,
                        margin: '4px 0 0',
                      }}>
                        <Calendar size={10} style={{ display: 'inline', marginRight: 4 }} />
                        {t.date}
                        {category && (
                          <>
                            {' • '}
                            <span style={{ color: category.color }}>{category.name}</span>
                          </>
                        )}
                      </p>
                    </div>

                    {/* Amount */}
                    <p style={{
                      fontSize: 15,
                      fontWeight: 600,
                      color: t.type === 'income' ? auroraColors.income.mint : auroraColors.spending.coral,
                      margin: 0,
                    }}>
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* IMPORTING - Progress */}
        {status === 'importing' && (
          <motion.div
            key="importing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              textAlign: 'center',
              padding: 48,
            }}
          >
            <div style={{
              width: 200,
              height: 6,
              background: auroraColors.elevated,
              borderRadius: 3,
              margin: '0 auto 24px',
              overflow: 'hidden',
            }}>
              <motion.div
                style={{
                  height: '100%',
                  background: `linear-gradient(90deg, ${auroraColors.primary.cyan}, ${auroraColors.primary.blue})`,
                  borderRadius: 3,
                }}
                initial={{ width: 0 }}
                animate={{ width: `${importProgress}%` }}
              />
            </div>
            <p style={{ color: auroraColors.text.secondary }}>
              Importing {importedCount} of {selectedTransactions.size} transactions...
            </p>
          </motion.div>
        )}

        {/* COMPLETED */}
        {status === 'completed' && (
          <motion.div
            key="completed"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              textAlign: 'center',
              padding: 48,
            }}
          >
            <div style={{
              width: 80,
              height: 80,
              borderRadius: 24,
              background: `linear-gradient(135deg, ${auroraColors.income.mint}, ${auroraColors.primary.cyan})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
            }}>
              <Check size={40} color={auroraColors.void} />
            </div>
            <h3 style={{
              fontSize: 20,
              fontWeight: 600,
              color: auroraColors.text.primary,
              margin: '0 0 8px',
            }}>
              Import Complete!
            </h3>
            <p style={{ color: auroraColors.text.secondary, margin: '0 0 24px' }}>
              {importedCount} transactions added successfully
            </p>
            <button
              onClick={() => navigate('/')}
              style={{
                padding: '14px 32px',
                background: auroraColors.primary.cyan,
                border: 'none',
                borderRadius: 12,
                color: auroraColors.void,
                fontSize: 16,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Go to Dashboard
            </button>
          </motion.div>
        )}

        {/* ERROR */}
        {status === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              textAlign: 'center',
              padding: 32,
            }}
          >
            <AlertCircle size={48} color={auroraColors.spending.coral} style={{ marginBottom: 16 }} />
            <h3 style={{
              fontSize: 18,
              fontWeight: 600,
              color: auroraColors.text.primary,
              margin: '0 0 8px',
            }}>
              Import Failed
            </h3>
            <p style={{ 
              color: auroraColors.text.secondary, 
              margin: '0 0 24px',
              fontSize: 14,
              whiteSpace: 'pre-line',
            }}>
              {errorMessage}
            </p>
            <button
              onClick={handleReset}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 24px',
                background: auroraColors.elevated,
                border: `1px solid ${auroraColors.glass.border}`,
                borderRadius: 12,
                color: auroraColors.text.primary,
                fontSize: 14,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Import Button - Fixed Bottom */}
      {status === 'preview' && selectedTransactions.size > 0 && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            padding: '16px',
            background: `${auroraColors.void}F0`,
            backdropFilter: 'blur(10px)',
            borderTop: `1px solid ${auroraColors.glass.border}`,
            zIndex: 100,
          }}
        >
          <button
            onClick={handleImport}
            style={{
              width: '100%',
              padding: '16px',
              background: auroraColors.primary.cyan,
              border: 'none',
              borderRadius: 12,
              color: auroraColors.void,
              fontSize: 16,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Wallet size={20} />
            Import {selectedTransactions.size} Transactions
          </button>
        </motion.div>
      )}
    </div>
  );
}
