import React, { useState, useRef, useCallback, useEffect } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { createPortal } from 'react-dom';

type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

interface TooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  position?: TooltipPosition;
  delay?: number;
  disabled?: boolean;
}

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

interface TooltipContentProps {
  $position: TooltipPosition;
  $coords: { x: number; y: number };
}

const TooltipContent = styled.div<TooltipContentProps>`
  position: fixed;
  z-index: ${({ theme }) => theme.zIndex.tooltip};
  background-color: ${({ theme }) => theme.colors.backgroundLighter};
  color: ${({ theme }) => theme.colors.text};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: ${({ theme }) => theme.fontSize.sm};
  box-shadow: ${({ theme }) => theme.shadows.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  max-width: 300px;
  word-wrap: break-word;
  animation: ${fadeIn} 0.15s ease;
  pointer-events: none;
  
  left: ${({ $coords }) => $coords.x}px;
  top: ${({ $coords }) => $coords.y}px;
  
  ${({ $position }) => {
    switch ($position) {
      case 'top':
        return css`
          transform: translateX(-50%) translateY(-100%);
          margin-top: -8px;
        `;
      case 'bottom':
        return css`
          transform: translateX(-50%);
          margin-top: 8px;
        `;
      case 'left':
        return css`
          transform: translateX(-100%) translateY(-50%);
          margin-left: -8px;
        `;
      case 'right':
        return css`
          transform: translateY(-50%);
          margin-left: 8px;
        `;
    }
  }}
  
  &::before {
    content: '';
    position: absolute;
    border: 6px solid transparent;
    
    ${({ $position, theme }) => {
      switch ($position) {
        case 'top':
          return css`
            bottom: -12px;
            left: 50%;
            transform: translateX(-50%);
            border-top-color: ${theme.colors.border};
          `;
        case 'bottom':
          return css`
            top: -12px;
            left: 50%;
            transform: translateX(-50%);
            border-bottom-color: ${theme.colors.border};
          `;
        case 'left':
          return css`
            right: -12px;
            top: 50%;
            transform: translateY(-50%);
            border-left-color: ${theme.colors.border};
          `;
        case 'right':
          return css`
            left: -12px;
            top: 50%;
            transform: translateY(-50%);
            border-right-color: ${theme.colors.border};
          `;
      }
    }}
  }
`;

const TriggerWrapper = styled.div`
  display: inline-block;
`;

export const Tooltip: React.FC<TooltipProps> = ({
  children,
  content,
  position = 'top',
  delay = 300,
  disabled = false,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showTooltip = useCallback(() => {
    if (disabled) return;
    
    timeoutRef.current = setTimeout(() => {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        
        let x = 0;
        let y = 0;
        
        switch (position) {
          case 'top':
            x = rect.left + rect.width / 2;
            y = rect.top;
            break;
          case 'bottom':
            x = rect.left + rect.width / 2;
            y = rect.bottom;
            break;
          case 'left':
            x = rect.left;
            y = rect.top + rect.height / 2;
            break;
          case 'right':
            x = rect.right;
            y = rect.top + rect.height / 2;
            break;
        }
        
        setCoords({ x, y });
        setIsVisible(true);
      }
    }, delay);
  }, [disabled, delay, position]);

  const hideTooltip = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <>
      <TriggerWrapper
        ref={triggerRef}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
      >
        {children}
      </TriggerWrapper>
      
      {isVisible && createPortal(
        <TooltipContent $position={position} $coords={coords}>
          {content}
        </TooltipContent>,
        document.body
      )}
    </>
  );
};