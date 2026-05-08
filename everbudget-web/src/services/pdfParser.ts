/**
 * 📄 PDF Bank Statement Parser - v4
 * Robust parsing for TD Bank, Scotiabank, and generic formats
 */

import * as pdfjsLib from 'pdfjs-dist';
import PDFWorker from 'pdfjs-dist/build/pdf.worker.min?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = PDFWorker;

export interface ParsedTransaction {
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  rawText: string;
}

export interface ParseResult {
  success: boolean;
  transactions: ParsedTransaction[];
  bankName?: string;
  statementPeriod?: { start: string; end: string };
  openingBalance?: number;
  closingBalance?: number;
  errors: string[];
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

function parseAmount(str: string): number | null {
  const clean = str.replace(/[,\s$€£¥]/g, '');
  const n = parseFloat(clean);
  return isNaN(n) || n <= 0 ? null : n;
}

function formatDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Detect bank from statement text
 */
function detectBank(text: string): { name: string; confidence: number } {
  const lower = text.toLowerCase();
  const checks = [
    { name: 'TD Bank', patterns: ['toronto-dominion', 'td bank', 'td canada trust', 'unlimited chequing', 'branch no', 'account no'] },
    { name: 'Scotiabank', patterns: ['scotiabank', 'bns', 'bank of nova scotia', 'scene+'] },
    { name: 'RBC', patterns: ['royal bank', 'rbc'] },
    { name: 'BMO', patterns: ['bank of montreal', 'bmo'] },
    { name: 'CIBC', patterns: ['cibc', 'imperial bank'] },
    { name: 'Chase', patterns: ['chase', 'jpmorgan'] },
  ];
  
  for (const check of checks) {
    const matches = check.patterns.filter(p => lower.includes(p)).length;
    if (matches > 0) {
      return { name: check.name, confidence: matches };
    }
  }
  
  return { name: 'Unknown', confidence: 0 };
}

/**
 * Check if line should be skipped
 */
function shouldSkipLine(line: string): boolean {
  const skipPatterns = [
    /^page\s+\d+/i,
    /^statement\s+of\s+account/i,
    /^description\s+withdrawals?/i,
    /^branch\s+no/i,
    /^account\s+no/i,
    /starting\s+balance/i,
    /balance\s+forward/i,
    /closing\s+balance/i,
    /fees?\s+(paid|summary)/i,
    /account\s+issued\s+by/i,
    /for\s+your\s+protection/i,
    /please\s+recycle/i,
    /^\d+\.\d+\s+\d+\.\d+\s*$/,  // Just totals like "673.86 246.28"
    /^unlimited\s*\$?\d/i,
    /^transactions\s+\d+\s*x/i,
  ];
  
  return skipPatterns.some(p => p.test(line)) || line.length < 3;
}

/**
 * TD Bank Parser
 * Handles the spaced text format and transaction structure
 */
function parseTDBank(lines: string[], year: number): ParsedTransaction[] {
  const transactions: ParsedTransaction[] = [];
  const seen = new Set<string>();
  
  console.log('[TD Parser] Processing', lines.length, 'lines');
  
  for (const rawLine of lines) {
    // Step 1: Normalize the line by removing extra spaces
    // "U B E R   C A N A D A" -> "UBER CANADA"
    let line = rawLine.replace(/\s+/g, ' ').trim();
    
    if (shouldSkipLine(line)) continue;
    if (line.length < 10) continue;
    
    // Step 2: Look for TD date pattern at end: MMM DD (e.g., "MAY 01", "JUN 15")
    // Pattern: space, 3 letter month, space, 1-2 digits, optional space + OD
    const datePattern = /\s(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s+(\d{1,2})(?:\s+OD)?$/i;
    const dateMatch = line.match(datePattern);
    
    if (!dateMatch) {
      // Try without space: MAY01
      const compactDatePattern = /(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)(\d{1,2})(?:\s*OD)?$/i;
      const compactMatch = line.match(compactDatePattern);
      if (!compactMatch) continue;
      
      // Found compact date format
      const monthIdx = MONTHS.indexOf(compactMatch[1].toLowerCase());
      const day = parseInt(compactMatch[2]);
      if (monthIdx === -1 || day < 1 || day > 31) continue;
      
      // Extract amount and description
      const beforeDate = line.slice(0, line.length - compactMatch[0].length);
      
      // Find all amounts in beforeDate
      const amounts = beforeDate.match(/(\d{1,3},)?\d{1,3}\.\d{2}/g);
      if (!amounts || amounts.length === 0) continue;
      
      const amountStr = amounts[amounts.length - 1];
      const amount = parseAmount(amountStr);
      if (!amount) continue;
      
      // Get description
      const amountIdx = beforeDate.lastIndexOf(amountStr);
      let description = beforeDate.slice(0, amountIdx).trim();
      description = cleanDescription(description);
      
      if (!description || description.length < 2) continue;
      
      const type = determineType(description);
      const uniqueKey = `${year}-${monthIdx}-${day}-${description}-${amount}`;
      if (seen.has(uniqueKey)) continue;
      seen.add(uniqueKey);
      
      transactions.push({
        date: formatDate(year, monthIdx, day),
        description,
        amount,
        type,
        rawText: line.slice(0, 60),
      });
      
      continue;
    }
    
    // Standard format with spaced date
    const monthStr = dateMatch[1].toUpperCase();
    const monthIdx = MONTHS.indexOf(monthStr.toLowerCase());
    const day = parseInt(dateMatch[2]);
    
    if (monthIdx === -1 || day < 1 || day > 31) continue;
    
    // Get content before date
    const beforeDate = line.slice(0, line.length - dateMatch[0].length).trim();
    
    // Remove trailing balance (number before date)
    const balanceMatch = beforeDate.match(/(\d{1,3},)?\d{1,3}\.\d{2}\s*$/);
    let content = beforeDate;
    if (balanceMatch) {
      content = beforeDate.slice(0, beforeDate.length - balanceMatch[0].length).trim();
    }
    
    // Find amount (last number in content)
    const amounts = content.match(/(\d{1,3},)?\d{1,3}\.\d{2}/g);
    if (!amounts || amounts.length === 0) continue;
    
    const amountStr = amounts[amounts.length - 1];
    const amount = parseAmount(amountStr);
    if (!amount) continue;
    
    // Get description
    const amountIdx = content.lastIndexOf(amountStr);
    let description = content.slice(0, amountIdx).trim();
    description = cleanDescription(description);
    
    if (!description || description.length < 2) continue;
    
    const type = determineType(description);
    const uniqueKey = `${year}-${monthIdx}-${day}-${description}-${amount}`;
    if (seen.has(uniqueKey)) continue;
    seen.add(uniqueKey);
    
    transactions.push({
      date: formatDate(year, monthIdx, day),
      description,
      amount,
      type,
      rawText: line.slice(0, 60),
    });
  }
  
  console.log('[TD Parser] Found', transactions.length, 'transactions');
  return transactions;
}

/**
 * Scotiabank Parser
 */
function parseScotiabank(lines: string[], year: number): ParsedTransaction[] {
  const transactions: ParsedTransaction[] = [];
  const seen = new Set<string>();
  
  console.log('[Scotiabank Parser] Processing', lines.length, 'lines');
  
  for (const rawLine of lines) {
    let line = rawLine.replace(/\s+/g, ' ').trim();
    
    if (shouldSkipLine(line)) continue;
    if (line.length < 10) continue;
    
    // Scotiabank format typically: Date Description Amount
    // Date formats: MM/DD/YYYY, MMM DD, DD-MMM
    
    const datePatterns = [
      // MM/DD/YYYY or MM-DD-YYYY
      { regex: /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/, type: 'mdy' },
      // MMM DD (e.g., "May 15")
      { regex: /^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s+(\d{1,2})/i, type: 'md' },
      // DD MMM (e.g., "15 May")
      { regex: /^(\d{1,2})\s+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)/i, type: 'dm' },
    ];
    
    let dateMatch = null;
    let dateType = '';
    
    for (const pattern of datePatterns) {
      dateMatch = line.match(pattern.regex);
      if (dateMatch) {
        dateType = pattern.type;
        break;
      }
    }
    
    if (!dateMatch) continue;
    
    let monthIdx: number, day: number, transYear = year;
    
    if (dateType === 'mdy') {
      monthIdx = parseInt(dateMatch[1]) - 1;
      day = parseInt(dateMatch[2]);
      const y = parseInt(dateMatch[3]);
      if (y < 100) transYear = 2000 + y;
      else transYear = y;
    } else if (dateType === 'md') {
      monthIdx = MONTHS.indexOf(dateMatch[1].toLowerCase());
      day = parseInt(dateMatch[2]);
    } else {
      day = parseInt(dateMatch[1]);
      monthIdx = MONTHS.indexOf(dateMatch[2].toLowerCase());
    }
    
    if (monthIdx === -1 || day < 1 || day > 31) continue;
    
    // Get rest of line after date
    const afterDate = line.slice(dateMatch[0].length).trim();
    
    // Find amount
    const amountMatch = afterDate.match(/(\d{1,3},)?\d{1,3}\.\d{2}/);
    if (!amountMatch) continue;
    
    const amount = parseAmount(amountMatch[0]);
    if (!amount) continue;
    
    // Description is everything between date and amount
    const amountIdx = afterDate.indexOf(amountMatch[0]);
    let description = afterDate.slice(0, amountIdx).trim();
    description = cleanDescription(description);
    
    if (!description || description.length < 2) continue;
    
    const type = determineType(description);
    const uniqueKey = `${transYear}-${monthIdx}-${day}-${description}-${amount}`;
    if (seen.has(uniqueKey)) continue;
    seen.add(uniqueKey);
    
    transactions.push({
      date: formatDate(transYear, monthIdx, day),
      description,
      amount,
      type,
      rawText: line.slice(0, 60),
    });
  }
  
  console.log('[Scotiabank Parser] Found', transactions.length, 'transactions');
  return transactions;
}

/**
 * Generic fallback parser
 */
function parseGeneric(lines: string[], _year: number): ParsedTransaction[] {
  const transactions: ParsedTransaction[] = [];
  const seen = new Set<string>();
  
  for (const rawLine of lines) {
    let line = rawLine.replace(/\s+/g, ' ').trim();
    
    if (shouldSkipLine(line)) continue;
    if (line.length < 10) continue;
    
    // Look for any date pattern
    const dateMatch = line.match(/(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})/) ||
                     line.match(/(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s+(\d{1,2})/i);
    
    if (!dateMatch) continue;
    
    // Find any amount
    const amounts = line.match(/(\d{1,3},)?\d{1,3}\.\d{2}/g);
    if (!amounts || amounts.length === 0) continue;
    
    const amount = parseAmount(amounts[0]);
    if (!amount) continue;
    
    // Simple description extraction
    const desc = line.replace(dateMatch[0], '').replace(amounts[0], '').trim();
    if (!desc || desc.length < 3) continue;
    
    const type = determineType(desc);
    const key = `${line.slice(0, 30)}-${amount}`;
    if (seen.has(key)) continue;
    seen.add(key);
    
    const date = new Date(dateMatch[0]);
    if (isNaN(date.getTime())) continue;
    
    transactions.push({
      date: date.toISOString().split('T')[0],
      description: desc.slice(0, 50),
      amount,
      type,
      rawText: line.slice(0, 60),
    });
  }
  
  return transactions;
}

/**
 * Clean up transaction description
 */
function cleanDescription(desc: string): string {
  return desc
    .replace(/[_*#@]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+V$/i, '')
    .replace(/\s+F$/i, '')
    .replace(/\s+$/g, '')
    .trim()
    .split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Determine if transaction is income or expense
 */
function determineType(description: string): 'income' | 'expense' {
  const lower = description.toLowerCase();
  
  // Income indicators
  const incomeKeywords = [
    'deposit', 'credit', 'refund', 'cashback', 'interest earned',
    'e-transfer received', 'etransfer received',
    'payment received', 'wire received', 'direct deposit'
  ];
  
  // Expense indicators
  const expenseKeywords = [
    'to:', 'to :', 'fee', 'charge', 'withdrawal',
    'payment sent', 'bill payment', 'purchase'
  ];
  
  if (expenseKeywords.some(k => lower.includes(k))) return 'expense';
  if (incomeKeywords.some(k => lower.includes(k))) return 'income';
  
  // Default: if it contains "transfer", check context
  if (lower.includes('transfer')) {
    // E-transfer with codes might be incoming
    if (lower.includes('e-transfer') && /\b(from|[kc]\w|y\w)\b/.test(lower)) {
      return 'income';
    }
    return 'expense';
  }
  
  // Check for common expense merchants
  const expenseMerchants = [
    'uber', 'lyft', 'walmart', 'amazon', 'netflix', 'spotify',
    'tim hortons', 'mcdonalds', 'starbucks', 'shell', 'esso',
    'loblaws', 'sobeys', 'metro', 'dollarama', 'zellers'
  ];
  
  if (expenseMerchants.some(m => lower.includes(m))) return 'expense';
  
  return 'expense'; // Default to expense
}

/**
 * Main PDF parsing function
 */
export async function parseBankStatementPDF(file: File): Promise<ParseResult> {
  const result: ParseResult = {
    success: false,
    transactions: [],
    errors: [],
  };
  
  try {
    console.log('[PDF Parser] Starting:', file.name);
    
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    
    // Extract text from all pages
    const lines: string[] = [];
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      try {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        
        // Process each text item
        const items = content.items as any[];
        let currentLine = '';
        let lastY = 0;
        
        for (const item of items) {
          // Check if this is a new line (Y position changed significantly)
          if (Math.abs(item.transform[5] - lastY) > 3 && currentLine) {
            lines.push(currentLine.trim());
            currentLine = '';
          }
          
          currentLine += ' ' + item.str;
          lastY = item.transform[5];
        }
        
        if (currentLine) {
          lines.push(currentLine.trim());
        }
        
        // Also collect full text for bank detection
        fullText += items.map((item: any) => item.str).join(' ') + ' ';
      } catch (e) {
        console.error(`[PDF Parser] Page ${i} error:`, e);
      }
    }
    
    if (lines.length === 0) {
      result.errors.push('No text could be extracted from the PDF');
      return result;
    }
    
    console.log('[PDF Parser] Extracted', lines.length, 'lines');
    
    // Detect bank
    const bankInfo = detectBank(fullText);
    result.bankName = bankInfo.name;
    console.log('[PDF Parser] Bank:', bankInfo.name, '(confidence:', bankInfo.confidence + ')');
    
    // Extract year from statement
    let year = new Date().getFullYear();
    const yearMatch = fullText.match(/(?:statement|period).*?(20\d{2})/i) || fullText.match(/20\d{2}/);
    if (yearMatch) {
      const y = parseInt(yearMatch[1] || yearMatch[0]);
      if (y >= 2020 && y <= 2030) year = y;
    }
    
    // Try bank-specific parser
    if (bankInfo.name === 'TD Bank') {
      result.transactions = parseTDBank(lines, year);
    } else if (bankInfo.name === 'Scotiabank') {
      result.transactions = parseScotiabank(lines, year);
    }
    
    // Fallback to generic if no transactions found
    if (result.transactions.length === 0) {
      console.log('[PDF Parser] Trying generic parser...');
      result.transactions = parseGeneric(lines, year);
    }
    
    result.success = result.transactions.length > 0;
    
    if (!result.success) {
      result.errors.push('Could not extract transactions. The PDF format may not be supported or the statement is image-based.');
    } else {
      console.log('[PDF Parser] Success! Found', result.transactions.length, 'transactions');
    }
    
  } catch (error) {
    console.error('[PDF Parser] Fatal error:', error);
    result.errors.push(`PDF parsing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
  
  return result;
}

export function getTransactionPreview(transactions: ParsedTransaction[]): ParsedTransaction[] {
  return transactions.slice(0, 5);
}

export function calculateTotals(transactions: ParsedTransaction[]) {
  return {
    income: transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
    expense: transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    count: transactions.length,
  };
}
