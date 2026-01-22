import React from 'react';
import styled, { css } from 'styled-components';

interface GridProps {
  children: React.ReactNode;
  columns?: number | string;
  rows?: number | string;
  gap?: string;
  rowGap?: string;
  columnGap?: string;
  alignItems?: 'start' | 'center' | 'end' | 'stretch';
  justifyItems?: 'start' | 'center' | 'end' | 'stretch';
  alignContent?: 'start' | 'center' | 'end' | 'stretch' | 'space-between' | 'space-around';
  justifyContent?: 'start' | 'center' | 'end' | 'stretch' | 'space-between' | 'space-around';
  minRowHeight?: string;
  autoFlow?: 'row' | 'column' | 'dense' | 'row dense' | 'column dense';
  className?: string;
  fullHeight?: boolean;
}

const StyledGrid = styled.div<GridProps>`
  display: grid;
  width: 100%;
  
  ${({ fullHeight }) => fullHeight && css`
    height: 100%;
  `}
  
  ${({ columns }) => columns && css`
    grid-template-columns: ${typeof columns === 'number' ? `repeat(${columns}, 1fr)` : columns};
  `}
  
  ${({ rows }) => rows && css`
    grid-template-rows: ${typeof rows === 'number' ? `repeat(${rows}, 1fr)` : rows};
  `}
  
  ${({ gap }) => gap && css`
    gap: ${gap};
  `}
  
  ${({ rowGap }) => rowGap && css`
    row-gap: ${rowGap};
  `}
  
  ${({ columnGap }) => columnGap && css`
    column-gap: ${columnGap};
  `}
  
  ${({ alignItems }) => alignItems && css`
    align-items: ${alignItems};
  `}
  
  ${({ justifyItems }) => justifyItems && css`
    justify-items: ${justifyItems};
  `}
  
  ${({ alignContent }) => alignContent && css`
    align-content: ${alignContent};
  `}
  
  ${({ justifyContent }) => justifyContent && css`
    justify-content: ${justifyContent};
  `}
  
  ${({ minRowHeight }) => minRowHeight && css`
    grid-auto-rows: minmax(${minRowHeight}, auto);
  `}
  
  ${({ autoFlow }) => autoFlow && css`
    grid-auto-flow: ${autoFlow};
  `}
`;

interface GridItemProps {
  children: React.ReactNode;
  colSpan?: number | string;
  rowSpan?: number | string;
  colStart?: number | string;
  colEnd?: number | string;
  rowStart?: number | string;
  rowEnd?: number | string;
  alignSelf?: 'start' | 'center' | 'end' | 'stretch';
  justifySelf?: 'start' | 'center' | 'end' | 'stretch';
  className?: string;
}

const StyledGridItem = styled.div<GridItemProps>`
  ${({ colSpan }) => colSpan && css`
    grid-column: span ${colSpan};
  `}
  
  ${({ rowSpan }) => rowSpan && css`
    grid-row: span ${rowSpan};
  `}
  
  ${({ colStart }) => colStart && css`
    grid-column-start: ${colStart};
  `}
  
  ${({ colEnd }) => colEnd && css`
    grid-column-end: ${colEnd};
  `}
  
  ${({ rowStart }) => rowStart && css`
    grid-row-start: ${rowStart};
  `}
  
  ${({ rowEnd }) => rowEnd && css`
    grid-row-end: ${rowEnd};
  `}
  
  ${({ alignSelf }) => alignSelf && css`
    align-self: ${alignSelf};
  `}
  
  ${({ justifySelf }) => justifySelf && css`
    justify-self: ${justifySelf};
  `}
`;

export const Grid: React.FC<GridProps> & { Item: React.FC<GridItemProps> } = ({
  children,
  ...props
}) => {
  return <StyledGrid {...props}>{children}</StyledGrid>;
};

const GridItem: React.FC<GridItemProps> = ({ children, ...props }) => {
  return <StyledGridItem {...props}>{children}</StyledGridItem>;
};

Grid.Item = GridItem;