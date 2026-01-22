import React, { useState, useRef, useEffect, useCallback } from 'react';
import styled, { css } from 'styled-components';
import { createPortal } from 'react-dom';

// Types
interface MenuItemBase {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  danger?: boolean;
  shortcut?: string;
}

interface MenuItemAction extends MenuItemBase {
  disabled?: boolean;
  onClick: () => void;
  children?: never;
}

interface MenuItemSubmenu extends MenuItemBase {
  disabled?: boolean;
  children: MenuItem[];
  onClick?: never;
}

interface MenuItemDivider {
  disabled?: boolean;
  id: string;
  type: 'divider';
}

type MenuItem = (MenuItemAction | MenuItemSubmenu | MenuItemDivider) & {
  label?: string;
  icon?: any;
};

interface ContextMenuProps {
  trigger: React.ReactNode;
  items: MenuItem[];
  disabled?: boolean;
}

// Icons
const ChevronRightIcon = () => (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
    <path d="M5.7 13.7L5 13l4.6-4.6L5 3.7l.7-.7 5.3 5.4-5.3 5.3z"/>
  </svg>
);

// Styled components
const TriggerWrapper = styled.div`
  display: inline-flex;
`;

interface MenuContainerProps {
  $x: number;
  $y: number;
  $openDirection: 'down' | 'up';
}

const MenuContainer = styled.div<MenuContainerProps>`
  position: fixed;
  left: ${({ $x }) => $x}px;
  top: ${({ $y }) => $y}px;
  z-index: ${({ theme }) => theme.zIndex.popover};
  min-width: 180px;
  max-width: 320px;
  max-height: 400px;
  overflow-y: auto;
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  padding: ${({ theme }) => theme.spacing.xs} 0;
  
  ${({ $openDirection }) => $openDirection === 'up' && css`
    transform: translateY(-100%);
  `}
`;

const MenuItemStyled = styled.div<{ 
  $disabled?: boolean; 
  $danger?: boolean;
  $hasSubmenu?: boolean;
}>`
  display: flex;
  align-items: center;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  cursor: ${({ $disabled }) => $disabled ? 'not-allowed' : 'pointer'};
  transition: background-color ${({ theme }) => theme.transitions.fast};
  position: relative;
  
  ${({ $disabled, theme }) => $disabled && css`
    opacity: 0.5;
    color: ${theme.colors.textDisabled};
  `}
  
  ${({ $danger, theme }) => $danger && css`
    color: ${theme.colors.error};
  `}
  
  ${({ $disabled }) => !$disabled && css`
    &:hover {
      background-color: ${({ theme }) => theme.colors.surfaceHover};
    }
  `}
`;

const MenuItemIcon = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin-right: ${({ theme }) => theme.spacing.sm};
  flex-shrink: 0;
  
  svg {
    width: 14px;
    height: 14px;
  }
`;

const MenuItemLabel = styled.span`
  flex: 1;
  font-size: ${({ theme }) => theme.fontSize.md};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const MenuItemShortcut = styled.span`
  margin-left: ${({ theme }) => theme.spacing.lg};
  font-size: ${({ theme }) => theme.fontSize.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  flex-shrink: 0;
`;

const SubmenuIndicator = styled.span`
  margin-left: ${({ theme }) => theme.spacing.sm};
  display: flex;
  align-items: center;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const MenuDivider = styled.div`
  height: 1px;
  background-color: ${({ theme }) => theme.colors.border};
  margin: ${({ theme }) => `${theme.spacing.xs} 0`};
