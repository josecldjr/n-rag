import { useRef, useEffect, useCallback } from 'react';

interface UseAutoScrollOptions {
  threshold?: number;
  delay?: number;
}

export function useAutoScroll(options: UseAutoScrollOptions = {}) {
  const { threshold = 100, delay = 100 } = options;

  const containerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef(true);

  const scrollToBottom = useCallback((force = false) => {
    if (!force && !shouldAutoScrollRef.current) return;

    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, delay);
  }, [delay]);

  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < threshold;
    shouldAutoScrollRef.current = isNearBottom;
  }, [threshold]);

  // Setup scroll listener
  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [handleScroll]);

  const enableAutoScroll = useCallback(() => {
    shouldAutoScrollRef.current = true;
  }, []);

  const isNearBottom = useCallback(() => {
    if (!containerRef.current) return false;
    const container = containerRef.current;
    return container.scrollHeight - container.scrollTop - container.clientHeight < threshold;
  }, [threshold]);

  return {
    containerRef,
    messagesEndRef,
    scrollToBottom,
    enableAutoScroll,
    isNearBottom,
  };
}
