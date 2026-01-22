import React, { useState, useRef, useEffect, useCallback } from 'react';
import styled, { css } from 'styled-components';
import { createPortal } from 'react-dom';

interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps {
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  searchable?: boolean;
}

// Icons
const ChevronDownIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path d="M4.7 5.3l.7-.7L8 7.2l2.6-2.6.7.7L8 8.6 4.7 5.3z"/>
  </svg>
);

const Wrapper = styled.div<{ $fullWidth?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
  width: ${({ $fullWidth }) => $fullWidth ? '100%' : 'auto'};
`;

const Label = styled.label`
  font-size: ${({ theme }) => theme.fontSize.sm};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
  color: ${({ theme }) => theme.colors.text};
`;

const SelectTrigger = styled.button<{ $error?: boolean; $disabled?: boolean; $isOpen?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  background-color: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme, $error, $isOpen }) => 
    $error ? theme.colors.error : $isOpen ? theme.colors.borderFocus : theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: ${({ theme }) => theme.fontSize.md};
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};
  text-align: left;
  
  ${({ $isOpen, theme }) => $isOpen && css`
    box-shadow: 0 0 0 1px ${theme.colors.borderFocus};
  `}
  
  ${({ $disabled }) => $disabled && css`
    opacity: 0.5;
    cursor: not-allowed;
  `}
  
  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colors.borderLight};
  }
`;

const Placeholder = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
`;

const IconWrapper = styled.span<{ $isOpen?: boolean }>`
  display: flex;
  align-items: center;
  color: ${({ theme }) => theme.colors.textSecondary};
  transition: transform ${({ theme }) => theme.transitions.fast};
  
  ${({ $isOpen }) => $isOpen && css`
    transform: rotate(180deg);
  `}
`;

const Dropdown = styled.div<{ $x: number; $y: number; $width: number }>`
  position: fixed;
  left: ${({ $x }) => $x}px;
  top: ${({ $y }) => $y}px;
  width: ${({ $width }) => $width}px;
  max-height: 300px;
  overflow-y: auto;
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  z-index: ${({ theme }) => theme.zIndex.dropdown};
  padding: ${({ theme }) => theme.spacing.xs} 0;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  background: transparent;
  border: none;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  font-size: ${({ theme }) => theme.fontSize.md};
  color: ${({ theme }) => theme.colors.text};
  outline: none;
  
  &::placeholder {
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

const Option = styled.div<{ $selected?: boolean; $disabled?: boolean }>`
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  cursor: ${({ $disabled }) => $disabled ? 'not-allowed' : 'pointer'};
  transition: background-color ${({ theme }) => theme.transitions.fast};
  
  ${({ $selected, theme }) => $selected && css`
    background-color: ${theme.colors.surfaceActive};
  `}
  
  ${({ $disabled, theme }) => $disabled && css`
    opacity: 0.5;
    color: ${theme.colors.textMuted};
  `}
  
  ${({ $disabled }) => !$disabled && css`
    &:hover {
      background-color: ${({ theme }) => theme.colors.surfaceHover};
    }
  `}
`;

const HelperText = styled.span<{ $error?: boolean }>`
  font-size: ${({ theme }) => theme.fontSize.xs};
  color: ${({ theme, $error }) => 
    $error ? theme.colors.error : theme.colors.textSecondary};
`;

export const Select: React.FC<SelectProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  label,
  error,
  helperText,
  disabled = false,
  fullWidth = false,
  searchable = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [dropdownPosition, setDropdownPosition] = useState({ x: 0, y: 0, width: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find(opt => opt.value === value);

  const filteredOptions = searchable
    ? options.filter(opt => 
        opt.label.toLowerCase().includes(searchTerm.toLowerCase()))
    : options;

  const updateDropdownPosition = useCallback(() => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setDropdownPosition({
        x: rect.left,
        y: rect.bottom + 4,
        width: rect.width,
      });
    }
  }, []);

  const handleToggle = () => {
    if (disabled) return;
    
    if (!isOpen) {
      updateDropdownPosition();
    }
    setIsOpen(!isOpen);
    setSearchTerm('');
  };

  const handleSelect = (option: SelectOption) => {
    if (option.disabled) return;
    onChange?.(option.value);
    setIsOpen(false);
    setSearchTerm('');
  };

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    
    const handleClickOutside = (e: MouseEvent) => {
      if (!triggerRef.current?.contains(e.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Focus search on open
  useEffect(() => {
    if (isOpen && searchable && searchRef.current) {
      searchRef.current.focus();
    }
  }, [isOpen, searchable]);

  return (
    <Wrapper $fullWidth={fullWidth}>
      {label && <Label>{label}</Label>}
      
      <SelectTrigger
        ref={triggerRef}
        type="button"
        $error={!!error}
        $disabled={disabled}
        $isOpen={isOpen}
        onClick={handleToggle}
        disabled={disabled}
      >
        {selectedOption ? selectedOption.label : <Placeholder>{placeholder}</Placeholder>}
        <IconWrapper $isOpen={isOpen}>
          <ChevronDownIcon />
        </IconWrapper>
      </SelectTrigger>
      
      {isOpen && createPortal(
        <Dropdown 
          $x={dropdownPosition.x} 
          $y={dropdownPosition.y}
          $width={dropdownPosition.width}
        >
          {searchable && (
            <SearchInput
              ref={searchRef}
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              onClick={e => e.stopPropagation()}
            />
          )}
 {filteredOptions.map(option => (
            <Option
              key={option.value}
              $selected={option.value === value}
              $disabled={option.disabled}
              onClick={() => handleSelect(option)}
            >
              {option.label}
            </Option>
          ))}
          {filteredOptions.length === 0 && (
            <Option $disabled>No options found</Option>
          )}
        </Dropdown>,
        document.body
      )}
      
      {(error || helperText) && (
        <HelperText $error={!!error}>{error || helperText}</HelperText>
      )}
    </Wrapper>
  );
};

// Multi Select
interface MultiSelectProps {
  options: SelectOption[];
  value?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  searchable?: boolean;
  maxSelected?: number;
}

const TagsContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xs};
  flex: 1;
`;

const Tag = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xxs};
  padding: ${({ theme }) => `${theme.spacing.xxs} ${theme.spacing.sm}`};
  background-color: ${({ theme }) => theme.colors.primary};
  color: white;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const TagRemove = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  padding: 0;
  margin-left: ${({ theme }) => theme.spacing.xxs};
  opacity: 0.7;
  
  &:hover {
    opacity: 1;
  }
  
  svg {
    width: 12px;
    height: 12px;
  }
`;

const CloseIcon = () => (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
    <path d="M8 8.707l3.646 3.647.708-.707L8.707 8l3.647-3.646-.707-.708L8 7.293 4.354 3.646l-.708.708L7.293 8l-3.647 3.646.708.708L8 8.707z"/>
  </svg>
);

const MultiSelectTrigger = styled(SelectTrigger)`
  min-height: 38px;
  height: auto;
  padding: ${({ theme }) => theme.spacing.xs};
`;

export const MultiSelect: React.FC<MultiSelectProps> = ({
  options,
  value = [],
  onChange,
  placeholder = 'Select...',
  label,
  error,
  helperText,
  disabled = false,
  fullWidth = false,
  searchable = false,
  maxSelected,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [dropdownPosition, setDropdownPosition] = useState({ x: 0, y: 0, width: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selectedOptions = options.filter(opt => value.includes(opt.value));

  const filteredOptions = searchable
    ? options.filter(opt => 
        opt.label.toLowerCase().includes(searchTerm.toLowerCase()))
    : options;

  const updateDropdownPosition = useCallback(() => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setDropdownPosition({
        x: rect.left,
        y: rect.bottom + 4,
        width: rect.width,
      });
    }
  }, []);

  const handleToggle = () => {
    if (disabled) return;
    
    if (!isOpen) {
      updateDropdownPosition();
    }
    setIsOpen(!isOpen);
    setSearchTerm('');
  };

  const handleSelect = (option: SelectOption) => {
    if (option.disabled) return;
    
    const isSelected = value.includes(option.value);
    
    if (isSelected) {
      onChange?.(value.filter(v => v !== option.value));
    } else {
      if (maxSelected && value.length >= maxSelected) return;
      onChange?.([...value, option.value]);
    }
  };

  const handleRemove = (optionValue: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.(value.filter(v => v !== optionValue));
  };

  useEffect(() => {
    if (!isOpen) return;
    
    const handleClickOutside = (e: MouseEvent) => {
      if (!triggerRef.current?.contains(e.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && searchable && searchRef.current) {
      searchRef.current.focus();
    }
  }, [isOpen, searchable]);

  return (
    <Wrapper $fullWidth={fullWidth}>
      {label && <Label>{label}</Label>}
      
      <MultiSelectTrigger
        ref={triggerRef}
        type="button"
        $error={!!error}
        $disabled={disabled}
        $isOpen={isOpen}
        onClick={handleToggle}
        disabled={disabled}
      >
        <TagsContainer>
          {selectedOptions.length > 0 ? (
            selectedOptions.map(option => (
              <Tag key={option.value}>
                {option.label}
                <TagRemove onClick={(e) => handleRemove(option.value, e)}>
                  <CloseIcon />
                </TagRemove>
              </Tag>
            ))
          ) : (
            <Placeholder>{placeholder}</Placeholder>
          )}
        </TagsContainer>
        <IconWrapper $isOpen={isOpen}>
          <ChevronDownIcon />
        </IconWrapper>
      </MultiSelectTrigger>
      
      {isOpen && createPortal(
        <Dropdown 
          $x={dropdownPosition.x} 
          $y={dropdownPosition.y}
          $width={dropdownPosition.width}
        >
          {searchable && (
            <SearchInput
              ref={searchRef}
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              onClick={e => e.stopPropagation()}
            />
          )}
          {filteredOptions.map(option => (
            <Option
              key={option.value}
              $selected={value.includes(option.value)}
              $disabled={option.disabled || (maxSelected !== undefined && value.length >= maxSelected && !value.includes(option.value))}
              onClick={() => handleSelect(option)}
            >
              <Checkbox 
                checked={value.includes(option.value)} 
                onChange={() => {}}
                style={{ pointerEvents: 'none' }}
              />
              <span style={{ marginLeft: '8px' }}>{option.label}</span>
            </Option>
          ))}
          {filteredOptions.length === 0 && (
            <Option $disabled>No options found</Option>
          )}
        </Dropdown>,
        document.body
      )}
      
      {(error || helperText) && (
        <HelperText $error={!!error}>{error || helperText}</HelperText>
      )}
    </Wrapper>
  );
};

// Simple Checkbox for MultiSelect (inline)
const Checkbox: React.FC<{ checked: boolean; onChange: () => void; style?: React.CSSProperties }> = ({ 
  checked, 
  onChange,
  style 
}) => (
  <input 
    type="checkbox" 
    checked={checked} 
    onChange={onChange}
    style={{ 
      width: '14px', 
      height: '14px',
      accentColor: '#0078d4',
      ...style 
    }} 
  />
);