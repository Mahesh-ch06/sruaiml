import React from 'react';
import { motion } from 'framer-motion';
import './EnhancedVisualDesign.css';

// Enhanced Animation Variants
export const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: "easeOut" as const }
};

export const fadeInScale = {
  initial: { opacity: 0, scale: 0.8 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: 0.5, ease: "easeOut" as const }
};

export const slideInLeft = {
  initial: { opacity: 0, x: -100 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.6, ease: "easeOut" as const }
};

export const slideInRight = {
  initial: { opacity: 0, x: 100 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.6, ease: "easeOut" as const }
};

export const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export const bounceIn = {
  initial: { opacity: 0, scale: 0.3 },
  animate: { 
    opacity: 1, 
    scale: 1,
    transition: {
      type: "spring",
      damping: 15,
      stiffness: 300
    }
  }
};

export const floatingAnimation = {
  animate: {
    y: [-10, 10, -10],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: "easeInOut" as const
    }
  }
};

export const pulseGlow = {
  animate: {
    boxShadow: [
      "0 0 20px rgba(59, 130, 246, 0.3)",
      "0 0 40px rgba(59, 130, 246, 0.6)",
      "0 0 20px rgba(59, 130, 246, 0.3)"
    ],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut" as const
    }
  }
};

// Enhanced Glassmorphism Components
interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  intensity?: 'light' | 'medium' | 'strong';
  color?: 'blue' | 'purple' | 'pink' | 'green' | 'orange';
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = '', 
  intensity = 'medium',
  color = 'blue'
}) => {
  const getGlassClasses = () => {
    const baseClasses = 'backdrop-blur border border-opacity-20 rounded-2xl shadow-2xl';
    
    const intensityClasses = {
      light: 'backdrop-blur-sm bg-opacity-10',
      medium: 'backdrop-blur-md bg-opacity-15',
      strong: 'backdrop-blur-lg bg-opacity-20'
    };

    const colorClasses = {
      blue: 'bg-gradient-to-br from-blue-400/20 to-blue-600/20 border-blue-400/30',
      purple: 'bg-gradient-to-br from-purple-400/20 to-purple-600/20 border-purple-400/30',
      pink: 'bg-gradient-to-br from-pink-400/20 to-pink-600/20 border-pink-400/30',
      green: 'bg-gradient-to-br from-green-400/20 to-green-600/20 border-green-400/30',
      orange: 'bg-gradient-to-br from-orange-400/20 to-orange-600/20 border-orange-400/30'
    };

    return `${baseClasses} ${intensityClasses[intensity]} ${colorClasses[color]} ${className}`;
  };

  return (
    <motion.div
      className={getGlassClasses()}
      initial={fadeInScale.initial}
      animate={fadeInScale.animate}
      transition={fadeInScale.transition}
      whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.98 }}
    >
      {children}
    </motion.div>
  );
};

// Enhanced Gradient Button
interface GradientButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}

