import React from 'react';
import styled, { css } from 'styled-components';

interface FullScreenProps {
  children: React.ReactNode;
  center?: boolean;
  padding?: string;
  className?: string;
}

const StyledFullScreen = styled.div<FullScreenProps>`
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.background};
  
  ${({ center }) => center && css`
    display: flex;
    align-items: center;
    justify-content: center;
  `}
  
  ${({ padding }) => padding && css`
    padding: ${padding};
  `}
`;

export const FullScreen: React.FC<FullScreenProps> = ({ children, ...props }) => {
  return <StyledFullScreen {...props}>{children}</StyledFullScreen>;
};

interface ContainerProps {
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'full';
  padding?: string;
  center?: boolean;
  className?: string;
}

const maxWidthMap = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  xxl: '1536px',
  full: '100%',
};

const StyledContainer = styled.div<ContainerProps>`
  width: 100%;
  max-width: ${({ maxWidth = 'xl' }) => maxWidthMap[maxWidth]};
  
  ${({ center }) => center && css`
    margin-left: auto;
    margin-right: auto;
  `}
  
  ${({ padding }) => padding && css`
    padding: ${padding};
  `}
`;

export const Container: React.FC<ContainerProps> = ({ children, center = true, ...props }) => {
  return <StyledContainer center={center} {...props}>{children}</StyledContainer>;
};