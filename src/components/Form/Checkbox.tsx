import React, { forwardRef } from 'react';
import styled from 'styled-components';

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  indeterminate?: boolean;
}

const CheckboxWrapper = styled.label`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  cursor: pointer;
  
  &:has(input:disabled) {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

const CheckboxLabel = styled.span`
  font-size: ${({ theme }) => theme.fontSize.md};
  color: ${({ theme }) => theme.colors.text};
  user-select: none;
`;

const CheckboxBox = styled.div`
  position: relative;
  width: 18px;
  height: 18px;
  background-color: ${({ theme }) => theme.colors.background};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.xs};
  transition: all ${({ theme }) => theme.transitions.fast};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const CheckIcon = styled.svg`
  width: 12px;
  height: 12px;
  opacity: 0;
  transform: scale(0.5);
  transition: all ${({ theme }) => theme.transitions.fast};
  color: white;
`;

const IndeterminateIcon = styled.div`
  width: 10px;
  height: 2px;
  background-color: white;
  opacity: 0;
  transform: scale(0.5);
  transition: all ${({ theme }) => theme.transitions.fast};
`;

const HiddenInput = styled.input`
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
  
  &:checked + ${CheckboxBox} {
    background-color: ${({ theme }) => theme.colors.primary};
    border-color: ${({ theme }) => theme.colors.primary};
  }
  
  &:checked + ${CheckboxBox} ${CheckIcon} {
    opacity: 1;
    transform: scale(1);
  }
  
  &:focus-visible + ${CheckboxBox} {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 2px;
  }
`;

const CheckboxContainer = styled.div`
  position: relative;
  display: inline-flex;
`;

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(({
  label,
  indeterminate = false,
  ...props
}, ref) => {
  const inputRef = React.useRef<HTMLInputElement>(null);
  
  React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);
  
  React.useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);
  
  return (
    <CheckboxWrapper>
      <CheckboxContainer>
        <HiddenInput ref={inputRef} type="checkbox" {...props} />
        <CheckboxBox>
          {indeterminate ? (
            <IndeterminateIcon style={indeterminate ? { opacity: 1, transform: 'scale(1)' } : {}} />
          ) : (
            <CheckIcon viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M2 6l3 3 5-5" strokeLinecap="round" strokeLinejoin="round" />
            </CheckIcon>
          )}
        </CheckboxBox>
      </CheckboxContainer>
      {label && <CheckboxLabel>{label}</CheckboxLabel>}
    </CheckboxWrapper>
  );
});

Checkbox.displayName = 'Checkbox';