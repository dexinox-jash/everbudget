/**
 * Scanner Page
 * AI Receipt scanning with drag-drop and camera upload
 */

import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { Camera, Upload, X, Check, Scan, Loader2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@store';
import { 
  startScanning, 
  captureImage, 
  setScanStatus,
  resetScanner,
  processReceipt 
} from '@store/slices/scannerSlice';
import { AnimatedButton } from '@components/common/AnimatedButton';
import { AnimatedCard } from '@components/common/AnimatedCard';

const SCAN_STATUSES = [
  'Detecting receipt edges...',
  'Enhancing image quality...',
  'Extracting text...',
  'Identifying merchant...',
  'Parsing items...',
  'Calculating totals...',
  'Categorizing expense...',
  'Finalizing...',
];

export const ScannerPage = () => {
  const dispatch = useAppDispatch();
  const { isProcessing, progress, status, capturedImage, extractedData } = useAppSelector((state) => state.scanner);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      dispatch(captureImage(url));
      
      // Simulate processing
      simulateProcessing();
    }
  }, [dispatch]);
  
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
  });
  
  const simulateProcessing = () => {
    let step = 0;
    const interval = setInterval(() => {
      if (step < SCAN_STATUSES.length) {
        dispatch(setScanStatus(SCAN_STATUSES[step]));
        step++;
      } else {
        clearInterval(interval);
      }
    }, 600);
  };
  
  const handleReset = () => {
    dispatch(resetScanner());
    setPreviewUrl(null);
  };
  
  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-3xl font-display font-bold text-foreground">AI Receipt Scanner</h1>
        <p className="text-muted-foreground mt-2">
          Upload or capture a receipt and let AI extract the details automatically
        </p>
      </motion.div>
      
      <AnimatePresence mode="wait">
        {!previewUrl ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            {/* Upload Zone */}
            <div
              {...getRootProps()}
              className={`
                relative border-2 border-dashed rounded-3xl p-12
                transition-all duration-300 cursor-pointer
                ${isDragActive 
                  ? 'border-primary-500 bg-primary-500/5' 
                  : 'border-border hover:border-primary-500/50 hover:bg-accent'
                }
              `}
            >
              <input {...getInputProps()} />
              
              <motion.div 
                animate={{ y: isDragActive ? -10 : 0 }}
                className="flex flex-col items-center"
              >
                <div className={`
                  w-24 h-24 rounded-2xl flex items-center justify-center mb-6
                  ${isDragActive ? 'bg-primary-500 text-white' : 'bg-accent text-muted-foreground'}
                  transition-colors duration-300
                `}>
                  <Upload size={40} />
                </div>
                
                <p className="text-xl font-medium text-foreground mb-2">
                  {isDragActive ? 'Drop your receipt here' : 'Drag & drop your receipt'}
                </p>
                <p className="text-muted-foreground mb-6">
                  or click to browse from your computer
                </p>
                
                <AnimatedButton icon={<Camera size={20} />}>
                  Take Photo
                </AnimatedButton>
              </motion.div>
              
              {/* Scan decoration */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
                <motion.div
                  animate={{ 
                    top: ['0%', '100%', '0%'],
                    opacity: [0, 1, 0]
                  }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                  className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary-500 to-transparent"
                />
              </div>
            </div>
            
            {/* Tips */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
              {[
                { title: 'Good Lighting', desc: 'Ensure the receipt is well-lit' },
                { title: 'Flat Surface', desc: 'Place receipt on a flat surface' },
                { title: 'Clear Text', desc: 'Make sure all text is visible' },
              ].map((tip, index) => (
                <AnimatedCard key={tip.title} delay={index * 0.1} className="text-center">
                  <h3 className="font-medium text-foreground mb-1">{tip.title}</h3>
                  <p className="text-sm text-muted-foreground">{tip.desc}</p>
                </AnimatedCard>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {/* Image Preview */}
            <AnimatedCard className="relative overflow-hidden">
              <img 
                src={previewUrl} 
                alt="Receipt preview" 
                className="w-full h-auto rounded-lg"
              />
              
              {/* Scanning overlay */}
              {isProcessing && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <div className="text-center text-white">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    >
                      <Scan size={48} className="mx-auto mb-4" />
                    </motion.div>
                    <p className="font-medium">{status}</p>
                    <div className="w-48 h-2 bg-white/20 rounded-full mt-4 overflow-hidden">
                      <motion.div
                        className="h-full bg-primary-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}
              
              {/* Close button */}
              <button
                onClick={handleReset}
                className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-lg hover:bg-black/70 transition-colors"
              >
                <X size={20} />
              </button>
            </AnimatedCard>
            
            {/* Extracted Data */}
            <div className="space-y-4">
              <AnimatedCard delay={0.1}>
                <h3 className="text-lg font-semibold mb-4">Extracted Information</h3>
                
                {isProcessing ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4].map((i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="h-12 bg-muted rounded-lg animate-pulse"
                      />
                    ))}
                  </div>
                ) : extractedData ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-accent rounded-lg">
                      <span className="text-muted-foreground">Merchant</span>
                      <span className="font-medium">{extractedData.merchantName}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-accent rounded-lg">
                      <span className="text-muted-foreground">Total</span>
                      <span className="font-medium text-lg">${extractedData.total?.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-accent rounded-lg">
                      <span className="text-muted-foreground">Date</span>
                      <span className="font-medium">{new Date(extractedData.date || '').toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-accent rounded-lg">
                      <span className="text-muted-foreground">Category</span>
                      <span className="font-medium">Coffee & Dining</span>
                    </div>
                    
                    <div className="flex gap-3 pt-4">
                      <AnimatedButton 
                        variant="outline" 
                        className="flex-1"
                        onClick={handleReset}
                      >
                        Retake
                      </AnimatedButton>
                      <AnimatedButton 
                        className="flex-1"
                        icon={<Check size={18} />}
                      >
                        Confirm
                      </AnimatedButton>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Loader2 className="animate-spin mx-auto mb-4" size={32} />
                    <p>Processing your receipt...</p>
                  </div>
                )}
              </AnimatedCard>
              
              {/* Confidence Score */}
              {!isProcessing && extractedData && (
                <AnimatedCard delay={0.2} className="bg-emerald-500/10 border-emerald-500/20">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
                      <Check size={20} className="text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-emerald-600 dark:text-emerald-400">AI Confidence: 94%</p>
                      <p className="text-sm text-muted-foreground">All key fields extracted successfully</p>
                    </div>
                  </div>
                </AnimatedCard>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ScannerPage;
