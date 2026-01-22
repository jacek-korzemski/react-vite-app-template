import React, { useEffect, useRef, useState, useCallback } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { createPortal } from 'react-dom';

// Icons
const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path d="M8 8.707l3.646 3.647.708-.707L8.707 8l3.647-3.646-.707-.708L8 7.293 4.354 3.646l-.708.708L7.293 8l-3.647 3.646.708.708L8 8.707z"/>
  </svg>
);

type ModalVariant = 'center' | 'fullscreen' | 'fit-content' | 'draggable';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  variant?: ModalVariant;
  showOverlay?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
  width?: string;
  maxWidth?: string;
  maxHeight?: string;
  footer?: React.ReactNode;
  className?: string;
}

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const slideIn = keyframes`
  from { 
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.95);
  }
  to { 
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
`;

const slideInDraggable = keyframes`
  from { 
    opacity: 0;
    transform: scale(0.95);
  }
  to { 
    opacity: 1;
    transform: scale(1);
  }
`;

const Overlay = styled.div<{ $showOverlay: boolean }>`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.modal};
  animation: ${fadeIn} 0.2s ease;
  
  ${({ $showOverlay, theme }) => $showOverlay && css`
    background-color: ${theme.colors.overlay};
  `}
`;

interface ModalContainerProps {
  $variant: ModalVariant;
  $width?: string;
  $maxWidth?: string;
  $maxHeight?: string;
  $isDragging?: boolean;
}

const ModalContainer = styled.div<ModalContainerProps>`
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  box-shadow: ${({ theme }) => theme.shadows.xl};
  display: flex;
  flex-direction: column;
  overflow: hidden;
  z-index: ${({ theme }) => theme.zIndex.modal + 1};
  
  ${({ $variant, $width, $maxWidth, $maxHeight }) => {
    switch ($variant) {
      case 'fullscreen':
        return css`
          position: fixed;
          inset: 0;
          border-radius: 0;
          animation: ${fadeIn} 0.2s ease;
        `;
      case 'fit-content':
        return css`
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: ${$width || 'auto'};
          max-width: ${$maxWidth || '90vw'};
          max-height: ${$maxHeight || '90vh'};
          animation: ${slideIn} 0.2s ease;
        `;
      case 'draggable':
        return css`
          position: fixed;
          width: ${$width || '500px'};
          max-width: ${$maxWidth || '90vw'};
          max-height: ${$maxHeight || '90vh'};
          animation: ${slideInDraggable} 0.2s ease;
        `;
      default: // center
        return css`
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: ${$width || '500px'};
          max-width: ${$maxWidth || '90vw'};
          max-height: ${$maxHeight || '90vh'};
          animation: ${slideIn} 0.2s ease;
        `;
    }
  }}
  
  ${({ $isDragging }) => $isDragging && css`
    user-select: none;
    cursor: grabbing;
  `}
`;

const ModalHeader = styled.div<{ $isDraggable: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${({ theme }) => `${theme.spacing.md} ${theme.spacing.lg}`};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.backgroundLighter};
  
  ${({ $isDraggable }) => $isDraggable && css`
    cursor: grab;
    
    &:active {
      cursor: grabbing;
    }
  `}
`;

const ModalTitle = styled.h2`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSize.xl};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text};
`;

const CloseButton = styled.button`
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

const ModalBody = styled.div`
  flex: 1;
  padding: ${({ theme }) => theme.spacing.lg};
  overflow-y: auto;
`;

const ModalFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => `${theme.spacing.md} ${theme.spacing.lg}`};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.backgroundLighter};
`;

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  children,
  title,
  variant = 'center',
  showOverlay = true,
  closeOnOverlayClick = true,
  closeOnEscape = true,
  showCloseButton = true,
  width,
  maxWidth,
  maxHeight,
  footer,
  className,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const positionStartRef = useRef({ x: 0, y: 0 });

  // Center the draggable modal initially
  useEffect(() => {
    if (isOpen && variant === 'draggable') {
      const x = window.innerWidth / 2 - 250; // half of default width
      const y = window.innerHeight / 2 - 150;
      setPosition({ x, y });
    }
  }, [isOpen, variant]);

  // Handle escape key
  useEffect(() => {
    if (!closeOnEscape) return;
    
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [closeOnEscape, isOpen, onClose]);

  // Handle body scroll lock
  useEffect(() => {
    if (isOpen && showOverlay) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [isOpen, showOverlay]);

  // Drag handlers
  const handleDragStart = useCallback((e: React.MouseEvent) => {
    if (variant !== 'draggable') return;
    
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    positionStartRef.current = { x: position.x, y: position.y };
  }, [variant, position]);

  const handleDrag = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    
    const deltaX = e.clientX - dragStartRef.current.x;
    const deltaY = e.clientY - dragStartRef.current.y;
    
    setPosition({
      x: positionStartRef.current.x + deltaX,
      y: positionStartRef.current.y + deltaY,
    });
  }, [isDragging]);

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleDrag);
      document.addEventListener('mouseup', handleDragEnd);
      
      return () => {
        document.removeEventListener('mousemove', handleDrag);
        document.removeEventListener('mouseup', handleDragEnd);
      };
    }
  }, [isDragging, handleDrag, handleDragEnd]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (closeOnOverlayClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  const modalStyle = variant === 'draggable' ? {
    left: position.x,
    top: position.y,
  } : {};

  return createPortal(
    <Overlay $showOverlay={showOverlay} onClick={handleOverlayClick}>
      <ModalContainer
        ref={modalRef}
        $variant={variant}
        $width={width}
        $maxWidth={maxWidth}
        $maxHeight={maxHeight}
        $isDragging={isDragging}
        style={modalStyle}
        className={className}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
      >
        {(title || showCloseButton) && (
          <ModalHeader 
            $isDraggable={variant === 'draggable'}
            onMouseDown={handleDragStart}
          >
            {title && <ModalTitle id="modal-title">{title}</ModalTitle>}
            {!title && <div />}
            {showCloseButton && (
              <CloseButton onClick={onClose} aria-label="Close modal">
                <CloseIcon />
              </CloseButton>
            )}
          </ModalHeader>
        )}
        
        <ModalBody>{children}</ModalBody>
        
        {footer && <ModalFooter>{footer}</ModalFooter>}
      </ModalContainer>
    </Overlay>,
    document.body
  );
};

// Confirm Dialog helper
interface ConfirmDialogProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title?: string;
  message: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onConfirm,
  onCancel,
  title = 'Confirm',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'info',
}) => {
  const buttonVariant = variant === 'danger' ? 'danger' : 'primary';
  
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
      variant="fit-content"
      width="400px"
      footer={
        <>
          <StyledButton $variant="secondary" onClick={onCancel}>
            {cancelText}
          </StyledButton>
          <StyledButton $variant={buttonVariant} onClick={onConfirm}>
            {confirmText}
          </StyledButton>
        </>
      }
    >
      {message}
    </Modal>
  );
};

// Styled button for footer (simplified version)
const StyledButton = styled.button<{ $variant: string }>`
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.lg}`};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: ${({ theme }) => theme.fontSize.md};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};
  
  ${({ $variant, theme }) => {
    if ($variant === 'secondary') {
      return css`
        background: ${theme.colors.secondary};
        color: ${theme.colors.text};
        border: 1px solid ${theme.colors.border};
        
        &:hover {
          background: ${theme.colors.secondaryHover};
        }
      `;
    }
    if ($variant === 'danger') {
      return css`
        background: ${theme.colors.error};
        color: white;
        border: 1px solid ${theme.colors.error};
        
        &:hover {
          background: ${theme.colors.errorDark};
        }
      `;
    }
    return css`
      background: ${theme.colors.primary};
      color: white;
      border: 1px solid ${theme.colors.primary};
      
      &:hover {
        background: ${theme.colors.primaryHover};
      }
    `;
  }}
`;