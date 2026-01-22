import React from 'react';
import styled, { css } from 'styled-components';

interface ColumnProps {
  children: React.ReactNode;
  gap?: string;
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly';
  wrap?: boolean;
  fullHeight?: boolean;
  fullWidth?: boolean;
  padding?: string;
  className?: string;
}

const StyledColumn = styled.div<ColumnProps>`
  display: flex;
  flex-direction: column;
  
  ${({ gap }) => gap && css`
    gap: ${gap};
  `}
  
  ${({ align }) => align && css`
    align-items: ${align};
  `}
  
  ${({ justify }) => justify && css`
    justify-content: ${justify};
  `}
  
  ${({ wrap }) => wrap && css`
    flex-wrap: wrap;
  `}
  
  ${({ fullHeight }) => fullHeight && css`
    height: 100%;
  `}
  
  ${({ fullWidth }) => fullWidth && css`
    width: 100%;
  `}
  
  ${({ padding }) => padding && css`
    padding: ${padding};
  `}
`;

interface RowProps {
  children: React.ReactNode;
  gap?: string;
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly';
  wrap?: boolean;
  fullHeight?: boolean;
  fullWidth?: boolean;
  padding?: string;
  className?: string;
  style?: any;
}

const StyledRow = styled.div<RowProps>`
  display: flex;
  flex-direction: row;
  
  ${({ gap }) => gap && css`
    gap: ${gap};
  `}
  
  ${({ align }) => align && css`
    align-items: ${align};
  `}
  
  ${({ justify }) => justify && css`
    justify-content: ${justify};
  `}
  
  ${({ wrap }) => wrap && css`
    flex-wrap: wrap;
  `}
  
  ${({ fullHeight }) => fullHeight && css`
    height: 100%;
  `}
  
  ${({ fullWidth }) => fullWidth !== false && css`
    width: 100%;
  `}
  
  ${({ padding }) => padding && css`
    padding: ${padding};
  `}
`;

interface FlexItemProps {
  children: React.ReactNode;
  grow?: number;
  shrink?: number;
  basis?: string;
  alignSelf?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  order?: number;
  className?: string;
}

const StyledFlexItem = styled.div<FlexItemProps>`
  ${({ grow }) => grow !== undefined && css`
    flex-grow: ${grow};
  `}
  
  ${({ shrink }) => shrink !== undefined && css`
    flex-shrink: ${shrink};
  `}
  
  ${({ basis }) => basis && css`
    flex-basis: ${basis};
  `}
  
  ${({ alignSelf }) => alignSelf && css`
    align-self: ${alignSelf};
  `}
  
  ${({ order }) => order !== undefined && css`
    order: ${order};
  `}
`;

export const Column: React.FC<ColumnProps> = ({ children, ...props }) => {
  return <StyledColumn {...props}>{children}</StyledColumn>;
};

export const Row: React.FC<RowProps> = ({ children, ...props }) => {
  return <StyledRow {...props}>{children}</StyledRow>;
};

export const FlexItem: React.FC<FlexItemProps> = ({ children, ...props }) => {
  return <StyledFlexItem {...props}>{children}</StyledFlexItem>;
};