`;

// Submenu Component
interface SubmenuProps {
  items: MenuItem[];
  parentRect: DOMRect;
  onClose: () => void;
  level: number;
}

const Submenu: React.FC<SubmenuProps> = ({ items, parentRect, onClose, level }) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [openDirection, setOpenDirection] = useState<{ h: 'left' | 'right'; v: 'up' | 'down' }>({
    h: 'right',
    v: 'down',
  });
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  const [submenuRect, setSubmenuRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (menuRef.current) {
      const menuRect = menuRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      // Horizontal positioning
      let x = parentRect.right;
      let hDir: 'left' | 'right' = 'right';
      
      if (parentRect.right + menuRect.width > viewportWidth) {
        x = parentRect.left - menuRect.width;
        hDir = 'left';
      }
      
      // Vertical positioning
      let y = parentRect.top;
      let vDir: 'up' | 'down' = 'down';
      
      if (parentRect.top + menuRect.height > viewportHeight) {
        y = parentRect.bottom - menuRect.height;
        vDir = 'up';
      }
      
      setPosition({ x: Math.max(0, x), y: Math.max(0, y) });
      setOpenDirection({ h: hDir, v: vDir });
    }
  }, [parentRect]);

  const handleItemClick = (item: MenuItem) => {
    if ('type' in item && item.type === 'divider') return;
    if (item.disabled) return;
    if ('children' in item && item.children) return;
    if ('onClick' in item && item.onClick) {
      item.onClick();
      onClose();
    }
  };

  const handleSubmenuEnter = (itemId: string, e: React.MouseEvent) => {
    setActiveSubmenu(itemId);
    setSubmenuRect((e.currentTarget as HTMLElement).getBoundingClientRect());
  };

  return createPortal(
    <MenuContainer
      ref={menuRef}
      $x={position.x}
      $y={position.y}
      $openDirection={openDirection.v}
      style={{ transformOrigin: openDirection.v === 'up' ? 'bottom' : 'top' }}
    >
      {items.map((item) => {
        if ('type' in item && item.type === 'divider') {
          return <MenuDivider key={item.id} />;
        }

        const hasSubmenu = 'children' in item && item.children && item.children.length > 0;

        return (
          <MenuItemStyled
            key={item.id}
            $disabled={item.disabled}
            $danger={'danger' in item ? item.danger : false}
            $hasSubmenu={hasSubmenu}
            onClick={() => handleItemClick(item)}
            onMouseEnter={(e) => hasSubmenu && handleSubmenuEnter(item.id, e)}
            onMouseLeave={() => !hasSubmenu && setActiveSubmenu(null)}
          >
            {item.icon && <MenuItemIcon>{item.icon}</MenuItemIcon>}
            <MenuItemLabel>{item.label}</MenuItemLabel>
            {'shortcut' in item && item.shortcut && (
              <MenuItemShortcut>{item.shortcut}</MenuItemShortcut>
            )}
            {hasSubmenu && (
              <SubmenuIndicator>
                <ChevronRightIcon />
              </SubmenuIndicator>
            )}
            {hasSubmenu && activeSubmenu === item.id && submenuRect && (
              <Submenu
                items={(item as MenuItemSubmenu).children}
                parentRect={submenuRect}
                onClose={onClose}
                level={level + 1}
              />
            )}
          </MenuItemStyled>
        );
      })}
    </MenuContainer>,
    document.body
  );
};

// Main Context Menu Component
export const ContextMenu: React.FC<ContextMenuProps> = ({
  trigger,
  items,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [openDirection, setOpenDirection] = useState<'up' | 'down'>('down');
  const triggerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  const [submenuRect, setSubmenuRect] = useState<DOMRect | null>(null);

  const handleTriggerClick = () => {
    if (disabled) return;
    
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    // Calculate position
    let x = rect.left;
    let y = rect.bottom + 4;
    let direction: 'up' | 'down' = 'down';
    
    // Check if menu would overflow viewport
    const menuHeight = 400; // max-height
    const viewportHeight = window.innerHeight;
    
    if (y + menuHeight > viewportHeight && rect.top > menuHeight) {
      y = rect.top - 4;
      direction = 'up';
    }
    
    setPosition({ x, y });
    setOpenDirection(direction);
    setIsOpen(!isOpen);
    setActiveSubmenu(null);
  };

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setActiveSubmenu(null);
  }, []);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    
    const handleClickOutside = (e: MouseEvent) => {
      if (
        triggerRef.current?.contains(e.target as Node) ||
        menuRef.current?.contains(e.target as Node)
      ) {
        return;
      }
      handleClose();
    };
    
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, handleClose]);

  const handleItemClick = (item: MenuItem) => {
    if ('type' in item && item.type === 'divider') return;
    if (item.disabled) return;
    if ('children' in item && item.children) return;
    if ('onClick' in item && item.onClick) {
      item.onClick();
      handleClose();
    }
  };

  const handleSubmenuEnter = (itemId: string, e: React.MouseEvent) => {
    setActiveSubmenu(itemId);
    setSubmenuRect((e.currentTarget as HTMLElement).getBoundingClientRect());
  };

  return (
    <>
      <TriggerWrapper ref={triggerRef} onClick={handleTriggerClick}>
        {trigger}
      </TriggerWrapper>
      
      {isOpen && createPortal(
        <MenuContainer
          ref={menuRef}
          $x={position.x}
          $y={position.y}
          $openDirection={openDirection}
        >
          {items.map((item) => {
            if ('type' in item && item.type === 'divider') {
              return <MenuDivider key={item.id} />;
            }

            const hasSubmenu = 'children' in item && item.children && item.children.length > 0;

            return (
              <MenuItemStyled
                key={item.id}
                $disabled={item.disabled}
                $danger={'danger' in item ? item.danger : false}
                $hasSubmenu={hasSubmenu}
                onClick={() => handleItemClick(item)}
                onMouseEnter={(e) => hasSubmenu && handleSubmenuEnter(item.id, e)}
                onMouseLeave={() => setActiveSubmenu(null)}
              >
                {item.icon && <MenuItemIcon>{item.icon}</MenuItemIcon>}
                <MenuItemLabel>{item.label}</MenuItemLabel>
                {'shortcut' in item && item.shortcut && (
                  <MenuItemShortcut>{item.shortcut}</MenuItemShortcut>
                )}
                {hasSubmenu && (
                  <SubmenuIndicator>
                    <ChevronRightIcon />
                  </SubmenuIndicator>
                )}
                {hasSubmenu && activeSubmenu === item.id && submenuRect && (
                  <Submenu
                    items={(item as MenuItemSubmenu).children}
                    parentRect={submenuRect}
                    onClose={handleClose}
                    level={1}
                  />
                )}
              </MenuItemStyled>
            );
          })}
        </MenuContainer>,
        document.body
      )}
    </>
  );
};