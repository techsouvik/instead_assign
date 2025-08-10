/**
 * Validation System for Tax Form Fields
 * 
 * This module provides comprehensive validation for different field types,
 * data formats, and business rules specific to tax forms.
 */

import type { 
  FieldDefinition, 
  FieldType, 
  ValidationRule,
  TaxFormAnnotation 
} from '../types/annotation.js';

/**
 * Validation result for a single field
 */
export interface FieldValidationResult {
  fieldId: string;
  fieldName: string;
  isValid: boolean;
  errors: string[];
  warnings: string[];
  formattedValue?: string;
}

/**
 * Validation result for an entire form
 */
export interface FormValidationResult {
  formId: string;
  isValid: boolean;
  fieldResults: FieldValidationResult[];
  globalErrors: string[];
  summary: {
    totalFields: number;
    validFields: number;
    invalidFields: number;
    warningFields: number;
  };
}

/**
 * Validation context for field validation
 */
export interface ValidationContext {
  formData: Record<string, any>;
  allFields: FieldDefinition[];
  taxYear: number;
  currentField: FieldDefinition;
}

/**
 * Field type validator interface
 */
export interface FieldTypeValidator {
  validate(value: any, field: FieldDefinition, context: ValidationContext): FieldValidationResult;
  format(value: any, field: FieldDefinition): string;
}

/**
 * Tax Form Validation Engine
 */
export class TaxFormValidator {
  private typeValidators: Map<FieldType, FieldTypeValidator>;
  
  constructor() {
    this.typeValidators = new Map();
    this.registerDefaultValidators();
  }
  
  /**
   * Register a custom field type validator
   */
  registerValidator(fieldType: FieldType, validator: FieldTypeValidator): void {
    this.typeValidators.set(fieldType, validator);
  }
  
  /**
   * Validate an entire tax form
   */
  validateForm(
    annotation: TaxFormAnnotation, 
    formData: Record<string, any>
  ): FormValidationResult {
    const result: FormValidationResult = {
      formId: annotation.metadata.formId,
      isValid: true,
      fieldResults: [],
      globalErrors: [],
      summary: {
        totalFields: annotation.fields.length,
        validFields: 0,
        invalidFields: 0,
        warningFields: 0
      }
    };
    
    const context: ValidationContext = {
      formData,
      allFields: annotation.fields,
      taxYear: annotation.metadata.taxYear,
      currentField: annotation.fields[0] // Will be updated for each field
    };
    
    // Validate each field
    for (const field of annotation.fields) {
      context.currentField = field;
      
      // Get the field value from form data
      const value = this.extractFieldValue(field, formData);
      
      // Validate the field
      const fieldResult = this.validateField(field, value, context);
      result.fieldResults.push(fieldResult);
      
      // Update summary
      if (fieldResult.isValid) {
        result.summary.validFields++;
      } else {
        result.summary.invalidFields++;
        result.isValid = false;
      }
      
      if (fieldResult.warnings.length > 0) {
        result.summary.warningFields++;
      }
    }
    
    // Validate form-level rules
    this.validateFormRules(annotation, formData, result);
    
    return result;
  }
  
  /**
   * Validate a single field
   */
  validateField(
    field: FieldDefinition, 
    value: any, 
    context: ValidationContext
  ): FieldValidationResult {
    const result: FieldValidationResult = {
      fieldId: field.id,
      fieldName: field.name,
      isValid: true,
      errors: [],
      warnings: []
    };
    
    // Get the appropriate validator for the field type
    const validator = this.typeValidators.get(field.type);
    
    if (validator) {
      const typeResult = validator.validate(value, field, context);
      result.errors = typeResult.errors;
      result.warnings = typeResult.warnings;
      result.isValid = typeResult.isValid;
      result.formattedValue = typeResult.formattedValue;
    } else {
      // Default validation for unknown types
      if (field.required && (value === null || value === undefined || value === '')) {
        result.errors.push('This field is required');
        result.isValid = false;
      }
    }
    
    // Apply custom validation rules
    if (field.dataBinding.validation) {
      for (const rule of field.dataBinding.validation) {
        const ruleResult = this.applyValidationRule(rule, value, field, context);
        if (!ruleResult.isValid) {
          result.errors.push(ruleResult.message);
          result.isValid = false;
        }
      }
    }
    
    return result;
  }
  
