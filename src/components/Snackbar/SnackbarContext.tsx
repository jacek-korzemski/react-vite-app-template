import React, { createContext, useContext, useState, useCallback } from 'react';
import styled, { keyframes } from 'styled-components';
import { createPortal } from 'react-dom';

// Types
type SnackbarType = 'info' | 'success' | 'warning' | 'error';

interface SnackbarItem {
  id: string;
  message: React.ReactNode;
  type: SnackbarType;
  duration?: number; // 0 or undefined for manual dismiss
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface SnackbarContextType {
  showSnackbar: (options: Omit<SnackbarItem, 'id'>) => string;
  hideSnackbar: (id: string) => void;
  hideAll: () => void;
}

const SnackbarContext = createContext<SnackbarContextType | null>(null);

// Styled components
const slideIn = keyframes`
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
`;

const slideOut = keyframes`
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
`;

const SnackbarContainer = styled.div`
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: ${({ theme }) => theme.zIndex.snackbar};
  display: flex;
  flex-direction: column-reverse;
  gap: 8px;
  max-height: calc(100vh - 48px);
  overflow-y: auto;
  pointer-events: none;
  
  &::-webkit-scrollbar {
    display: none;
  }
`;

interface SnackbarItemStyledProps {
  $type: SnackbarType;
  $isExiting?: boolean;
}

const SnackbarItemStyled = styled.div<SnackbarItemStyledProps>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => `${theme.spacing.md} ${theme.spacing.lg}`};
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  min-width: 300px;
  max-width: 500px;
  pointer-events: auto;
  animation: ${({ $isExiting }) => $isExiting ? slideOut : slideIn} 0.3s ease forwards;
  
  border-left: 4px solid ${({ $type, theme }) => {
    switch ($type) {
      case 'success': return theme.colors.success;
      case 'warning': return theme.colors.warning;
      case 'error': return theme.colors.error;
      default: return theme.colors.info;
    }
  }};
`;

const SnackbarIcon = styled.div<{ $type: SnackbarType }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  color: ${({ $type, theme }) => {
    switch ($type) {
      case 'success': return theme.colors.success;
      case 'warning': return theme.colors.warning;
      case 'error': return theme.colors.error;
      default: return theme.colors.info;
    }
  }};
`;

const SnackbarMessage = styled.div`
  flex: 1;
  font-size: ${({ theme }) => theme.fontSize.md};
  color: ${({ theme }) => theme.colors.text};
`;

const SnackbarAction = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.primary};
  font-size: ${({ theme }) => theme.fontSize.md};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
  cursor: pointer;
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  transition: background-color ${({ theme }) => theme.transitions.fast};
  
  &:hover {
    background-color: ${({ theme }) => theme.colors.surfaceHover};
  }
`;

const CloseButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  transition: all ${({ theme }) => theme.transitions.fast};
  flex-shrink: 0;
  
  &:hover {
    background-color: ${({ theme }) => theme.colors.surfaceHover};
    color: ${({ theme }) => theme.colors.text};
  }
`;

const ProgressBar = styled.div<{ $duration: number }>`
  position: absolute;
  bottom: 0;
  left: 0;
  height: 3px;
  background-color: ${({ theme }) => theme.colors.primary};
  animation: shrink ${({ $duration }) => $duration}ms linear forwards;
  
  @keyframes shrink {
    from { width: 100%; }
    to { width: 0%; }
  }
`;

// Icons
const InfoIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v4a1 1 0 102 0V7zm-1 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd"/>
  </svg>
);

const SuccessIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
  </svg>
);

const WarningIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
  </svg>
);

const ErrorIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
  </svg>
);

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path d="M8 8.707l3.646 3.647.708-.707L8.707 8l3.647-3.646-.707-.708L8 7.293 4.354 3.646l-.708.708L7.293 8l-3.647 3.646.708.708L8 8.707z"/>
  </svg>
);

const getIcon = (type: SnackbarType) => {
  switch (type) {
    case 'success': return <SuccessIcon />;
    case 'warning': return <WarningIcon />;
    case 'error': return <ErrorIcon />;
    default: return <InfoIcon />;
  }
};

// Snackbar Item Component
interface SnackbarItemComponentProps {
  item: SnackbarItem;
  onClose: (id: string) => void;
}

const SnackbarItemComponent: React.FC<SnackbarItemComponentProps> = ({ item, onClose }) => {
  const [isExiting, setIsExiting] = React.useState(false);
  const timeoutRef = React.useRef<NodeJS.Timeout>(null);

  const handleClose = React.useCallback(() => {
    setIsExiting(true);
    setTimeout(() => onClose(item.id), 300);
  }, [item.id, onClose]);

  React.useEffect(() => {
    if (item.duration && item.duration > 0) {
      timeoutRef.current = setTimeout(handleClose, item.duration);
      return () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    }
  }, [item.duration, handleClose]);

  return (
    <SnackbarItemStyled $type={item.type} $isExiting={isExiting} style={{ position: 'relative' }}>
      <SnackbarIcon $type={item.type}>{getIcon(item.type)}</SnackbarIcon>
      <SnackbarMessage>{item.message}</SnackbarMessage>
      {item.action && (
        <SnackbarAction onClick={() => {
          item.action!.onClick();
          handleClose();
        }}>
          {item.action.label}
        </SnackbarAction>
      )}
      <CloseButton onClick={handleClose}>
        <CloseIcon />
      </CloseButton>
      {item.duration && item.duration > 0 && (
        <ProgressBar $duration={item.duration} />
      )}
    </SnackbarItemStyled>
  );
};

// Provider
interface SnackbarProviderProps {
  children: React.ReactNode;
  maxSnackbars?: number;
}

export const SnackbarProvider: React.FC<SnackbarProviderProps> = ({ 
  children, 
  maxSnackbars = 5 
}) => {
  const [snackbars, setSnackbars] = useState<SnackbarItem[]>([]);

  const showSnackbar = useCallback((options: Omit<SnackbarItem, 'id'>) => {
    const id = `snackbar-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newSnackbar: SnackbarItem = { ...options, id };
    
    setSnackbars(prev => {
      const updated = [...prev, newSnackbar];
      // Limit max snackbars
      if (updated.length > maxSnackbars) {
        return updated.slice(-maxSnackbars);
      }
      return updated;
    });
    
    return id;
  }, [maxSnackbars]);

  const hideSnackbar = useCallback((id: string) => {
    setSnackbars(prev => prev.filter(s => s.id !== id));
  }, []);

  const hideAll = useCallback(() => {
    setSnackbars([]);
  }, []);

  return (
    <SnackbarContext.Provider value={{ showSnackbar, hideSnackbar, hideAll }}>
      {children}
      {createPortal(
        <SnackbarContainer>
          {snackbars.map(snackbar => (
            <SnackbarItemComponent
              key={snackbar.id}
              item={snackbar}
              onClose={hideSnackbar}
            />
          ))}
        </SnackbarContainer>,
        document.body
      )}
    </SnackbarContext.Provider>
  );
};

// Hook
export const useSnackbar = () => {
  const context = useContext(SnackbarContext);
  if (!context) {
    throw new Error('useSnackbar must be used within a SnackbarProvider');
  }
  return context;
};