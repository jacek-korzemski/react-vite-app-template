import React, { forwardRef } from 'react';
import styled from 'styled-components';

interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  labelPosition?: 'left' | 'right';
}

const SwitchWrapper = styled.label<{ $labelPosition: 'left' | 'right' }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  cursor: pointer;
  flex-direction: ${({ $labelPosition }) => 
    $labelPosition === 'left' ? 'row' : 'row-reverse'};
  
  &:has(input:disabled) {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

const SwitchLabel = styled.span`
  font-size: ${({ theme }) => theme.fontSize.md};
  color: ${({ theme }) => theme.colors.text};
  user-select: none;
`;

const SwitchTrack = styled.div`
  position: relative;
  width: 40px;
  height: 20px;
  background-color: ${({ theme }) => theme.colors.secondary};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  transition: background-color ${({ theme }) => theme.transitions.normal};
`;

const SwitchThumb = styled.div`
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  background-color: ${({ theme }) => theme.colors.text};
  border-radius: 50%;
  transition: transform ${({ theme }) => theme.transitions.normal};
`;

const HiddenInput = styled.input`
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
  
  &:checked + ${SwitchTrack} {
    background-color: ${({ theme }) => theme.colors.primary};
  }
  
  &:checked + ${SwitchTrack} ${SwitchThumb} {
    transform: translateX(20px);
  }
  
  &:focus-visible + ${SwitchTrack} {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 2px;
  }
`;

const SwitchContainer = styled.div`
  position: relative;
  display: inline-flex;
`;

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(({
  label,
  labelPosition = 'right',
  ...props
}, ref) => {
  return (
    <SwitchWrapper $labelPosition={labelPosition}>
      {label && <SwitchLabel>{label}</SwitchLabel>}
      <SwitchContainer>
        <HiddenInput ref={ref} type="checkbox" {...props} />
        <SwitchTrack>
          <SwitchThumb />
        </SwitchTrack>
      </SwitchContainer>
    </SwitchWrapper>
  );
});

Switch.displayName = 'Switch';