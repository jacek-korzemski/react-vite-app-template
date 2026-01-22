import React from 'react';
import styled, { css, keyframes } from 'styled-components';

type LoaderSize = 'sm' | 'md' | 'lg' | 'xl';
type LoaderVariant = 'spinner' | 'dots' | 'pulse' | 'bars';

interface LoaderProps {
  size?: LoaderSize;
  variant?: LoaderVariant;
  color?: string;
  text?: string;
  fullscreen?: boolean;
  overlay?: boolean;
  className?: string;
}

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const bounce = keyframes`
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
`;

const barBounce = keyframes`
  0%, 40%, 100% { transform: scaleY(0.4); }
  20% { transform: scaleY(1); }
`;

const sizeMap = {
  sm: { size: 16, thickness: 2 },
  md: { size: 24, thickness: 3 },
  lg: { size: 40, thickness: 4 },
  xl: { size: 64, thickness: 5 },
};

interface LoaderContainerProps {
  $fullscreen?: boolean;
  $overlay?: boolean;
}

const LoaderContainer = styled.div<LoaderContainerProps>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.md};
  
  ${({ $fullscreen }) => $fullscreen && css`
    position: fixed;
    inset: 0;
    z-index: ${({ theme }) => theme.zIndex.modal + 10};
  `}
  
  ${({ $overlay, theme }) => $overlay && css`
    background-color: ${theme.colors.overlay};
  `}
`;

const LoaderText = styled.span`
  font-size: ${({ theme }) => theme.fontSize.md};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

// Spinner
interface SpinnerProps {
  $size: LoaderSize;
  $color?: string;
}

const Spinner = styled.div<SpinnerProps>`
  width: ${({ $size }) => sizeMap[$size].size}px;
  height: ${({ $size }) => sizeMap[$size].size}px;
  border: ${({ $size }) => sizeMap[$size].thickness}px solid ${({ theme }) => theme.colors.border};
  border-top-color: ${({ $color, theme }) => $color || theme.colors.primary};
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite;
`;

// Dots
const DotsContainer = styled.div<{ $size: LoaderSize }>`
  display: flex;
  gap: ${({ $size }) => sizeMap[$size].size / 4}px;
`;

const Dot = styled.div<{ $size: LoaderSize; $color?: string; $delay: number }>`
  width: ${({ $size }) => sizeMap[$size].size / 3}px;
  height: ${({ $size }) => sizeMap[$size].size / 3}px;
  background-color: ${({ $color, theme }) => $color || theme.colors.primary};
  border-radius: 50%;
  animation: ${bounce} 1.4s ease-in-out infinite both;
  animation-delay: ${({ $delay }) => $delay}s;
`;

// Pulse
const PulseCircle = styled.div<{ $size: LoaderSize; $color?: string }>`
  width: ${({ $size }) => sizeMap[$size].size}px;
  height: ${({ $size }) => sizeMap[$size].size}px;
  background-color: ${({ $color, theme }) => $color || theme.colors.primary};
  border-radius: 50%;
  animation: ${pulse} 1.5s ease-in-out infinite;
`;

// Bars
const BarsContainer = styled.div<{ $size: LoaderSize }>`
  display: flex;
  align-items: center;
  gap: ${({ $size }) => sizeMap[$size].size / 8}px;
  height: ${({ $size }) => sizeMap[$size].size}px;
`;

const Bar = styled.div<{ $size: LoaderSize; $color?: string; $delay: number }>`
  width: ${({ $size }) => sizeMap[$size].size / 6}px;
  height: 100%;
  background-color: ${({ $color, theme }) => $color || theme.colors.primary};
  animation: ${barBounce} 1.2s ease-in-out infinite;
  animation-delay: ${({ $delay }) => $delay}s;
`;