  /**
   * Extract field value from form data using data binding
   */
  private extractFieldValue(field: FieldDefinition, formData: Record<string, any>): any {
    // This is a simplified extraction - in practice, you'd use the DataBindingEngine
    const path = field.dataBinding.path;
    const pathParts = path.split('.');
    let value = formData;
    
    for (const part of pathParts) {
      if (value === null || value === undefined) {
        return field.dataBinding.defaultValue;
      }
      value = value[part];
    }
    
    return value !== undefined ? value : field.dataBinding.defaultValue;
  }
  
  /**
   * Apply a single validation rule
   */
  private applyValidationRule(
    rule: ValidationRule, 
    value: any, 
    field: FieldDefinition,
    context: ValidationContext
  ): { isValid: boolean; message: string } {
    switch (rule.type) {
      case 'required':
        return {
          isValid: value !== null && value !== undefined && value !== '',
          message: rule.errorMessage || `${field.name} is required`
        };
      
      case 'pattern':
        const pattern = new RegExp(rule.params?.pattern || '.*');
        const stringValue = value?.toString() || '';
        return {
          isValid: pattern.test(stringValue),
          message: rule.errorMessage || `${field.name} format is invalid`
        };
      
      case 'range':
        const numValue = parseFloat(value);
        const min = rule.params?.min;
        const max = rule.params?.max;
        let isValid = !isNaN(numValue);
        
        if (isValid && min !== undefined && numValue < min) {
          isValid = false;
        }
        
        if (isValid && max !== undefined && numValue > max) {
          isValid = false;
        }
        
        return {
          isValid,
          message: rule.errorMessage || `${field.name} must be between ${min} and ${max}`
        };
      
      case 'custom':
        // Custom validation would be implemented based on the specific rule
        return { isValid: true, message: '' };
      
      default:
        return { isValid: true, message: '' };
    }
  }
  
  /**
   * Validate form-level business rules
   */
  private validateFormRules(
    annotation: TaxFormAnnotation,
    formData: Record<string, any>,
    result: FormValidationResult
  ): void {
    // Example form-level validations for tax forms
    
    // Check for required signatures
    if (annotation.metadata.formId === '1040') {
      const taxpayerSignature = this.extractValueByPath('signatures.taxpayer', formData);
      const signatureDate = this.extractValueByPath('signatures.date', formData);
      
      if (!taxpayerSignature) {
        result.globalErrors.push('Taxpayer signature is required');
        result.isValid = false;
      }
      
      if (!signatureDate) {
        result.globalErrors.push('Signature date is required');
        result.isValid = false;
      }
      
      // Check that income amounts are reasonable
      const wages = this.extractValueByPath('wages_line_1a', formData);
      if (wages && wages > 1000000) {
        result.globalErrors.push('Wage amount appears unusually high - please verify');
      }
    }
    
    // Check W-2 consistency
    if (annotation.metadata.formId === 'W-2') {
      const socialSecurityWages = this.extractValueByPath('wages.socialSecurityWages', formData);
      const socialSecurityTax = this.extractValueByPath('taxes.socialSecurityWithheld', formData);
      
      if (socialSecurityWages && socialSecurityTax) {
        const expectedTax = socialSecurityWages * 0.062; // 6.2% SS tax rate
        const tolerance = expectedTax * 0.1; // 10% tolerance
        
        if (Math.abs(socialSecurityTax - expectedTax) > tolerance) {
          result.globalErrors.push('Social Security tax withheld does not match expected amount based on wages');
        }
      }
    }
  }
  
