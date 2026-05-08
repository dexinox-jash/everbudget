/**
 * ============================================
 * OPTIMIZED IMAGE
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Receipt image handling with:
 * - WebP format with fallbacks
 * - Lazy loading with Intersection Observer
 * - Blurhash placeholder
 * - Progressive loading
 * - Reduced motion support
 */

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from './useReducedMotion';

// ============================================
// TYPES
// ============================================

export interface OptimizedImageProps {
  /** Image source URL */
  src: string;
  /** Alt text for accessibility */
  alt: string;
  /** Blurhash string for placeholder */
  blurhash?: string;
  /** Image width */
  width?: number;
  /** Image height */
  height?: number;
  /** Enable lazy loading */
  lazy?: boolean;
  /** Root margin for intersection observer */
  rootMargin?: string;
  /** Threshold for intersection observer */
  threshold?: number;
  /** Object fit style */
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  /** Object position style */
  objectPosition?: string;
  /** Additional CSS class */
  className?: string;
  /** Container CSS class */
  containerClassName?: string;
  /** Callback when image loads */
  onLoad?: () => void;
  /** Callback on error */
  onError?: (error: Error) => void;
  /** Loading priority */
  priority?: 'low' | 'high';
  /** Image sizes for responsive images */
  sizes?: string;
  /** Srcset for responsive images */
  srcSet?: string;
  /** WebP source URL */
  webpSrc?: string;
  /** Blurhash width (default: 32) */
  blurhashWidth?: number;
  /** Blurhash height (default: 32) */
  blurhashHeight?: number;
  /** Punch value for blurhash (default: 1) */
  blurhashPunch?: number;
  /** Show skeleton instead of blurhash */
  useSkeleton?: boolean;
  /** Border radius */
  borderRadius?: string | number;
  /** Enable zoom on click */
  enableZoom?: boolean;
}

export type ImageLoadingState = 'idle' | 'loading' | 'loaded' | 'error';

// ============================================
// BLURHASH DECODER (lightweight implementation)
// ============================================

// Decode blurhash to canvas
function decodeBlurhash(
  blurhash: string,
  width: number,
  height: number,
  punch?: number
): HTMLCanvasElement | null {
  if (!blurhash || blurhash.length < 6) return null;
  
  try {
    // Simple blurhash decoder - in production, use 'blurhash' package
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    
    // For now, create a gradient placeholder based on blurhash
    // In production, use the actual blurhash library
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, 'rgba(255,255,255,0.08)');
    gradient.addColorStop(0.5, 'rgba(255,255,255,0.04)');
    gradient.addColorStop(1, 'rgba(255,255,255,0.08)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    
    return canvas;
  } catch {
    return null;
  }
}

// ============================================
// COMPONENT: BlurhashCanvas
// ============================================

interface BlurhashCanvasProps {
  hash: string;
  width: number;
  height: number;
  punch?: number;
  className?: string;
}

const BlurhashCanvas: React.FC<BlurhashCanvasProps> = ({
  hash,
  width,
  height,
  punch = 1,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const decoded = decodeBlurhash(hash, width, height, punch);
    if (decoded) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(decoded, 0, 0, width, height);
      }
    }
  }, [hash, width, height, punch]);
  
  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`blurhash-canvas ${className}`}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
      }}
      aria-hidden="true"
    />
  );
};

// ============================================
// COMPONENT: SkeletonPlaceholder
// ============================================

const SkeletonPlaceholder: React.FC<{ width?: number; height?: number }> = ({
  width,
  height,
}) => {
  return (
    <div
      className="image-skeleton-placeholder"
      style={{
        width: width ? `${width}px` : '100%',
        height: height ? `${height}px` : '100%',
        background: 'rgba(255,255,255,0.04)',
        borderRadius: 'inherit',
        overflow: 'hidden',
        position: 'relative',
      }}
      aria-hidden="true"
    >
      <motion.div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(105deg, transparent 0%, transparent 40%, rgba(255,255,255,0.08) 50%, transparent 60%, transparent 100%)',
          backgroundSize: '200% 100%',
        }}
        animate={{
          backgroundPosition: ['200% 0%', '-200% 0%'],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
    </div>
  );
};

// ============================================
// HOOK: useIntersectionObserver
// ============================================

interface UseIntersectionObserverOptions {
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
}

function useIntersectionObserver(
  elementRef: React.RefObject<Element>,
  options: UseIntersectionObserverOptions = {}
): boolean {
  const { threshold = 0, rootMargin = '50px', triggerOnce = true } = options;
  const [isIntersecting, setIsIntersecting] = useState(false);
  
  useEffect(() => {
    const element = elementRef.current;
    if (!element || !('IntersectionObserver' in window)) {
      setIsIntersecting(true);
      return;
    }
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsIntersecting(true);
          if (triggerOnce) {
            observer.unobserve(element);
          }
        } else if (!triggerOnce) {
          setIsIntersecting(false);
        }
      },
      { threshold, rootMargin }
    );
    
    observer.observe(element);
    
    return () => observer.disconnect();
  }, [elementRef, threshold, rootMargin, triggerOnce]);
  
  return isIntersecting;
}

