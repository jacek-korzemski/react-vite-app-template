import React, { useState } from 'react';
import styled, { css } from 'styled-components';

// Icons
const ChevronIcon = ({ isOpen }: { isOpen: boolean }) => (
  <svg 
    width="16" 
    height="16" 
    viewBox="0 0 16 16" 
    fill="currentColor"
    style={{ 
      transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)', 
      transition: 'transform 0.2s ease' 
    }}
  >
    <path d="M5.7 13.7L5 13l4.6-4.6L5 3.7l.7-.7 5.3 5.4-5.3 5.3z"/>
  </svg>
);

interface CollapsibleProps {
  children: React.ReactNode;
  title: React.ReactNode;
  defaultOpen?: boolean;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  indent?: number;
  className?: string;
}

const CollapsibleContainer = styled.div`
  width: 100%;
`;

interface CollapsibleHeaderProps {
  $indent: number;
}

const CollapsibleHeader = styled.button<CollapsibleHeaderProps>`
  display: flex;
  align-items: center;
  width: 100%;
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  padding-left: ${({ $indent }) => `${8 + $indent * 12}px`};
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.fontSize.md};
  text-align: left;
  cursor: pointer;
  transition: background-color ${({ theme }) => theme.transitions.fast};
  gap: ${({ theme }) => theme.spacing.xs};
  min-height: 28px;
  
  &:hover {
    background-color: ${({ theme }) => theme.colors.surfaceHover};
  }
  
  &:focus-visible {
    outline: 1px solid ${({ theme }) => theme.colors.primary};
    outline-offset: -1px;
  }
`;

const ChevronWrapper = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
`;

const IconWrapper = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const TitleWrapper = styled.span`
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const ActionsWrapper = styled.span`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xxs};
  opacity: 0;
  transition: opacity ${({ theme }) => theme.transitions.fast};
  
  ${CollapsibleHeader}:hover & {
    opacity: 1;
  }
`;

const CollapsibleContent = styled.div<{ $isOpen: boolean }>`
  overflow: hidden;
  transition: max-height 0.2s ease;
  max-height: ${({ $isOpen }) => $isOpen ? '2000px' : '0'};
`;

export const Collapsible: React.FC<CollapsibleProps> = ({
  children,
  title,
  defaultOpen = false,
  icon,
  actions,
  indent = 0,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <CollapsibleContainer className={className}>
      <CollapsibleHeader 
        $indent={indent}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <ChevronWrapper>
          <ChevronIcon isOpen={isOpen} />
        </ChevronWrapper>
        {icon && <IconWrapper>{icon}</IconWrapper>}
        <TitleWrapper>{title}</TitleWrapper>
        {actions && (
          <ActionsWrapper onClick={e => e.stopPropagation()}>
            {actions}
          </ActionsWrapper>
        )}
      </CollapsibleHeader>
      <CollapsibleContent $isOpen={isOpen}>
        {children}
      </CollapsibleContent>
    </CollapsibleContainer>
  );
};

// Tree Item for nested lists
interface TreeItemProps {
  children?: React.ReactNode;
  label: React.ReactNode;
  icon?: React.ReactNode;
  indent?: number;
  onClick?: () => void;
  selected?: boolean;
  actions?: React.ReactNode;
}

const TreeItemButton = styled.button<{ $indent: number; $selected?: boolean }>`
  display: flex;
  align-items: center;
  width: 100%;
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  padding-left: ${({ $indent }) => `${8 + $indent * 12}px`};
  background: ${({ $selected, theme }) => 
    $selected ? theme.colors.surfaceActive : 'transparent'};
  border: none;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.fontSize.md};
  text-align: left;
  cursor: pointer;
  transition: background-color ${({ theme }) => theme.transitions.fast};
  gap: ${({ theme }) => theme.spacing.xs};
  min-height: 24px;
  
  &:hover {
    background-color: ${({ theme }) => theme.colors.surfaceHover};
  }
  
  ${({ $selected, theme }) => $selected && css`
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 2px;
      background-color: ${theme.colors.primary};
    }
  `}
`;

const TreeItemContainer = styled.div`
  position: relative;
`;

export const TreeItem: React.FC<TreeItemProps> = ({
  children,
  label,
  icon,
  indent = 0,
  onClick,
  selected,
  actions,
}) => {
  if (children) {
    return (
      <Collapsible
        title={label}
        icon={icon}
        indent={indent}
        actions={actions}
      >
        {children}
      </Collapsible>
    );
  }

  return (
    <TreeItemContainer>
      <TreeItemButton
        $indent={indent + 1}
        $selected={selected}
        onClick={onClick}
      >
        {icon && <IconWrapper>{icon}</IconWrapper>}
        <TitleWrapper>{label}</TitleWrapper>
        {actions && (
          <ActionsWrapper onClick={e => e.stopPropagation()}>
            {actions}
          </ActionsWrapper>
        )}
      </TreeItemButton>
    </TreeItemContainer>
  );
};