  /**
   * Extract value by path from nested data
   */
  private extractValueByPath(path: string, data: Record<string, any>): any {
    const pathParts = path.split('.');
    let value = data;
    
    for (const part of pathParts) {
      if (value === null || value === undefined) {
        return undefined;
      }
      value = value[part];
    }
    
    return value;
  }
  
  /**
   * Register default field type validators
   */
  private registerDefaultValidators(): void {
    // Text validator
    this.registerValidator('text', new TextValidator());
    
    // Number validator
    this.registerValidator('number', new NumberValidator());
    
    // Currency validator
    this.registerValidator('currency', new CurrencyValidator());
    
    // SSN validator
    this.registerValidator('ssn', new SSNValidator());
    
    // EIN validator
    this.registerValidator('ein', new EINValidator());
    
    // Date validator
    this.registerValidator('date', new DateValidator());
    
    // Checkbox validator
    this.registerValidator('checkbox', new CheckboxValidator());
    
    // Percentage validator
    this.registerValidator('percentage', new PercentageValidator());
    
    // Signature validator
    this.registerValidator('signature', new SignatureValidator());
    
    // Calculated field validator
    this.registerValidator('calculated', new CalculatedValidator());
    
    // Read-only field validator
    this.registerValidator('readonly', new ReadOnlyValidator());
  }
}

/**
 * Text field validator
 */
class TextValidator implements FieldTypeValidator {
  validate(value: any, field: FieldDefinition, context: ValidationContext): FieldValidationResult {
    const result: FieldValidationResult = {
      fieldId: field.id,
      fieldName: field.name,
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (field.required && (!value || value.toString().trim() === '')) {
      result.errors.push('This field is required');
      result.isValid = false;
    }
    
    if (value && typeof value === 'string') {
      if (value.length > 255) {
        result.warnings.push('Text is very long and may be truncated');
      }
    }
    
    result.formattedValue = this.format(value, field);
    return result;
  }
  
  format(value: any, field: FieldDefinition): string {
    return value?.toString() || '';
  }
}

/**
 * Number field validator
 */
class NumberValidator implements FieldTypeValidator {
  validate(value: any, field: FieldDefinition, context: ValidationContext): FieldValidationResult {
    const result: FieldValidationResult = {
      fieldId: field.id,
      fieldName: field.name,
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (value !== null && value !== undefined && value !== '') {
      const numValue = parseFloat(value);
      if (isNaN(numValue)) {
        result.errors.push('Must be a valid number');
        result.isValid = false;
      }
    } else if (field.required) {
      result.errors.push('This field is required');
      result.isValid = false;
    }
    
    result.formattedValue = this.format(value, field);
    return result;
  }
  
  format(value: any, field: FieldDefinition): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }
    
    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
      return value.toString();
    }
    
    const config = field.typeConfig?.numberFormat;
    const decimalPlaces = config?.decimalPlaces ?? 0;
    
    return numValue.toLocaleString('en-US', {
      minimumFractionDigits: decimalPlaces,
      maximumFractionDigits: decimalPlaces
    });
  }
}

/**
 * Currency field validator
 */
class CurrencyValidator implements FieldTypeValidator {
  validate(value: any, field: FieldDefinition, context: ValidationContext): FieldValidationResult {
    const result: FieldValidationResult = {
      fieldId: field.id,
      fieldName: field.name,
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (value !== null && value !== undefined && value !== '') {
      const numValue = parseFloat(value);
      if (isNaN(numValue)) {
        result.errors.push('Must be a valid currency amount');
        result.isValid = false;
      } else if (numValue < 0) {
        result.warnings.push('Negative currency amounts should be verified');
      }
    } else if (field.required) {
      result.errors.push('This field is required');
      result.isValid = false;
    }
    
    result.formattedValue = this.format(value, field);
    return result;
  }
  
  format(value: any, field: FieldDefinition): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }
    
    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
      return value.toString();
    }
    
    const config = field.typeConfig?.currencyFormat;
    const currency = config?.currency || 'USD';
    
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(numValue);
  }
}

