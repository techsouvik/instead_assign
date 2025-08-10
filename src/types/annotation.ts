/**
 * Tax Form Annotation System - Core Types
 * 
 * This module defines the core data structures for annotating U.S. tax forms.
 * The system supports precise positioning, flexible data binding, comprehensive
 * formatting options, and validation rules.
 */

// =============================================================================
// POSITIONING SYSTEM
// =============================================================================

/**
 * Supported coordinate units for positioning fields on tax forms
 */
export type CoordinateUnit = 'px' | 'mm' | 'in' | 'pt' | '%';

/**
 * A coordinate value with its unit
 */
export interface Coordinate {
  value: number;
  unit: CoordinateUnit;
}

/**
 * Position definition for a field on the tax form
 */
export interface Position {
  /** X coordinate from the left edge of the form */
  x: Coordinate;
  /** Y coordinate from the top edge of the form */
  y: Coordinate;
  /** Width of the field */
  width: Coordinate;
  /** Height of the field */
  height: Coordinate;
  /** Optional rotation angle in degrees */
  rotation?: number;
  /** Z-index for layering (higher values appear on top) */
  zIndex?: number;
}

/**
 * Bounding box for field positioning with optional constraints
 */
export interface BoundingBox extends Position {
  /** Minimum width constraint */
  minWidth?: Coordinate;
  /** Maximum width constraint */
  maxWidth?: Coordinate;
  /** Minimum height constraint */
  minHeight?: Coordinate;
  /** Maximum height constraint */
  maxHeight?: Coordinate;
}

// =============================================================================
// DATA BINDING SYSTEM
// =============================================================================

/**
 * Different strategies for referencing data in nested datasets
 */
export type DataBindingStrategy = 'jsonPath' | 'objectPath' | 'xpath' | 'custom';

/**
 * Data binding configuration for connecting form fields to data sources
 */
export interface DataBinding {
  /** The strategy used to reference the data */
  strategy: DataBindingStrategy;
  /** The path to the data using the specified strategy */
  path: string;
  /** Optional default value if data is not found */
  defaultValue?: any;
  /** Optional transformation function name */
  transformer?: string;
  /** Optional validation rules */
  validation?: ValidationRule[];
}

/**
 * Validation rule for data binding
 */
export interface ValidationRule {
  /** Type of validation */
  type: 'required' | 'pattern' | 'range' | 'custom';
  /** Validation parameters */
  params?: Record<string, any>;
  /** Error message if validation fails */
  errorMessage?: string;
}

// =============================================================================
// FORMATTING SYSTEM
// =============================================================================

/**
 * Text alignment options
 */
export type TextAlignment = 'left' | 'center' | 'right' | 'justify';

/**
 * Vertical alignment options
 */
export type VerticalAlignment = 'top' | 'middle' | 'bottom';

/**
 * Font weight options
 */
export type FontWeight = 'normal' | 'bold' | 'light' | 'medium' | 'semibold' | number;

/**
 * Font style options
 */
export type FontStyle = 'normal' | 'italic' | 'oblique';

/**
 * Color representation (hex, rgb, rgba, named colors)
 */
export type Color = string;

/**
 * Font configuration
 */
export interface FontConfig {
  /** Font family (e.g., 'Arial', 'Times New Roman') */
  family: string;
  /** Font size */
  size: Coordinate;
  /** Font weight */
  weight: FontWeight;
  /** Font style */
  style: FontStyle;
  /** Text color */
  color: Color;
  /** Letter spacing */
  letterSpacing?: Coordinate;
  /** Line height multiplier */
  lineHeight?: number;
}

/**
 * Border configuration
 */
export interface BorderConfig {
  /** Border width */
  width: Coordinate;
  /** Border style */
  style: 'solid' | 'dashed' | 'dotted' | 'double' | 'none';
  /** Border color */
  color: Color;
  /** Border radius for rounded corners */
  radius?: Coordinate;
}

/**
 * Padding/margin configuration
 */
export interface SpacingConfig {
  /** Top spacing */
  top: Coordinate;
  /** Right spacing */
  right: Coordinate;
  /** Bottom spacing */
  bottom: Coordinate;
  /** Left spacing */
  left: Coordinate;
}

/**
 * Complete formatting configuration for a field
 */
export interface FieldFormatting {
  /** Font configuration */
  font: FontConfig;
  /** Text alignment */
  textAlign: TextAlignment;
  /** Vertical alignment */
  verticalAlign: VerticalAlignment;
  /** Background color */
  backgroundColor?: Color;
  /** Border configuration */
  border?: BorderConfig;
  /** Padding inside the field */
  padding?: SpacingConfig;
  /** Margin outside the field */
  margin?: SpacingConfig;
  /** Whether text should wrap */
  wordWrap?: boolean;
  /** Text overflow behavior */
  overflow?: 'visible' | 'hidden' | 'ellipsis';
  /** Custom CSS properties */
  customStyles?: Record<string, string>;
}

// =============================================================================
// FIELD TYPES AND DEFINITIONS
// =============================================================================

/**
 * Supported field types for tax forms
 */
export type FieldType = 
  | 'text'           // General text input
  | 'number'         // Numeric values
  | 'currency'       // Monetary amounts
  | 'percentage'     // Percentage values
  | 'date'           // Date values
  | 'ssn'            // Social Security Numbers
  | 'ein'            // Employer Identification Numbers
  | 'checkbox'       // Boolean checkboxes
  | 'signature'      // Signature fields
  | 'calculated'     // Calculated fields based on other fields
  | 'readonly';      // Display-only fields

