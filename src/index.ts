/**
 * Tax Form Annotation System
 * 
 * A comprehensive TypeScript-based system for annotating and rendering U.S. tax forms.
 * This system provides precise positioning, flexible data binding, comprehensive formatting,
 * and validation for tax form fields.
 * 
 * @author Instead Tax Platform
 * @version 1.0.0
 */

// =============================================================================
// CORE TYPES AND INTERFACES
// =============================================================================

export type {
  // Positioning system
  CoordinateUnit,
  Coordinate,
  Position,
  BoundingBox,
  
  // Data binding system
  DataBindingStrategy,
  DataBinding,
  ValidationRule,
  
  // Formatting system
  TextAlignment,
  VerticalAlignment,
  FontWeight,
  FontStyle,
  Color,
  FontConfig,
  BorderConfig,
  SpacingConfig,
  FieldFormatting,
  
  // Field definitions
  FieldType,
  FieldTypeConfig,
  FieldDefinition,
  ConditionalRule,
  
  // Form definitions
  TaxFormMetadata,
  TaxFormAnnotation,
  
  // Rendering system
  RenderingContext,
  RenderingOptions,
  RenderingHooks
} from './types/annotation.js';

// =============================================================================
// CORE FUNCTIONALITY
// =============================================================================

// Data binding engine
export { 
  DataBindingEngine,
  createDataBinding,
  createValidationRule,
  batchResolve,
  type DataBindingResult,
  type ValidationResult
} from './core/data-binding.js';

// Positioning and coordinate utilities
export {
  CoordinateUtils,
  PositionUtils,
  BoundingBoxUtils,
  SpacingUtils,
  LayoutUtils,
  coord,
  DPI_CONSTANTS,
  type NormalizedCoordinate,
  type NormalizedPosition,
  type CoordinateContext
} from './core/positioning.js';

// Validation system
export {
  TaxFormValidator,
  type FieldValidationResult,
  type FormValidationResult,
  type ValidationContext,
  type FieldTypeValidator
} from './core/validation.js';

// =============================================================================
// EXAMPLE FORMS
// =============================================================================

export { default as form1040Annotation } from './examples/form-1040.js';
export { default as formW2Annotation } from './examples/form-w2.js';

// =============================================================================
// DEMO APPLICATION
// =============================================================================

export { 
  TaxFormRenderer,
  sampleTaxpayerData
} from './demo.js';

// =============================================================================
// VERSION AND METADATA
// =============================================================================

export const VERSION = '1.0.0';
export const SCHEMA_VERSION = '1.0.0';

/**
 * System capabilities and features
 */
export const CAPABILITIES = {
  positioning: {
    units: ['px', 'mm', 'in', 'pt', '%'] as const,
    features: ['rotation', 'zIndex', 'constraints']
  },
  
  dataBinding: {
    strategies: ['jsonPath', 'objectPath', 'xpath', 'custom'] as const,
    features: ['transformers', 'validation', 'defaultValues']
  },
  
  fieldTypes: [
    'text', 'number', 'currency', 'percentage', 'date', 'ssn', 'ein',
    'checkbox', 'signature', 'calculated', 'readonly'
  ] as const,
  
  formatting: {
    features: ['fonts', 'colors', 'borders', 'spacing', 'alignment']
  },
  
  validation: {
    types: ['required', 'pattern', 'range', 'custom'] as const,
    features: ['fieldLevel', 'formLevel', 'typeSpecific']
  }
} as const;

/**
 * Create a new tax form annotation with default settings
 */
export function createTaxFormAnnotation(
  formId: string,
  formName: string,
  taxYear: number
): TaxFormAnnotation {
  return {
    metadata: {
      formId,
      formName,
      taxYear,
      version: '1.0.0',
      description: '',
      dimensions: {
        width: { value: 8.5, unit: 'in' },
        height: { value: 11, unit: 'in' }
      },
      pages: 1
    },
    fields: [],
    globalStyles: {
      font: {
        family: 'Arial',
        size: { value: 10, unit: 'pt' },
        weight: 'normal',
        style: 'normal',
        color: '#000000'
      },
      textAlign: 'left',
      verticalAlign: 'middle',
      padding: {
        top: { value: 2, unit: 'px' },
        right: { value: 2, unit: 'px' },
        bottom: { value: 2, unit: 'px' },
        left: { value: 2, unit: 'px' }
      }
    },
    validationRules: [],
    transformers: {},
    schemaVersion: SCHEMA_VERSION,
    createdAt: new Date().toISOString(),
    lastModified: new Date().toISOString()
  };
}

/**
 * Utility function to create a basic field definition
 */
export function createFieldDefinition(
  id: string,
  name: string,
  type: FieldType,
  position: Position,
  dataPath: string
): FieldDefinition {
  return {
    id,
    name,
    type,
    position,
    dataBinding: createDataBinding('objectPath', dataPath),
    formatting: {
      font: {
        family: 'Arial',
        size: { value: 10, unit: 'pt' },
        weight: 'normal',
        style: 'normal',
        color: '#000000'
      },
      textAlign: 'left',
      verticalAlign: 'middle'
    },
    required: false,
    tabIndex: 0
  };
}

/**
 * System information
 */
export const SYSTEM_INFO = {
  name: 'Tax Form Annotation System',
  version: VERSION,
  description: 'A comprehensive system for annotating and rendering U.S. tax forms',
  author: 'Instead Tax Platform',
  license: 'MIT',
  repository: 'https://github.com/instead/tax-form-annotation-system',
  
  features: [
    'Precise positioning with multiple coordinate systems',
    'Flexible data binding with deep nested data support',
    'Comprehensive field type validation',
    'Rich formatting and styling options',
    'Multi-form support (1040, W-2, 1099, etc.)',
    'Calculated fields with dependencies',
    'Form-level business rule validation',
    'HTML and PDF rendering capabilities',
    'TypeScript-first design with full type safety'
  ],
  
  supportedForms: [
    'Form 1040 - U.S. Individual Income Tax Return',
    'Form W-2 - Wage and Tax Statement',
    'Form 1099-NEC - Nonemployee Compensation',
    'Form 1099-INT - Interest Income',
    'Form 1099-DIV - Dividends and Distributions',
    'Schedule A - Itemized Deductions',
    'Schedule B - Interest and Ordinary Dividends',
    'Schedule C - Profit or Loss From Business'
  ]
} as const;

// =============================================================================
// MAIN EXPORT
// =============================================================================

/**
 * Main entry point for the Tax Form Annotation System
 */
export default {
  // Core functionality
  DataBindingEngine,
  CoordinateUtils,
  TaxFormValidator,
  TaxFormRenderer,
  
  // Utility functions
  createTaxFormAnnotation,
  createFieldDefinition,
  createDataBinding,
  createValidationRule,
  
  // Example forms
  examples: {
    form1040: form1040Annotation,
    formW2: formW2Annotation
  },
  
  // System metadata
  version: VERSION,
  capabilities: CAPABILITIES,
  systemInfo: SYSTEM_INFO
};