/**
 * SSN field validator
 */
class SSNValidator implements FieldTypeValidator {
  validate(value: any, field: FieldDefinition, context: ValidationContext): FieldValidationResult {
    const result: FieldValidationResult = {
      fieldId: field.id,
      fieldName: field.name,
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (value) {
      const ssnPattern = /^\d{3}-?\d{2}-?\d{4}$/;
      const stringValue = value.toString().replace(/\D/g, '');
      
      if (!ssnPattern.test(value.toString()) && stringValue.length !== 9) {
        result.errors.push('SSN must be in format XXX-XX-XXXX');
        result.isValid = false;
      }
      
      // Check for invalid SSNs
      const invalidSSNs = ['000000000', '123456789', '111111111'];
      if (invalidSSNs.includes(stringValue)) {
        result.errors.push('Invalid SSN number');
        result.isValid = false;
      }
    } else if (field.required) {
      result.errors.push('SSN is required');
      result.isValid = false;
    }
    
    result.formattedValue = this.format(value, field);
    return result;
  }
  
  format(value: any, field: FieldDefinition): string {
    if (!value) return '';
    
    const stringValue = value.toString().replace(/\D/g, '');
    if (stringValue.length === 9) {
      return `${stringValue.slice(0, 3)}-${stringValue.slice(3, 5)}-${stringValue.slice(5)}`;
    }
    
    return value.toString();
  }
}

/**
 * EIN field validator
 */
class EINValidator implements FieldTypeValidator {
  validate(value: any, field: FieldDefinition, context: ValidationContext): FieldValidationResult {
    const result: FieldValidationResult = {
      fieldId: field.id,
      fieldName: field.name,
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (value) {
      const einPattern = /^\d{2}-?\d{7}$/;
      if (!einPattern.test(value.toString())) {
        result.errors.push('EIN must be in format XX-XXXXXXX');
        result.isValid = false;
      }
    } else if (field.required) {
      result.errors.push('EIN is required');
      result.isValid = false;
    }
    
    result.formattedValue = this.format(value, field);
    return result;
  }
  
  format(value: any, field: FieldDefinition): string {
    if (!value) return '';
    
    const stringValue = value.toString().replace(/\D/g, '');
    if (stringValue.length === 9) {
      return `${stringValue.slice(0, 2)}-${stringValue.slice(2)}`;
    }
    
    return value.toString();
  }
}

/**
 * Date field validator
 */
class DateValidator implements FieldTypeValidator {
  validate(value: any, field: FieldDefinition, context: ValidationContext): FieldValidationResult {
    const result: FieldValidationResult = {
      fieldId: field.id,
      fieldName: field.name,
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (value) {
      try {
        const date = new Date(value);
        if (isNaN(date.getTime())) {
          result.errors.push('Invalid date format');
          result.isValid = false;
        } else {
          // Check if date is reasonable for tax forms
          const currentYear = new Date().getFullYear();
          const dateYear = date.getFullYear();
          
          if (dateYear < 1900 || dateYear > currentYear + 1) {
            result.warnings.push('Date appears to be outside normal range');
          }
        }
      } catch {
        result.errors.push('Invalid date');
        result.isValid = false;
      }
    } else if (field.required) {
      result.errors.push('Date is required');
      result.isValid = false;
    }
    
    result.formattedValue = this.format(value, field);
    return result;
  }
  
  format(value: any, field: FieldDefinition): string {
    if (!value) return '';
    
    try {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        return value.toString();
      }
      
      const config = field.typeConfig?.dateFormat;
      const format = config?.format || 'MM/DD/YYYY';
      
      // Simple formatting - in practice, you'd use a date formatting library
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      const year = date.getFullYear();
      
      return format
        .replace('MM', month)
        .replace('DD', day)
        .replace('YYYY', year.toString());
    } catch {
      return value.toString();
    }
  }
}

/**
 * Checkbox field validator
 */
class CheckboxValidator implements FieldTypeValidator {
  validate(value: any, field: FieldDefinition, context: ValidationContext): FieldValidationResult {
    const result: FieldValidationResult = {
      fieldId: field.id,
      fieldName: field.name,
      isValid: true,
      errors: [],
      warnings: []
    };
    
    // Checkboxes are generally always valid unless required to be checked
    if (field.required && !value) {
      result.errors.push('This checkbox must be checked');
      result.isValid = false;
    }
    
    result.formattedValue = this.format(value, field);
    return result;
  }
  
