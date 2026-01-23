import React from 'react';
import { StyledColumn, StyledRow, StyledFlexItem } from './styles';
import { ColumnProps, RowProps, FlexItemProps } from './types';

export const Column: React.FC<ColumnProps> = ({ children, ...props }) => {
  return <StyledColumn {...props}>{children}</StyledColumn>;
};

export const Row: React.FC<RowProps> = ({ children, ...props }) => {
  return <StyledRow {...props}>{children}</StyledRow>;
};

export const FlexItem: React.FC<FlexItemProps> = ({ children, ...props }) => {
  return <StyledFlexItem {...props}>{children}</StyledFlexItem>;
};