import React from 'react';
import { 
  FaSpinner, FaExclamationTriangle, FaCheckCircle, FaInfoCircle,
  FaTimes, FaSyncAlt, FaWifi
} from 'react-icons/fa';
import { MdCloudOff, MdError } from 'react-icons/md';

// Loading Spinner Component
export const LoadingSpinner = ({ size = 'md', text, className = '' }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12'
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <FaSpinner className={`animate-spin text-blue-500 ${sizes[size]}`} />
      {text && <span className="ml-2 text-gray-600">{text}</span>}
    </div>
  );
};

// Skeleton Loading Component
export const Skeleton = ({ 
  width = 'w-full', 
  height = 'h-4', 
  rounded = 'rounded', 
  className = '' 
}) => {
  return (
    <div className={`animate-pulse bg-gray-200 ${width} ${height} ${rounded} ${className}`}></div>
  );
};

// Card Skeleton for dashboard cards
export const CardSkeleton = () => {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <Skeleton width="w-32" height="h-4" />
        <Skeleton width="w-6" height="h-6" rounded="rounded-full" />
      </div>
      <Skeleton width="w-20" height="h-8" className="mb-2" />
      <Skeleton width="w-16" height="h-3" />
    </div>
  );
};

// Table Skeleton
export const TableSkeleton = ({ rows = 5, columns = 4 }) => {
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      {/* Header */}
      <div className="bg-gray-50 p-4">
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: columns }).map((_, index) => (
            <Skeleton key={index} width="w-24" height="h-4" />
          ))}
        </div>
      </div>
      
      {/* Rows */}
      <div className="divide-y divide-gray-200">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="p-4">
            <div className="grid grid-cols-4 gap-4 items-center">
              {Array.from({ length: columns }).map((_, colIndex) => (
                <Skeleton key={colIndex} width="w-20" height="h-4" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Alert Components
export const Alert = ({ 
  type = 'info', 
  title, 
  message, 
  dismissible = false, 
  onDismiss,
  className = '',
  actions = null
}) => {
  const types = {
    success: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      icon: FaCheckCircle,
      iconColor: 'text-green-400',
      titleColor: 'text-green-800',
      messageColor: 'text-green-700'
    },
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      icon: FaExclamationTriangle,
      iconColor: 'text-red-400',
      titleColor: 'text-red-800',
      messageColor: 'text-red-700'
    },
    warning: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      icon: FaExclamationTriangle,
      iconColor: 'text-yellow-400',
      titleColor: 'text-yellow-800',
      messageColor: 'text-yellow-700'
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      icon: FaInfoCircle,
      iconColor: 'text-blue-400',
      titleColor: 'text-blue-800',
      messageColor: 'text-blue-700'
    }
  };

  const config = types[type];
  const IconComponent = config.icon;

  return (
    <div className={`
      ${config.bg} ${config.border} border rounded-lg p-4 ${className}
    `}>
      <div className="flex">
        <div className="flex-shrink-0">
          <IconComponent className={`w-5 h-5 ${config.iconColor}`} />
        </div>
        <div className="ml-3 flex-1">
          {title && (
            <h3 className={`text-sm font-medium ${config.titleColor}`}>
              {title}
            </h3>
          )}
          {message && (
            <div className={`text-sm ${title ? 'mt-1' : ''} ${config.messageColor}`}>
              {message}
            </div>
          )}
          {actions && (
            <div className="mt-2">
              {actions}
            </div>
          )}
        </div>
        {dismissible && (
          <div className="ml-auto pl-3">
            <div className="-mx-1.5 -my-1.5">
              <button
                onClick={onDismiss}
                className={`
                  inline-flex rounded-md p-1.5 focus:outline-none focus:ring-2 focus:ring-offset-2
                  ${config.iconColor} hover:${config.bg}
                `}
              >
                <FaTimes className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Toast Notification
export const Toast = ({ 
  type = 'info', 
  title, 
  message, 
  visible = true, 
  onClose,
  autoClose = true,
  duration = 5000 
}) => {
  React.useEffect(() => {
    if (autoClose && visible) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [autoClose, visible, duration, onClose]);

  if (!visible) return null;

  const types = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-yellow-500',
    info: 'bg-blue-500'
  };

  return (
    <div className={`
      fixed top-4 right-4 max-w-sm w-full ${types[type]} text-white rounded-lg shadow-lg p-4 z-50
      transform transition-all duration-300 ${visible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
    `}>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          {title && <h4 className="font-medium">{title}</h4>}
          {message && <p className="text-sm opacity-90">{message}</p>}
        </div>
        <button
          onClick={onClose}
          className="ml-2 hover:opacity-75"
        >
          <FaTimes className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// Error Boundary Component
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorDisplay 
          title="Something went wrong"
          message="An unexpected error occurred. Please try refreshing the page."
          onRetry={() => this.setState({ hasError: false, error: null })}
        />
      );
    }

    return this.props.children;
  }
}

// Generic Error Display
export const ErrorDisplay = ({ 
  title = 'Error', 
  message = 'Something went wrong', 
  onRetry,
  type = 'generic',
  className = ''
}) => {
  const getErrorConfig = (type) => {
    switch (type) {
      case 'network':
        return {
          icon: MdCloudOff,
          title: 'Connection Error',
          message: 'Unable to connect to the server. Please check your internet connection.'
        };
      case 'notFound':
        return {
          icon: MdError,
          title: 'Not Found',
          message: 'The requested resource could not be found.'
        };
      case 'permission':
        return {
          icon: FaExclamationTriangle,
          title: 'Access Denied',
          message: 'You do not have permission to access this resource.'
        };
      default:
        return {
          icon: FaExclamationTriangle,
          title,
          message
        };
    }
  };

  const config = getErrorConfig(type);
  const IconComponent = config.icon;

  return (
    <div className={`flex flex-col items-center justify-center min-h-64 p-8 ${className}`}>
      <IconComponent className="w-16 h-16 text-gray-400 mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">{config.title}</h3>
      <p className="text-gray-600 text-center mb-6">{config.message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <FaSyncAlt className="mr-2" />
          Try Again
        </button>
      )}
    </div>
  );
};

// Empty State Component
export const EmptyState = ({ 
  icon: Icon = FaInfoCircle,
  title = 'No data found',
  message = 'There is no data to display at the moment.',
  action = null,
  className = ''
}) => {
  return (
    <div className={`flex flex-col items-center justify-center min-h-64 p-8 ${className}`}>
      <Icon className="w-12 h-12 text-gray-400 mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-center mb-6">{message}</p>
      {action}
    </div>
  );
};

// Progress Bar
export const ProgressBar = ({ 
  value = 0, 
  max = 100, 
  size = 'md',
  color = 'blue',
  showLabel = false,
  label,
  className = ''
}) => {
  const percentage = Math.min((value / max) * 100, 100);
  
  const sizes = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  };
  
  const colors = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    purple: 'bg-purple-500'
  };

  return (
    <div className={className}>
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm text-gray-700">{label}</span>
          {showLabel && (
            <span className="text-sm text-gray-500">{Math.round(percentage)}%</span>
          )}
        </div>
      )}
      <div className={`w-full bg-gray-200 rounded-full ${sizes[size]}`}>
        <div 
          className={`${colors[color]} ${sizes[size]} rounded-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

// Badge Component
export const Badge = ({ 
  children, 
  variant = 'default', 
  size = 'md',
  className = '' 
}) => {
  const variants = {
    default: 'bg-gray-100 text-gray-800',
    primary: 'bg-blue-100 text-blue-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    danger: 'bg-red-100 text-red-800',
    info: 'bg-blue-100 text-blue-800'
  };
  
  const sizes = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  return (
    <span className={`
      inline-flex items-center rounded-full font-medium
      ${variants[variant]}
      ${sizes[size]}
      ${className}
    `}>
      {children}
    </span>
  );
};

// Confirmation Modal
export const ConfirmModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = 'Confirm Action',
  message = 'Are you sure you want to continue?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'default',
  loading = false
}) => {
  const types = {
    default: 'bg-blue-600 hover:bg-blue-700',
    danger: 'bg-red-600 hover:bg-red-700',
    warning: 'bg-yellow-600 hover:bg-yellow-700'
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full m-4">
        <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex justify-end space-x-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-md transition-colors"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 text-white rounded-md transition-colors ${types[type]} ${
              loading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {loading ? (
              <div className="flex items-center">
                <LoadingSpinner size="sm" />
                <span className="ml-2">Loading...</span>
              </div>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