export const GradientButton: React.FC<GradientButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  className = ''
}) => {
  const getVariantClasses = () => {
    const variants = {
      primary: 'from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600',
      secondary: 'from-gray-400 via-gray-500 to-gray-600 hover:from-gray-500 hover:via-gray-600 hover:to-gray-700',
      success: 'from-green-400 via-emerald-500 to-teal-500 hover:from-green-500 hover:via-emerald-600 hover:to-teal-600',
      warning: 'from-yellow-400 via-orange-500 to-red-500 hover:from-yellow-500 hover:via-orange-600 hover:to-red-600',
      danger: 'from-red-400 via-red-500 to-red-600 hover:from-red-500 hover:via-red-600 hover:to-red-700'
    };
    return variants[variant];
  };

  const getSizeClasses = () => {
    const sizes = {
      sm: 'px-4 py-2 text-sm',
      md: 'px-6 py-3 text-base',
      lg: 'px-8 py-4 text-lg'
    };
    return sizes[size];
  };

  return (
    <motion.button
      className={`
        relative overflow-hidden bg-gradient-to-r ${getVariantClasses()} 
        ${getSizeClasses()} rounded-xl font-semibold text-white 
        shadow-lg transform transition-all duration-300 
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-2xl active:scale-95'}
        ${className}
      `}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={!disabled ? { scale: 1.05 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Shimmer Effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12"
        initial={{ x: '-100%' }}
        animate={{ x: '200%' }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" as const }}
      />
      
      <span className="relative z-10 flex items-center justify-center gap-2">
        {loading && (
          <motion.div 
            className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" as const }}
          />
        )}
        {children}
      </span>
    </motion.button>
  );
};

// Enhanced Progress Bar with Animations
interface AnimatedProgressProps {
  value: number;
  max?: number;
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'pink';
  showLabel?: boolean;
  height?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

export const AnimatedProgress: React.FC<AnimatedProgressProps> = ({
  value,
  max = 100,
  color = 'blue',
  showLabel = true,
  height = 'md',
  animated = true
}) => {
  const percentage = Math.min((value / max) * 100, 100);

  const getColorClasses = () => {
    const colors = {
      blue: 'from-blue-400 to-blue-600',
      green: 'from-green-400 to-green-600',
      purple: 'from-purple-400 to-purple-600',
      orange: 'from-orange-400 to-orange-600',
      pink: 'from-pink-400 to-pink-600'
    };
    return colors[color];
  };

  const getHeightClasses = () => {
    const heights = {
      sm: 'h-2',
      md: 'h-4',
      lg: 'h-6'
    };
    return heights[height];
  };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between mb-2 text-sm font-medium">
          <span>Progress</span>
          <span>{Math.round(percentage)}%</span>
        </div>
      )}
      <div className={`w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden ${getHeightClasses()}`}>
        <motion.div
          className={`${getHeightClasses()} bg-gradient-to-r ${getColorClasses()} rounded-full relative overflow-hidden`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" as const }}
        >
          {animated && (
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
              animate={{ x: ['-100%', '100%'] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" as const }}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
};

// Floating Particles Background
export const FloatingParticles: React.FC = () => {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    size: Math.random() * 6 + 2,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: Math.random() * 10 + 10,
    delay: Math.random() * 5
  }));

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full bg-gradient-to-r from-blue-400/20 to-purple-400/20 blur-sm"
          style={{
            width: particle.size,
            height: particle.size,
            left: `${particle.x}%`,
            top: `${particle.y}%`,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 10, 0],
            opacity: [0.3, 0.8, 0.3],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
};

// Enhanced Card with Hover Effects
interface HoverCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
}

export const HoverCard: React.FC<HoverCardProps> = ({ 
  children, 
  className = '', 
  glowColor = 'blue' 
}) => {
  return (
    <motion.div
      className={`relative p-6 rounded-2xl border transition-all duration-300 ${className}`}
      whileHover={{
        scale: 1.03,
        boxShadow: `0 20px 40px rgba(0, 0, 0, 0.1), 0 0 30px rgba(59, 130, 246, 0.3)`,
        transition: { duration: 0.3 }
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Hover Glow Effect */}
      <motion.div
        className={`absolute inset-0 rounded-2xl opacity-0 bg-gradient-to-r from-${glowColor}-400/10 to-${glowColor}-600/10`}
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      />
      
      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  );
};

// Enhanced Badge with Animations
interface AnimatedBadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md' | 'lg';
  pulse?: boolean;
  glow?: boolean;
}

export const AnimatedBadge: React.FC<AnimatedBadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  pulse = false,
  glow = false
}) => {
  const getVariantClasses = () => {
    const variants = {
      default: 'bg-gradient-to-r from-gray-500 to-gray-600 text-white',
      success: 'bg-gradient-to-r from-green-500 to-emerald-600 text-white',
      warning: 'bg-gradient-to-r from-yellow-500 to-orange-600 text-white',
      danger: 'bg-gradient-to-r from-red-500 to-red-600 text-white',
      info: 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
    };
    return variants[variant];
  };

  const getSizeClasses = () => {
    const sizes = {
      sm: 'px-2 py-1 text-xs',
      md: 'px-3 py-1 text-sm',
      lg: 'px-4 py-2 text-base'
    };
    return sizes[size];
  };

  return (
    <motion.span
      className={`
        inline-flex items-center rounded-full font-semibold
        ${getVariantClasses()} ${getSizeClasses()}
        ${glow ? 'shadow-lg' : ''}
      `}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ 
        type: "spring", 
        damping: 15, 
        stiffness: 300,
        duration: 0.3 
      }}
      style={{
        boxShadow: glow ? `0 0 20px rgba(59, 130, 246, 0.5)` : undefined
      }}
    >
      <motion.div
        animate={pulse ? {
          scale: [1, 1.1, 1],
          transition: { duration: 2, repeat: Infinity }
        } : {}}
      >
        {children}
      </motion.div>
    </motion.span>
  );
};

// Enhanced Loading Spinner
interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  text?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  color = 'blue',
  text
}) => {
  const getSizeClasses = () => {
    const sizes = {
      sm: 'w-6 h-6',
      md: 'w-10 h-10',
      lg: 'w-16 h-16'
    };
    return sizes[size];
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-3">
      <motion.div
        className={`${getSizeClasses()} rounded-full border-4 border-gray-200`}
        style={{
          borderTopColor: `rgb(59, 130, 246)`,
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" as const }}
      />
      {text && (
        <motion.p
          className="text-sm text-gray-600 dark:text-gray-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {text}
        </motion.p>
      )}
    </div>
  );
};

// Enhanced Modal with Backdrop Blur
interface EnhancedModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const EnhancedModal: React.FC<EnhancedModalProps> = ({
  isOpen,
  onClose,
  children,
  title,
  size = 'md'
}) => {
  const getSizeClasses = () => {
    const sizes = {
      sm: 'max-w-md',
      md: 'max-w-lg',
      lg: 'max-w-2xl',
      xl: 'max-w-4xl'
    };
    return sizes[size];
  };

  if (!isOpen) return null;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <motion.div
        className={`relative w-full ${getSizeClasses()} bg-white dark:bg-gray-900 rounded-2xl shadow-2xl`}
        initial={{ scale: 0.8, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: 50 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
      >
        {title && (
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold">{title}</h2>
          </div>
        )}
        
        <div className="p-6">
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
};