/**
 * Scanner Slice
 * Manages receipt scanning state and OCR processing
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { OCRResult, ReceiptData } from '../../types';

interface ScannerState {
  isScanning: boolean;
  isProcessing: boolean;
  progress: number;
  status: string;
  capturedImage: string | null;
  ocrResult: OCRResult | null;
  extractedData: Partial<ReceiptData> | null;
  error: string | null;
}

const initialState: ScannerState = {
  isScanning: false,
  isProcessing: false,
  progress: 0,
  status: '',
  capturedImage: null,
  ocrResult: null,
  extractedData: null,
  error: null,
};

// Async thunk for OCR processing
export const processReceipt = createAsyncThunk(
  'scanner/processReceipt',
  async (imageFile: File, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('receipt', imageFile);
      
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
      });
      
      if (!response.ok) throw new Error('OCR processing failed');
      return await response.json();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

const scannerSlice = createSlice({
  name: 'scanner',
  initialState,
  reducers: {
    startScanning: (state) => {
      state.isScanning = true;
      state.isProcessing = false;
      state.progress = 0;
      state.status = 'Position receipt in frame';
      state.error = null;
    },
    captureImage: (state, action: PayloadAction<string>) => {
      state.capturedImage = action.payload;
      state.isScanning = false;
      state.isProcessing = true;
      state.progress = 10;
      state.status = 'Processing image...';
    },
    setScanProgress: (state, action: PayloadAction<number>) => {
      state.progress = action.payload;
    },
    setScanStatus: (state, action: PayloadAction<string>) => {
      state.status = action.payload;
    },
    setOCRResult: (state, action: PayloadAction<OCRResult>) => {
      state.ocrResult = action.payload;
      state.extractedData = action.payload.structuredData || null;
      state.isProcessing = false;
      state.progress = 100;
    },
    updateExtractedData: (state, action: PayloadAction<Partial<ReceiptData>>) => {
      state.extractedData = { ...state.extractedData, ...action.payload };
    },
    resetScanner: (state) => {
      state.isScanning = false;
      state.isProcessing = false;
      state.progress = 0;
      state.status = '';
      state.capturedImage = null;
      state.ocrResult = null;
      state.extractedData = null;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(processReceipt.pending, (state) => {
        state.isProcessing = true;
        state.progress = 30;
        state.status = 'Analyzing receipt...';
      })
      .addCase(processReceipt.fulfilled, (state, action) => {
        state.ocrResult = action.payload.data;
        state.extractedData = action.payload.data.structuredData;
        state.isProcessing = false;
        state.progress = 100;
        state.status = 'Scan complete';
      })
      .addCase(processReceipt.rejected, (state, action) => {
        state.isProcessing = false;
        state.error = action.payload as string;
        state.status = 'Scan failed';
      });
  },
});

export const {
  startScanning,
  captureImage,
  setScanProgress,
  setScanStatus,
  setOCRResult,
  updateExtractedData,
  resetScanner,
  clearError,
} = scannerSlice.actions;

export default scannerSlice.reducer;
