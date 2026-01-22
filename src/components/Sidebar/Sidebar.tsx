import React, { useState, useRef, useCallback, useEffect } from 'react';
import styled, { css } from 'styled-components';

// Icons
const ChevronLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path d="M10.3 2.3L4.6 8l5.7 5.7.7-.7L6 8l5-5-.7-.7z"/>
  </svg>
);

const ChevronRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path d="M5.7 13.7L5 13l4.6-4.6L5 3.7l.7-.7 5.3 5.4-5.3 5.3z"/>
  </svg>
);

const MenuIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path d="M2 4h12v1H2V4zm0 3h12v1H2V7zm0 3h12v1H2v-1z"/>
  </svg>
);

interface SidebarProps {
  children: React.ReactNode;
  position?: 'left' | 'right';
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  collapsedWidth?: number;
  resizable?: boolean;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

interface SidebarContainerProps {
  $position: 'left' | 'right';
  $width: number;
  $collapsed: boolean;
  $collapsedWidth: number;
  $isResizing: boolean;
}

const SidebarContainer = styled.div<SidebarContainerProps>`
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: ${({ theme }) => theme.colors.surface};
  border-${({ $position }) => $position === 'left' ? 'right' : 'left'}: 1px solid ${({ theme }) => theme.colors.border};
  transition: ${({ $isResizing }) => $isResizing ? 'none' : 'width 0.2s ease'};
  width: ${({ $collapsed, $collapsedWidth, $width }) => 
    $collapsed ? `${$collapsedWidth}px` : `${$width}px`};
  min-width: ${({ $collapsed, $collapsedWidth }) => 
    $collapsed ? `${$collapsedWidth}px` : 'auto'};
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
`;

const SidebarHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${({ theme }) => theme.spacing.sm};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  min-height: 40px;
`;

const SidebarContent = styled.div<{ $collapsed: boolean }>`
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: ${({ theme }) => theme.spacing.sm};
  
  ${({ $collapsed }) => $collapsed && css`
    display: none;
  `}
`;

const SidebarFooter = styled.div`
  padding: ${({ theme }) => theme.spacing.sm};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

interface ResizeHandleProps {
  $position: 'left' | 'right';
  $isResizing: boolean;
}

const ResizeHandle = styled.div<ResizeHandleProps>`
  position: absolute;
  top: 0;
  ${({ $position }) => $position === 'left' ? 'right: 0' : 'left: 0'};
  width: 4px;
  height: 100%;
  cursor: col-resize;
  z-index: 10;
  transition: background-color ${({ theme }) => theme.transitions.fast};
  
  &:hover, ${({ $isResizing }) => $isResizing && css`
    background-color: ${({ theme }) => theme.colors.primary};
  `}
`;

const CollapseButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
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
`;

const CollapsedContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.sm};
  gap: ${({ theme }) => theme.spacing.sm};
`;

export const Sidebar: React.FC<SidebarProps> = ({
  children,
  position = 'left',
  defaultWidth = 260,
  minWidth = 200,
  maxWidth = 500,
  collapsible = true,
  defaultCollapsed = false,
  collapsedWidth = 48,
  resizable = true,
  header,
  footer,
  className,
}) => {
  const [width, setWidth] = useState(defaultWidth);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!resizable || collapsed) return;
    
    setIsResizing(true);
    startXRef.current = e.clientX;
    startWidthRef.current = width;
    
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [resizable, collapsed, width]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing) return;
    
    const delta = position === 'left' 
      ? e.clientX - startXRef.current 
      : startXRef.current - e.clientX;
    
    const newWidth = Math.max(minWidth, Math.min(maxWidth, startWidthRef.current + delta));
    setWidth(newWidth);
  }, [isResizing, position, minWidth, maxWidth]);

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }, []);

  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isResizing, handleMouseMove, handleMouseUp]);

  const toggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  return (
    <SidebarContainer
      ref={sidebarRef}
      $position={position}
      $width={width}
      $collapsed={collapsed}
      $collapsedWidth={collapsedWidth}
      $isResizing={isResizing}
      className={className}
    >
      {resizable && !collapsed && (
        <ResizeHandle 
          $position={position} 
          $isResizing={isResizing}
          onMouseDown={handleMouseDown} 
        />
      )}
      
      <SidebarHeader>
        {!collapsed && header}
        {collapsible && (
          <CollapseButton onClick={toggleCollapse} title={collapsed ? 'Expand' : 'Collapse'}>
            {collapsed ? (
              position === 'left' ? <ChevronRightIcon /> : <ChevronLeftIcon />
            ) : (
              position === 'left' ? <ChevronLeftIcon /> : <ChevronRightIcon />
            )}
          </CollapseButton>
        )}
      </SidebarHeader>
      
      {collapsed ? (
        <CollapsedContent>
          <CollapseButton onClick={toggleCollapse}>
            <MenuIcon />
          </CollapseButton>
        </CollapsedContent>
      ) : (
        <>
          <SidebarContent $collapsed={collapsed}>
            {children}
          </SidebarContent>
          
          {footer && (
            <SidebarFooter>
              {footer}
            </SidebarFooter>
          )}
        </>
      )}
    </SidebarContainer>
  );
};

// Sidebar Layout helper
interface SidebarLayoutProps {
  children: React.ReactNode;
  leftSidebar?: React.ReactNode;
  rightSidebar?: React.ReactNode;
}

const LayoutContainer = styled.div`
  display: flex;
  height: 100%;
  width: 100%;
  overflow: hidden;
`;

const MainContent = styled.main`
  flex: 1;
  overflow: auto;
  background-color: ${({ theme }) => theme.colors.background};
`;

export const SidebarLayout: React.FC<SidebarLayoutProps> = ({
  children,
  leftSidebar,
  rightSidebar,
}) => {
  return (
    <LayoutContainer>
      {leftSidebar}
      <MainContent>{children}</MainContent>
      {rightSidebar}
    </LayoutContainer>
  );
};