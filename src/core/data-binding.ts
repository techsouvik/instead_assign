/**
 * Data Binding Engine
 * 
 * This module provides utilities for binding tax form fields to deeply nested
 * data structures using various path strategies (JSON Path, Object Path, etc.)
 */

import type { 
  DataBinding, 
  DataBindingStrategy, 
  ValidationRule,
  FieldDefinition 
} from '../types/annotation.js';

/**
 * Result of a data binding operation
 */
export interface DataBindingResult {
  /** The resolved value */
  value: any;
  /** Whether the binding was successful */
  success: boolean;
  /** Error message if binding failed */
  error?: string;
  /** Path that was resolved */
  resolvedPath?: string;
  /** Validation results */
  validationResults?: ValidationResult[];
}

/**
 * Result of a validation operation
 */
export interface ValidationResult {
  /** Whether validation passed */
  isValid: boolean;
  /** Error message if validation failed */
  message?: string;
  /** The validation rule that was applied */
  rule: ValidationRule;
}

/**
 * Data binding engine for resolving field values from nested data
 */
export class DataBindingEngine {
  private transformers: Map<string, (value: any) => any>;
  
  constructor() {
    this.transformers = new Map();
    this.registerDefaultTransformers();
  }
  
  /**
   * Register a custom transformer function
   */
  registerTransformer(name: string, transformer: (value: any) => any): void {
    this.transformers.set(name, transformer);
  }
  
  /**
   * Resolve a data binding against a data source
   */
  resolve(binding: DataBinding, data: Record<string, any>): DataBindingResult {
    try {
      // Resolve the value using the specified strategy
      let value = this.resolveValue(binding.strategy, binding.path, data);
      
      // Apply default value if needed
      if (value === undefined || value === null) {
        value = binding.defaultValue;
      }
      
      // Apply transformer if specified
      if (binding.transformer && this.transformers.has(binding.transformer)) {
        const transformer = this.transformers.get(binding.transformer)!;
        value = transformer(value);
      }
      
      // Validate the value
      const validationResults = binding.validation 
        ? this.validateValue(value, binding.validation)
        : [];
      
      const hasValidationErrors = validationResults.some(result => !result.isValid);
      
      return {
        value,
        success: !hasValidationErrors,
        resolvedPath: binding.path,
        validationResults
      };
      
    } catch (error) {
      return {
        value: binding.defaultValue,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        resolvedPath: binding.path
      };
    }
  }
  
  /**
   * Resolve a value using the specified strategy
   */
  private resolveValue(strategy: DataBindingStrategy, path: string, data: Record<string, any>): any {
    switch (strategy) {
      case 'jsonPath':
        return this.resolveJsonPath(path, data);
      case 'objectPath':
        return this.resolveObjectPath(path, data);
      case 'xpath':
        return this.resolveXPath(path, data);
      case 'custom':
        return this.resolveCustomPath(path, data);
      default:
        throw new Error(`Unsupported data binding strategy: ${strategy}`);
    }
  }
  
  /**
   * Resolve a JSONPath expression
   * Example: $.taxpayer.personalInfo.firstName
   */
  private resolveJsonPath(path: string, data: Record<string, any>): any {
    // Remove leading $ if present
    const cleanPath = path.startsWith('$.') ? path.substring(2) : path.startsWith('$') ? path.substring(1) : path;
    
    if (!cleanPath) {
      return data;
    }
    
    return this.resolveObjectPath(cleanPath, data);
  }
  
  /**
   * Resolve an object path (dot notation)
   * Example: taxpayer.personalInfo.firstName
   */
  private resolveObjectPath(path: string, data: Record<string, any>): any {
    const pathParts = path.split('.');
    let current = data;
    
    for (const part of pathParts) {
      if (current === null || current === undefined) {
        return undefined;
      }
      
      // Handle array indices
      if (part.includes('[') && part.includes(']')) {
        const arrayMatch = part.match(/^([^[]+)\[(\d+)\]$/);
        if (arrayMatch) {
          const [, arrayName, indexStr] = arrayMatch;
          const index = parseInt(indexStr, 10);
          current = current[arrayName]?.[index];
        } else {
          current = current[part];
        }
      } else {
        current = current[part];
      }
    }
    
    return current;
  }
  
  /**
   * Resolve an XPath expression (for XML data)
   * This is a simplified implementation
   */
  private resolveXPath(path: string, data: Record<string, any>): any {
    // For this implementation, we'll treat XPath like object path
    // In a real implementation, you'd parse XML and use proper XPath
    const objectPath = path
      .replace(/^\/+/, '')
      .replace(/\//g, '.')
      .replace(/\[@([^\]]+)\]/g, ''); // Remove attribute selectors for now
    
    return this.resolveObjectPath(objectPath, data);
  }
  
  /**
   * Resolve a custom path expression
   * This allows for custom logic in path resolution
   */
  private resolveCustomPath(path: string, data: Record<string, any>): any {
    // Custom path could include function calls or complex expressions
    // For now, we'll support simple function syntax: functionName(arg1, arg2)
    const functionMatch = path.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\(([^)]*)\)$/);
    
    if (functionMatch) {
      const [, functionName, argsStr] = functionMatch;
      const args = argsStr ? argsStr.split(',').map(arg => arg.trim()) : [];
      
      switch (functionName) {
        case 'sum':
          return this.sumFields(args, data);
        case 'concat':
          return this.concatFields(args, data);
        case 'format':
          return this.formatField(args, data);
        default:
          throw new Error(`Unknown custom function: ${functionName}`);
      }
    }
    
