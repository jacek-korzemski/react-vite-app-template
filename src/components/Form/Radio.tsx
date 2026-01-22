import React, { forwardRef } from 'react';
import styled from 'styled-components';

interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
}

const RadioWrapper = styled.label`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  cursor: pointer;
  
  &:has(input:disabled) {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

const RadioLabel = styled.span`
  font-size: ${({ theme }) => theme.fontSize.md};
  color: ${({ theme }) => theme.colors.text};
  user-select: none;
`;

const RadioCircle = styled.div`
  position: relative;
  width: 18px;
  height: 18px;
  background-color: ${({ theme }) => theme.colors.background};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: 50%;
  transition: all ${({ theme }) => theme.transitions.fast};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const RadioDot = styled.div`
  width: 8px;
  height: 8px;
  background-color: white;
  border-radius: 50%;
  opacity: 0;
  transform: scale(0);
  transition: all ${({ theme }) => theme.transitions.fast};
`;

const HiddenInput = styled.input`
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
  
  &:checked + ${RadioCircle} {
    background-color: ${({ theme }) => theme.colors.primary};
    border-color: ${({ theme }) => theme.colors.primary};
  }
  
  &:checked + ${RadioCircle} ${RadioDot} {
    opacity: 1;
    transform: scale(1);
  }
  
  &:focus-visible + ${RadioCircle} {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 2px;
  }
`;

const RadioContainer = styled.div`
  position: relative;
  display: inline-flex;
`;

export const Radio = forwardRef<HTMLInputElement, RadioProps>(({
  label,
  ...props
}, ref) => {
  return (
    <RadioWrapper>
      <RadioContainer>
        <HiddenInput ref={ref} type="radio" {...props} />
        <RadioCircle>
          <RadioDot />
        </RadioCircle>
      </RadioContainer>
      {label && <RadioLabel>{label}</RadioLabel>}
    </RadioWrapper>
  );
});

Radio.displayName = 'Radio';

// Radio Group
interface RadioGroupProps {
  children: React.ReactNode;
  name: string;
  value?: string;
  onChange?: (value: string) => void;
  direction?: 'horizontal' | 'vertical';
}

const RadioGroupWrapper = styled.div<{ $direction: 'horizontal' | 'vertical' }>`
  display: flex;
  flex-direction: ${({ $direction }) => $direction === 'horizontal' ? 'row' : 'column'};
  gap: ${({ theme }) => theme.spacing.md};
`;

export const RadioGroup: React.FC<RadioGroupProps> = ({
  children,
  name,
  value,
  onChange,
  direction = 'vertical',
}) => {
  return (
    <RadioGroupWrapper $direction={direction}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement<RadioProps>(child)) {
          return React.cloneElement(child, {
            name,
            checked: child.props.value === value,
            onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
              onChange?.(e.target.value);
              child.props.onChange?.(e);
            },
          });
        }
        return child;
      })}
    </RadioGroupWrapper>
  );
};