import { useState, useEffect, useCallback } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface PWAState {
  /** Whether the app can be installed (install prompt is available) */
  canInstall: boolean;
  /** Whether the app is already installed */
  isInstalled: boolean;
  /** Whether the app is running in standalone mode (installed) */
  isStandalone: boolean;
  /** Function to trigger the install prompt */
  install: () => Promise<void>;
  /** Error message if something went wrong */
  error: string | null;
}

/**
 * Custom hook for PWA install functionality
 * 
 * @example
 * ```tsx
 * function InstallButton() {
 *   const { canInstall, isInstalled, install } = usePWA();
 *   
 *   if (isInstalled) return <p>App is installed!</p>;
 *   if (!canInstall) return null;
 *   
 *   return <button onClick={install}>Install App</button>;
 * }
 * ```
 */
export function usePWA(): PWAState {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if running in standalone mode
  const isStandalone = useCallback((): boolean => {
    if (typeof window === 'undefined') return false;
    
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  }, []);

  useEffect(() => {
    // Check initial installation status
    setIsInstalled(isStandalone());

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Store the event for later use
      setInstallPrompt(e as BeforeInstallPromptEvent);
      setError(null);
    };

    // Listen for appinstalled event
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      setError(null);
    };

    // Listen for display mode changes
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      setIsInstalled(e.matches);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    
    // Modern browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleDisplayModeChange);
    } else {
      // Older browsers fallback
      mediaQuery.addListener(handleDisplayModeChange);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleDisplayModeChange);
      } else {
        mediaQuery.removeListener(handleDisplayModeChange);
      }
    };
  }, [isStandalone]);

  const install = useCallback(async (): Promise<void> => {
    if (!installPrompt) {
      setError('Install prompt is not available');
      return;
    }

    try {
      // Show the install prompt
      await installPrompt.prompt();
      
      // Wait for the user to respond to the prompt
      const choiceResult = await installPrompt.userChoice;
      
      if (choiceResult.outcome === 'accepted') {
        setInstallPrompt(null);
        setError(null);
      } else {
        setError('User dismissed the install prompt');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to install app');
    }
  }, [installPrompt]);

  return {
    canInstall: !!installPrompt,
    isInstalled,
    isStandalone: isStandalone(),
    install,
    error,
  };
}

export default usePWA;