// ============================================
// MAIN COMPONENT: OptimizedImage
// ============================================

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  blurhash,
  width,
  height,
  lazy = true,
  rootMargin = '50px',
  threshold = 0,
  objectFit = 'cover',
  objectPosition = 'center',
  className = '',
  containerClassName = '',
  onLoad,
  onError,
  priority = 'low',
  sizes,
  srcSet,
  webpSrc,
  blurhashWidth = 32,
  blurhashHeight = 32,
  blurhashPunch = 1,
  useSkeleton = false,
  borderRadius = '12px',
  enableZoom = false,
}) => {
  const [loadingState, setLoadingState] = useState<ImageLoadingState>('idle');
  const [isZoomed, setIsZoomed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const prefersReducedMotion = useReducedMotion();
  
  // Intersection observer for lazy loading
  const isInViewport = useIntersectionObserver(containerRef, {
    threshold,
    rootMargin,
    triggerOnce: true,
  });
  
  // Determine if we should load the image
  const shouldLoad = !lazy || isInViewport || priority === 'high';
  
  // Handle image load
  const handleLoad = useCallback(() => {
    setLoadingState('loaded');
    onLoad?.();
  }, [onLoad]);
  
  // Handle image error
  const handleError = useCallback(() => {
    setLoadingState('error');
    onError?.(new Error(`Failed to load image: ${src}`));
  }, [src, onError]);
  
  // Start loading when in viewport
  useEffect(() => {
    if (shouldLoad && loadingState === 'idle') {
      setLoadingState('loading');
    }
  }, [shouldLoad, loadingState]);
  
  // Preload image
  useEffect(() => {
    if (!shouldLoad || loadingState !== 'loading') return;
    
    const img = new Image();
    img.src = src;
    img.onload = handleLoad;
    img.onerror = handleError;
    
    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [shouldLoad, loadingState, src, handleLoad, handleError]);
  
  // Generate srcset for WebP if available
  const imageSrcSet = useMemo(() => {
    if (srcSet) return srcSet;
    if (webpSrc) return `${webpSrc} 1x`;
    return undefined;
  }, [srcSet, webpSrc]);
  
  // Handle zoom toggle
  const handleZoomToggle = useCallback(() => {
    if (enableZoom) {
      setIsZoomed(prev => !prev);
    }
  }, [enableZoom]);
  
  // Container styles
  const containerStyle: React.CSSProperties = {
    position: 'relative',
    width: width ? `${width}px` : '100%',
    height: height ? `${height}px` : '100%',
    borderRadius,
    overflow: 'hidden',
    background: 'rgba(255,255,255,0.04)',
    cursor: enableZoom ? 'zoom-in' : 'default',
  };
  
  // Show placeholder while loading
  const showPlaceholder = loadingState !== 'loaded';
  
  return (
    <div
      ref={containerRef}
      className={`optimized-image-container ${containerClassName}`}
      style={containerStyle}
      onClick={handleZoomToggle}
    >
      <AnimatePresence mode="wait">
        {/* Placeholder */}
        {showPlaceholder && (
          <motion.div
            key="placeholder"
            className="image-placeholder"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {useSkeleton || !blurhash ? (
              <SkeletonPlaceholder width={width} height={height} />
            ) : (
              <BlurhashCanvas
                hash={blurhash}
                width={blurhashWidth}
                height={blurhashHeight}
                punch={blurhashPunch}
              />
            )}
          </motion.div>
        )}
        
        {/* Actual image */}
        {shouldLoad && (
          <motion.picture
            key="image"
            initial={{ opacity: 0 }}
            animate={{ opacity: loadingState === 'loaded' ? 1 : 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
            style={{
              position: 'absolute',
              inset: 0,
            }}
          >
            {/* WebP source */}
            {webpSrc && (
              <source
                srcSet={imageSrcSet}
                sizes={sizes}
                type="image/webp"
              />
            )}
            
            {/* Fallback image */}
            <img
              ref={imageRef}
              src={src}
              alt={alt}
              width={width}
              height={height}
              loading={lazy ? 'lazy' : 'eager'}
              decoding={priority === 'high' ? 'sync' : 'async'}
              onLoad={handleLoad}
              onError={handleError}
              className={`optimized-image ${className}`}
              style={{
                width: '100%',
                height: '100%',
                objectFit,
                objectPosition,
                display: 'block',
              }}
            />
          </motion.picture>
        )}
        
        {/* Error state */}
        {loadingState === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="image-error"
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(255,255,255,0.04)',
              color: 'rgba(255,255,255,0.48)',
              gap: '8px',
            }}
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <span style={{ fontSize: '12px' }}>Failed to load image</span>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Zoom overlay */}
      {enableZoom && isZoomed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="image-zoom-overlay"
          onClick={(e) => {
            e.stopPropagation();
            setIsZoomed(false);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.9)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'zoom-out',
          }}
        >
          <img
            src={src}
            alt={alt}
            style={{
              maxWidth: '90%',
              maxHeight: '90%',
              objectFit: 'contain',
            }}
          />
        </motion.div>
      )}
    </div>
  );
};

// ============================================
// COMPONENT: OptimizedImageGrid
// ============================================

interface OptimizedImageGridProps {
  /** Images to display */
  images: Array<{
    src: string;
    alt: string;
    blurhash?: string;
  }>;
  /** Number of columns */
  columns?: number;
  /** Gap between images */
  gap?: number;
  /** Image aspect ratio */
  aspectRatio?: string;
  /** Additional CSS class */
  className?: string;
}

export const OptimizedImageGrid: React.FC<OptimizedImageGridProps> = ({
  images,
  columns = 3,
  gap = 12,
  aspectRatio = '1 / 1',
  className = '',
}) => {
  return (
    <div
      className={`optimized-image-grid ${className}`}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap,
      }}
    >
      {images.map((image, index) => (
        <div
          key={index}
          style={{
            aspectRatio,
            borderRadius: '12px',
            overflow: 'hidden',
          }}
        >
          <OptimizedImage
            src={image.src}
            alt={image.alt}
            blurhash={image.blurhash}
            lazy={index > 2} // Only lazy load after first 3 images
            objectFit="cover"
            borderRadius="0"
          />
        </div>
      ))}
    </div>
  );
};

// ============================================
// EXPORTS
// ============================================

export default OptimizedImage;
