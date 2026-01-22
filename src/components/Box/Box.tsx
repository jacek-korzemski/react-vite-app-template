import React from 'react';
import styled, { css } from 'styled-components';

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path d="M8 8.707l3.646 3.647.708-.707L8.707 8l3.647-3.646-.707-.708L8 7.293 4.354 3.646l-.708.708L7.293 8l-3.647 3.646.708.708L8 8.707z"/>
  </svg>
);

const CollapseIcon = ({ isCollapsed }: { isCollapsed: boolean }) => (
  <svg 
    width="16" 
    height="16" 
    viewBox="0 0 16 16" 
    fill="currentColor"
    style={{ transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
  >
    <path d="M5.7 13.7L5 13l4.6-4.6L5 3.7l.7-.7 5.3 5.4-5.3 5.3z"/>
  </svg>
);

interface BoxProps {
  children: React.ReactNode;
  title?: string;
  closable?: boolean;
  collapsible?: boolean;
  onClose?: () => void;
  padding?: string;
  variant?: 'default' | 'elevated' | 'outlined' | 'ghost';
  headerActions?: React.ReactNode;
  footer?: React.ReactNode;
  fullHeight?: boolean;
  maxHeight?: string;
  loading?: boolean;
  className?: string;
}

interface BoxContainerProps {
  $variant: 'default' | 'elevated' | 'outlined' | 'ghost';
  $fullHeight?: boolean;
  $maxHeight?: string;
}

const BoxContainer = styled.div<BoxContainerProps>`
  display: flex;
  flex-direction: column;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  overflow: hidden;
  
  ${({ $fullHeight }) => $fullHeight && css`
    height: 100%;
  `}
  
  ${({ $maxHeight }) => $maxHeight && css`
    max-height: ${$maxHeight};
  `}
  
  ${({ $variant, theme }) => {
    switch ($variant) {
      case 'elevated':
        return css`
          background-color: ${theme.colors.surface};
          box-shadow: ${theme.shadows.md};
        `;
      case 'outlined':
        return css`
          background-color: ${theme.colors.background};
          border: 1px solid ${theme.colors.border};
        `;
      case 'ghost':
        return css`
          background-color: transparent;
        `;
      default:
        return css`
          background-color: ${theme.colors.surface};
          border: 1px solid ${theme.colors.border};
        `;
    }
  }}
`;

const BoxHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  background-color: ${({ theme }) => theme.colors.backgroundLighter};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  min-height: 36px;
`;

const BoxTitle = styled.h3`
  font-size: ${({ theme }) => theme.fontSize.lg};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const IconButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: transparent;
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};
  
  &:hover {
    background-color: ${({ theme }) => theme.colors.surfaceHover};
    color: ${({ theme }) => theme.colors.text};
  }
  
  &:active {
    background-color: ${({ theme }) => theme.colors.surfaceActive};
  }
`;

const BoxContent = styled.div<{ $padding?: string; $collapsed?: boolean }>`
  flex: 1;
  overflow: auto;
  padding: ${({ $padding, theme }) => $padding || theme.spacing.md};
  
  ${({ $collapsed }) => $collapsed && css`
    display: none;
  `}
`;

const BoxFooter = styled.div`
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  background-color: ${({ theme }) => theme.colors.backgroundLighter};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const LoadingOverlay = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1;
`;

const BoxWrapper = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
`;

export const Box: React.FC<BoxProps> = ({
  children,
  title,
  closable = false,
  collapsible = false,
  onClose,
  padding,
  variant = 'default',
  headerActions,
  footer,
  fullHeight = false,
  maxHeight,
  loading = false,
  className,
}) => {
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  
  const hasHeader = title || closable || collapsible || headerActions;
  
  return (
    <BoxContainer 
      $variant={variant} 
      $fullHeight={fullHeight} 
      $maxHeight={maxHeight}
      className={className}
    >
      <BoxWrapper>
        {loading && (
          <LoadingOverlay>
            <Spinner />
          </LoadingOverlay>
        )}
        
        {hasHeader && (
          <BoxHeader>
            <BoxTitle>
              {collapsible && (
                <IconButton onClick={() => setIsCollapsed(!isCollapsed)}>
                  <CollapseIcon isCollapsed={isCollapsed} />
                </IconButton>
              )}
              {title}
            </BoxTitle>
            <HeaderActions>
              {headerActions}
              {closable && onClose && (
                <IconButton onClick={onClose}>
                  <CloseIcon />
                </IconButton>
              )}
            </HeaderActions>
          </BoxHeader>
        )}
        
        <BoxContent $padding={padding} $collapsed={isCollapsed}>
          {children}
        </BoxContent>
        
        {footer && !isCollapsed && (
          <BoxFooter>{footer}</BoxFooter>
        )}
      </BoxWrapper>
    </BoxContainer>
  );
};

const SpinnerWrapper = styled.div`
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  width: 24px;
  height: 24px;
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-top-color: ${({ theme }) => theme.colors.primary};
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
`;

const Spinner = () => <SpinnerWrapper />;