    // Fallback to object path
    return this.resolveObjectPath(path, data);
  }
  
  /**
   * Sum multiple fields
   */
  private sumFields(fieldPaths: string[], data: Record<string, any>): number {
    let sum = 0;
    for (const path of fieldPaths) {
      const value = this.resolveObjectPath(path, data);
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        sum += numValue;
      }
    }
    return sum;
  }
  
  /**
   * Concatenate multiple fields
   */
  private concatFields(fieldPaths: string[], data: Record<string, any>): string {
    const values = fieldPaths.map(path => {
      const value = this.resolveObjectPath(path, data);
      return value?.toString() || '';
    });
    return values.join(' ');
  }
  
  /**
   * Format a field value
   */
  private formatField(args: string[], data: Record<string, any>): string {
    if (args.length < 2) {
      return '';
    }
    
    const [fieldPath, format] = args;
    const value = this.resolveObjectPath(fieldPath, data);
    
    // Simple formatting examples
    switch (format) {
      case 'currency':
        return this.formatCurrency(value);
      case 'ssn':
        return this.formatSSN(value);
      case 'phone':
        return this.formatPhone(value);
      default:
        return value?.toString() || '';
    }
  }
  
  /**
   * Validate a value against validation rules
   */
  private validateValue(value: any, rules: ValidationRule[]): ValidationResult[] {
    return rules.map(rule => {
      switch (rule.type) {
        case 'required':
          return {
            isValid: value !== null && value !== undefined && value !== '',
            message: rule.errorMessage || 'This field is required',
            rule
          };
        
        case 'pattern':
          const pattern = new RegExp(rule.params?.pattern || '.*');
          const stringValue = value?.toString() || '';
          return {
            isValid: pattern.test(stringValue),
            message: rule.errorMessage || 'Value does not match required pattern',
            rule
          };
        
        case 'range':
          const numValue = parseFloat(value);
          const min = rule.params?.min;
          const max = rule.params?.max;
          let isValid = !isNaN(numValue);
          
          if (isValid && min !== undefined) {
            isValid = numValue >= min;
          }
          
          if (isValid && max !== undefined) {
            isValid = numValue <= max;
          }
          
          return {
            isValid,
            message: rule.errorMessage || `Value must be between ${min} and ${max}`,
            rule
          };
        
        case 'custom':
          // Custom validation would require a function registry
          return {
            isValid: true,
            message: '',
            rule
          };
        
        default:
          return {
            isValid: true,
            message: '',
            rule
          };
      }
    });
  }
  
  /**
   * Register default transformers
   */
  private registerDefaultTransformers(): void {
    this.registerTransformer('uppercase', (value: any) => 
      value?.toString().toUpperCase() || '');
    
    this.registerTransformer('lowercase', (value: any) => 
      value?.toString().toLowerCase() || '');
    
    this.registerTransformer('currency', (value: any) => 
      this.formatCurrency(value));
    
    this.registerTransformer('ssn', (value: any) => 
      this.formatSSN(value));
    
    this.registerTransformer('phone', (value: any) => 
      this.formatPhone(value));
    
    this.registerTransformer('date', (value: any) => 
      this.formatDate(value));
  }
  
  /**
   * Format a value as currency
   */
  private formatCurrency(value: any): string {
    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
      return '';
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(numValue);
  }
  
  /**
   * Format a value as SSN (XXX-XX-XXXX)
   */
  private formatSSN(value: any): string {
    const stringValue = value?.toString().replace(/\D/g, '') || '';
    if (stringValue.length !== 9) {
      return stringValue;
    }
    return `${stringValue.slice(0, 3)}-${stringValue.slice(3, 5)}-${stringValue.slice(5)}`;
  }
  
  /**
   * Format a value as phone number (XXX) XXX-XXXX
   */
  private formatPhone(value: any): string {
    const stringValue = value?.toString().replace(/\D/g, '') || '';
    if (stringValue.length !== 10) {
      return stringValue;
    }
    return `(${stringValue.slice(0, 3)}) ${stringValue.slice(3, 6)}-${stringValue.slice(6)}`;
  }
  
  /**
   * Format a value as date
   */
  private formatDate(value: any): string {
    try {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        return value?.toString() || '';
      }
      return date.toLocaleDateString('en-US');
    } catch {
      return value?.toString() || '';
    }
  }
}

/**
 * Utility function to create data bindings
 */
export function createDataBinding(
  strategy: DataBindingStrategy,
  path: string,
  options: {
    defaultValue?: any;
    transformer?: string;
    validation?: ValidationRule[];
  } = {}
): DataBinding {
  return {
    strategy,
    path,
    defaultValue: options.defaultValue,
    transformer: options.transformer,
    validation: options.validation
  };
}

/**
 * Utility function to create validation rules
 */
export function createValidationRule(
  type: ValidationRule['type'],
  params?: Record<string, any>,
  errorMessage?: string
): ValidationRule {
  return {
    type,
    params,
    errorMessage
  };
}

/**
 * Batch resolve multiple data bindings
 */
export function batchResolve(
  bindings: { fieldId: string; binding: DataBinding }[],
  data: Record<string, any>,
  engine?: DataBindingEngine
): Record<string, DataBindingResult> {
  const bindingEngine = engine || new DataBindingEngine();
  const results: Record<string, DataBindingResult> = {};
  
  for (const { fieldId, binding } of bindings) {
    results[fieldId] = bindingEngine.resolve(binding, data);
  }
  
  return results;
}


