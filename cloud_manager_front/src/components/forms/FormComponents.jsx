import React, { useState } from 'react';
import { FaEye, FaEyeSlash, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';

// Input Field with validation and states
export const InputField = ({
  label,
  type = 'text',
  value,
  onChange,
  error,
  success,
  placeholder,
  disabled,
  required,
  icon,
  helpText,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState(false);

  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;

  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-gray-400 text-sm">{icon}</span>
          </div>
        )}
        
        <input
          type={inputType}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          disabled={disabled}
          className={`
            w-full px-3 py-2 border rounded-md transition-all duration-200 focus:outline-none
            ${icon ? 'pl-10' : ''}
            ${isPassword ? 'pr-10' : ''}
            ${error 
              ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500' 
              : success 
                ? 'border-green-500 focus:ring-2 focus:ring-green-500 focus:border-green-500'
                : focused
                  ? 'border-blue-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                  : 'border-gray-300 hover:border-gray-400'
            }
            ${disabled ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'}
          `}
          {...props}
        />
        
        {isPassword && (
          <button
            type="button"
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? (
              <FaEyeSlash className="text-gray-400 hover:text-gray-600" />
            ) : (
              <FaEye className="text-gray-400 hover:text-gray-600" />
            )}
          </button>
        )}
      </div>
      
      {helpText && !error && !success && (
        <p className="mt-1 text-xs text-gray-500">{helpText}</p>
      )}
      
      {error && (
        <div className="mt-1 flex items-center text-red-600">
          <FaExclamationTriangle className="mr-1 text-xs" />
          <span className="text-xs">{error}</span>
        </div>
      )}
      
      {success && (
        <div className="mt-1 flex items-center text-green-600">
          <FaCheckCircle className="mr-1 text-xs" />
          <span className="text-xs">{success}</span>
        </div>
      )}
    </div>
  );
};

// Select dropdown with validation
export const SelectField = ({
  label,
  value,
  onChange,
  options,
  error,
  success,
  placeholder = "Select an option...",
  disabled,
  required,
  helpText,
  ...props
}) => {
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`
          w-full px-3 py-2 border rounded-md transition-all duration-200 focus:outline-none
          ${error 
            ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500' 
            : success 
              ? 'border-green-500 focus:ring-2 focus:ring-green-500 focus:border-green-500'
              : 'border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
          }
          ${disabled ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'}
        `}
        {...props}
      >
        <option value="" disabled>{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      
      {helpText && !error && !success && (
        <p className="mt-1 text-xs text-gray-500">{helpText}</p>
      )}
      
      {error && (
        <div className="mt-1 flex items-center text-red-600">
          <FaExclamationTriangle className="mr-1 text-xs" />
          <span className="text-xs">{error}</span>
        </div>
      )}
      
      {success && (
        <div className="mt-1 flex items-center text-green-600">
          <FaCheckCircle className="mr-1 text-xs" />
          <span className="text-xs">{success}</span>
        </div>
      )}
    </div>
  );
};

// Textarea with validation
export const TextareaField = ({
  label,
  value,
  onChange,
  error,
  success,
  placeholder,
  disabled,
  required,
  rows = 4,
  helpText,
  maxLength,
  ...props
}) => {
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <textarea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        rows={rows}
        maxLength={maxLength}
        className={`
          w-full px-3 py-2 border rounded-md transition-all duration-200 focus:outline-none resize-vertical
          ${error 
            ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500' 
            : success 
              ? 'border-green-500 focus:ring-2 focus:ring-green-500 focus:border-green-500'
              : 'border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
          }
          ${disabled ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'}
        `}
        {...props}
      />
      
      <div className="flex justify-between items-center mt-1">
        <div>
          {helpText && !error && !success && (
            <p className="text-xs text-gray-500">{helpText}</p>
          )}
          
          {error && (
            <div className="flex items-center text-red-600">
              <FaExclamationTriangle className="mr-1 text-xs" />
              <span className="text-xs">{error}</span>
            </div>
          )}
          
          {success && (
            <div className="flex items-center text-green-600">
              <FaCheckCircle className="mr-1 text-xs" />
              <span className="text-xs">{success}</span>
            </div>
          )}
        </div>
        
        {maxLength && (
          <span className="text-xs text-gray-500">
            {value?.length || 0}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
};

// Button with loading states
export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  onClick,
  type = 'button',
  className = '',
  ...props
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200';
  
  const variants = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500',
    secondary: 'bg-gray-600 hover:bg-gray-700 text-white focus:ring-gray-500',
    success: 'bg-green-600 hover:bg-green-700 text-white focus:ring-green-500',
    danger: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500',
    warning: 'bg-yellow-600 hover:bg-yellow-700 text-white focus:ring-yellow-500',
    outline: 'border-2 border-gray-300 hover:border-gray-400 text-gray-700 hover:bg-gray-50 focus:ring-gray-500',
    ghost: 'text-gray-700 hover:bg-gray-100 focus:ring-gray-500',
  };
  
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
    xl: 'px-8 py-4 text-lg',
  };
  
  const isDisabled = disabled || loading;
  
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      className={`
        ${baseClasses}
        ${variants[variant]}
        ${sizes[size]}
        ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      {...props}
    >
      {loading && (
        <svg 
          className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" 
          xmlns="http://www.w3.org/2000/svg" 
          fill="none" 
          viewBox="0 0 24 24"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      {!loading && icon && (
        <span className="mr-2">{icon}</span>
      )}
      {children}
    </button>
  );
};

// Form wrapper with validation
export const Form = ({ 
  children, 
  onSubmit, 
  title, 
  description,
  loading = false,
  className = '',
  ...props 
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(e);
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
      {title && (
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          {description && (
            <p className="mt-1 text-sm text-gray-600">{description}</p>
          )}
        </div>
      )}
      
      <form onSubmit={handleSubmit} {...props}>
        <fieldset disabled={loading}>
          {children}
        </fieldset>
      </form>
    </div>
  );
};

// Checkbox with validation
export const CheckboxField = ({
  label,
  checked,
  onChange,
  error,
  disabled,
  required,
  helpText,
  ...props
}) => {
  return (
    <div className="mb-4">
      <div className="flex items-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          {...props}
        />
        <label className="ml-2 block text-sm text-gray-900">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      </div>
      
      {helpText && !error && (
        <p className="mt-1 text-xs text-gray-500 ml-6">{helpText}</p>
      )}
      
      {error && (
        <div className="mt-1 flex items-center text-red-600 ml-6">
          <FaExclamationTriangle className="mr-1 text-xs" />
          <span className="text-xs">{error}</span>
        </div>
      )}
    </div>
  );
};

// Radio group
export const RadioGroup = ({
  label,
  options,
  value,
  onChange,
  error,
  disabled,
  required,
  helpText,
  ...props
}) => {
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="space-y-2">
        {options.map((option) => (
          <div key={option.value} className="flex items-center">
            <input
              type="radio"
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              disabled={disabled}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              {...props}
            />
            <label className="ml-2 block text-sm text-gray-900">
              {option.label}
            </label>
          </div>
        ))}
      </div>
      
      {helpText && !error && (
        <p className="mt-1 text-xs text-gray-500">{helpText}</p>
      )}
      
      {error && (
        <div className="mt-1 flex items-center text-red-600">
          <FaExclamationTriangle className="mr-1 text-xs" />
          <span className="text-xs">{error}</span>
        </div>
      )}
    </div>
  );
};