  format(value: any, field: FieldDefinition): string {
    const config = field.typeConfig?.checkboxConfig;
    const checkedValue = config?.checkedValue ?? true;
    
    return value === checkedValue ? '☑' : '☐';
  }
}

/**
 * Percentage field validator
 */
class PercentageValidator implements FieldTypeValidator {
  validate(value: any, field: FieldDefinition, context: ValidationContext): FieldValidationResult {
    const result: FieldValidationResult = {
      fieldId: field.id,
      fieldName: field.name,
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (value !== null && value !== undefined && value !== '') {
      const numValue = parseFloat(value);
      if (isNaN(numValue)) {
        result.errors.push('Must be a valid percentage');
        result.isValid = false;
      } else if (numValue < 0 || numValue > 100) {
        result.warnings.push('Percentage outside normal range (0-100%)');
      }
    } else if (field.required) {
      result.errors.push('This field is required');
      result.isValid = false;
    }
    
    result.formattedValue = this.format(value, field);
    return result;
  }
  
  format(value: any, field: FieldDefinition): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }
    
    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
      return value.toString();
    }
    
    return `${numValue.toFixed(1)}%`;
  }
}

/**
 * Signature field validator
 */
class SignatureValidator implements FieldTypeValidator {
  validate(value: any, field: FieldDefinition, context: ValidationContext): FieldValidationResult {
    const result: FieldValidationResult = {
      fieldId: field.id,
      fieldName: field.name,
      isValid: true,
      errors: [],
      warnings: []
    };
    
    if (field.required && (!value || value.toString().trim() === '')) {
      result.errors.push('Signature is required');
      result.isValid = false;
    }
    
    result.formattedValue = this.format(value, field);
    return result;
  }
  
  format(value: any, field: FieldDefinition): string {
    return value?.toString() || '';
  }
}

/**
 * Calculated field validator
 */
class CalculatedValidator implements FieldTypeValidator {
  validate(value: any, field: FieldDefinition, context: ValidationContext): FieldValidationResult {
    const result: FieldValidationResult = {
      fieldId: field.id,
      fieldName: field.name,
      isValid: true,
      errors: [],
      warnings: []
    };
    
    // Calculated fields are validated based on their dependencies
    const config = field.typeConfig?.calculation;
    if (config && config.dependencies) {
      for (const depId of config.dependencies) {
        const depField = context.allFields.find(f => f.id === depId);
        if (!depField) {
          result.warnings.push(`Dependency field ${depId} not found`);
        }
      }
    }
    
    result.formattedValue = this.format(value, field);
    return result;
  }
  
  format(value: any, field: FieldDefinition): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }
    
    // Format based on the calculation result type
    if (typeof value === 'number') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(value);
    }
    
    return value.toString();
  }
}

/**
 * Read-only field validator
 */
class ReadOnlyValidator implements FieldTypeValidator {
  validate(value: any, field: FieldDefinition, context: ValidationContext): FieldValidationResult {
    const result: FieldValidationResult = {
      fieldId: field.id,
      fieldName: field.name,
      isValid: true,
      errors: [],
      warnings: []
    };
    
    // Read-only fields are always valid
    result.formattedValue = this.format(value, field);
    return result;
  }
  
  format(value: any, field: FieldDefinition): string {
    return value?.toString() || '';
  }
}

export { TaxFormValidator, type FieldValidationResult, type FormValidationResult };