export const Loader: React.FC<LoaderProps> = ({
  size = 'md',
  variant = 'spinner',
  color,
  text,
  fullscreen = false,
  overlay = false,
  className,
}) => {
  const renderLoader = () => {
    switch (variant) {
      case 'dots':
        return (
          <DotsContainer $size={size}>
            <Dot $size={size} $color={color} $delay={-0.32} />
            <Dot $size={size} $color={color} $delay={-0.16} />
            <Dot $size={size} $color={color} $delay={0} />
          </DotsContainer>
        );
      case 'pulse':
        return <PulseCircle $size={size} $color={color} />;
      case 'bars':
        return (
          <BarsContainer $size={size}>
            <Bar $size={size} $color={color} $delay={-0.32} />
            <Bar $size={size} $color={color} $delay={-0.24} />
            <Bar $size={size} $color={color} $delay={-0.16} />
            <Bar $size={size} $color={color} $delay={-0.08} />
            <Bar $size={size} $color={color} $delay={0} />
          </BarsContainer>
        );
      default:
        return <Spinner $size={size} $color={color} />;
    }
  };

  return (
    <LoaderContainer 
      $fullscreen={fullscreen} 
      $overlay={overlay || fullscreen}
      className={className}
    >
      {renderLoader()}
      {text && <LoaderText>{text}</LoaderText>}
    </LoaderContainer>
  );
};

// Skeleton Loader
interface SkeletonProps {
  width?: string;
  height?: string;
  borderRadius?: string;
  variant?: 'text' | 'rectangular' | 'circular';
  animation?: 'pulse' | 'wave' | 'none';
}

const shimmer = keyframes`
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
`;

const SkeletonBase = styled.div<{
  $width?: string;
  $height?: string;
  $borderRadius?: string;
  $variant?: 'text' | 'rectangular' | 'circular';
  $animation?: 'pulse' | 'wave' | 'none';
}>`
  background-color: ${({ theme }) => theme.colors.surfaceHover};
  
  ${({ $variant, $width, $height, $borderRadius }) => {
    switch ($variant) {
      case 'text':
        return css`
          width: ${$width || '100%'};
          height: ${$height || '1em'};
          border-radius: ${$borderRadius || '4px'};
        `;
      case 'circular':
        return css`
          width: ${$width || '40px'};
          height: ${$height || '40px'};
          border-radius: 50%;
        `;
      default:
        return css`
          width: ${$width || '100%'};
          height: ${$height || '100px'};
          border-radius: ${$borderRadius || '4px'};
        `;
    }
  }}
  
  ${({ $animation, theme }) => {
    if ($animation === 'pulse') {
      return css`
        animation: ${pulse} 1.5s ease-in-out infinite;
      `;
    }
    if ($animation === 'wave') {
      return css`
        background: linear-gradient(
          90deg,
          ${theme.colors.surfaceHover} 25%,
          ${theme.colors.surfaceActive} 50%,
          ${theme.colors.surfaceHover} 75%
        );
        background-size: 200% 100%;
        animation: ${shimmer} 1.5s ease-in-out infinite;
      `;
    }
    return '';
  }}
`;

export const Skeleton: React.FC<SkeletonProps> = ({
  width,
  height,
  borderRadius,
  variant = 'rectangular',
  animation = 'wave',
}) => {
  return (
    <SkeletonBase
      $width={width}
      $height={height}
      $borderRadius={borderRadius}
      $variant={variant}
      $animation={animation}
    />
  );
};

// Page Loader (Fullscreen with freeze)
interface PageLoaderProps {
  isLoading: boolean;
  text?: string;
}

export const PageLoader: React.FC<PageLoaderProps> = ({ isLoading, text }) => {
  React.useEffect(() => {
    if (isLoading) {
      document.body.style.overflow = 'hidden';
      document.body.style.pointerEvents = 'none';
    } else {
      document.body.style.overflow = '';
      document.body.style.pointerEvents = '';
    }
    
    return () => {
      document.body.style.overflow = '';
      document.body.style.pointerEvents = '';
    };
  }, [isLoading]);

  if (!isLoading) return null;

  return (
    <Loader 
      fullscreen 
      overlay 
      size="lg" 
      text={text} 
    />
  );
};

// Content Loader (for Box/Container)
interface ContentLoaderProps {
  isLoading: boolean;
  children: React.ReactNode;
  minHeight?: string;
  text?: string;
}

const ContentLoaderWrapper = styled.div<{ $minHeight?: string }>`
  position: relative;
  min-height: ${({ $minHeight }) => $minHeight || '100px'};
`;

const ContentLoaderOverlay = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: ${({ theme }) => theme.colors.overlay};
  z-index: 1;
`;

export const ContentLoader: React.FC<ContentLoaderProps> = ({
  isLoading,
  children,
  minHeight,
  text,
}) => {
  return (
    <ContentLoaderWrapper $minHeight={minHeight}>
      {isLoading && (
        <ContentLoaderOverlay>
          <Loader text={text} />
        </ContentLoaderOverlay>
      )}
      {children}
    </ContentLoaderWrapper>
  );
};