/**
 * Type-specific configuration for different field types
 */
export interface FieldTypeConfig {
  /** Number formatting for numeric fields */
  numberFormat?: {
    decimalPlaces?: number;
    thousandsSeparator?: string;
    decimalSeparator?: string;
    prefix?: string;
    suffix?: string;
  };
  
  /** Date formatting for date fields */
  dateFormat?: {
    format: string; // e.g., 'MM/DD/YYYY', 'YYYY-MM-DD'
    locale?: string;
  };
  
  /** Currency formatting for monetary fields */
  currencyFormat?: {
    currency: string; // e.g., 'USD'
    symbol?: string;  // e.g., '$'
    position: 'before' | 'after';
  };
  
  /** Checkbox configuration */
  checkboxConfig?: {
    checkedValue: any;
    uncheckedValue: any;
    style: 'square' | 'circle' | 'custom';
  };
  
  /** Calculation formula for calculated fields */
  calculation?: {
    formula: string;
    dependencies: string[]; // Field IDs this calculation depends on
  };
}

/**
 * Complete field definition
 */
export interface FieldDefinition {
  /** Unique identifier for this field */
  id: string;
  /** Human-readable name for the field */
  name: string;
  /** Field type */
  type: FieldType;
  /** Position on the form */
  position: BoundingBox;
  /** Data binding configuration */
  dataBinding: DataBinding;
  /** Formatting configuration */
  formatting: FieldFormatting;
  /** Type-specific configuration */
  typeConfig?: FieldTypeConfig;
  /** Whether this field is required */
  required?: boolean;
  /** Help text or description */
  description?: string;
  /** Tab order for keyboard navigation */
  tabIndex?: number;
  /** Conditional visibility rules */
  visibilityRules?: ConditionalRule[];
  /** Field metadata */
  metadata?: Record<string, any>;
}

/**
 * Conditional rule for field visibility or behavior
 */
export interface ConditionalRule {
  /** Condition to evaluate */
  condition: string;
  /** Action to take if condition is true */
  action: 'show' | 'hide' | 'enable' | 'disable' | 'require';
  /** Fields this rule depends on */
  dependencies: string[];
}

// =============================================================================
// FORM DEFINITION
// =============================================================================

/**
 * Tax form metadata
 */
export interface TaxFormMetadata {
  /** Form identifier (e.g., '1040', 'W-2', '1099-NEC') */
  formId: string;
  /** Form name */
  formName: string;
  /** Tax year this form applies to */
  taxYear: number;
  /** Form version or revision */
  version: string;
  /** IRS form URL or reference */
  irsReference?: string;
  /** Form description */
  description?: string;
  /** Form dimensions */
  dimensions: {
    width: Coordinate;
    height: Coordinate;
  };
  /** Form pages (for multi-page forms) */
  pages?: number;
}

/**
 * Complete tax form annotation
 */
export interface TaxFormAnnotation {
  /** Form metadata */
  metadata: TaxFormMetadata;
  /** All field definitions for this form */
  fields: FieldDefinition[];
  /** Global styling that applies to all fields */
  globalStyles?: Partial<FieldFormatting>;
  /** Form-level validation rules */
  validationRules?: ValidationRule[];
  /** Custom transformers used by data bindings */
  transformers?: Record<string, string>;
  /** Form schema version for future compatibility */
  schemaVersion: string;
  /** Creation timestamp */
  createdAt: string;
  /** Last modified timestamp */
  lastModified: string;
  /** Author information */
  author?: string;
}

// =============================================================================
// RENDERING CONTEXT
// =============================================================================

/**
 * Context for rendering a tax form with data
 */
export interface RenderingContext {
  /** The form annotation to render */
  formAnnotation: TaxFormAnnotation;
  /** The data to populate the form with */
  data: Record<string, any>;
  /** Rendering options */
  options?: RenderingOptions;
}

/**
 * Options that control how the form is rendered
 */
export interface RenderingOptions {
  /** Whether to show field borders for debugging */
  showDebugBorders?: boolean;
  /** Whether to validate data before rendering */
  validateData?: boolean;
  /** DPI for high-resolution rendering */
  dpi?: number;
  /** Output format */
  outputFormat?: 'html' | 'pdf' | 'svg' | 'canvas';
  /** Custom rendering hooks */
  hooks?: RenderingHooks;
}

/**
 * Custom hooks for extending rendering behavior
 */
export interface RenderingHooks {
  /** Called before rendering each field */
  beforeFieldRender?: (field: FieldDefinition, value: any) => void;
  /** Called after rendering each field */
  afterFieldRender?: (field: FieldDefinition, value: any, element: any) => void;
  /** Called for custom field types */
  customFieldRenderer?: (field: FieldDefinition, value: any) => any;
}

// =============================================================================
// EXPORT ALL TYPES
// =============================================================================

export type {
  // Positioning
  CoordinateUnit,
  Coordinate,
  Position,
  BoundingBox,
  
  // Data Binding
  DataBindingStrategy,
  DataBinding,
  ValidationRule,
  
  // Formatting
  TextAlignment,
  VerticalAlignment,
  FontWeight,
  FontStyle,
  Color,
  FontConfig,
  BorderConfig,
  SpacingConfig,
  FieldFormatting,
  
  // Fields
  FieldType,
  FieldTypeConfig,
  FieldDefinition,
  ConditionalRule,
  
  // Forms
  TaxFormMetadata,
  TaxFormAnnotation,
  
  // Rendering
  RenderingContext,
  RenderingOptions,
  RenderingHooks,
};
