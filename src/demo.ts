/**
 * Tax Form Annotation System - Demo Application
 * 
 * This demonstration shows how to use the tax form annotation system
 * to populate and render tax forms with actual taxpayer data.
 */

import { DataBindingEngine, batchResolve } from './core/data-binding.js';
import { CoordinateUtils, type CoordinateContext } from './core/positioning.js';
import form1040Annotation from './examples/form-1040.js';
import formW2Annotation from './examples/form-w2.js';
import type { 
  TaxFormAnnotation, 
  RenderingContext,
  RenderingOptions,
  FieldDefinition 
} from './types/annotation.js';

/**
 * Sample taxpayer data structure
 */
const sampleTaxpayerData = {
  taxpayer: {
    personalInfo: {
      firstName: 'John',
      lastName: 'Smith',
      ssn: '123-45-6789'
    },
    filingStatus: 'marriedJointly',
    address: {
      street1: '123 Main Street',
      street2: 'Apt 4B',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94105'
    }
  },
  
  spouse: {
    personalInfo: {
      firstName: 'Jane',
      lastName: 'Smith',
      ssn: '987-65-4321'
    }
  },
  
  w2Forms: [
    {
      employer: {
        name: 'ACME CORPORATION',
        ein: '12-3456789',
        address: {
          street1: '456 Business Blvd',
          city: 'San Francisco',
          state: 'CA',
          zipCode: '94107'
        }
      },
      employee: {
        firstName: 'John',
        lastName: 'Smith',
        ssn: '123-45-6789',
        address: {
          street1: '123 Main Street',
          street2: 'Apt 4B',
          city: 'San Francisco',
          state: 'CA',
          zipCode: '94105'
        }
      },
      controlNumber: 'W2-2023-001',
      wages: {
        total: 75000.00,
        socialSecurityWages: 75000.00,
        medicareWages: 75000.00
      },
      taxes: {
        federalWithheld: 12500.00,
        socialSecurityWithheld: 4650.00,
        medicareWithheld: 1087.50
      },
      state: {
        code: 'CA',
        wages: 75000.00,
        taxWithheld: 3750.00
      }
    },
    {
      employer: {
        name: 'TECH SOLUTIONS INC',
        ein: '98-7654321',
        address: {
          street1: '789 Innovation Drive',
          city: 'San Francisco',
          state: 'CA',
          zipCode: '94110'
        }
      },
      employee: {
        firstName: 'Jane',
        lastName: 'Smith',
        ssn: '987-65-4321',
        address: {
          street1: '123 Main Street',
          street2: 'Apt 4B',
          city: 'San Francisco',
          state: 'CA',
          zipCode: '94105'
        }
      },
      controlNumber: 'W2-2023-002',
      wages: {
        total: 85000.00,
        socialSecurityWages: 85000.00,
        medicareWages: 85000.00
      },
      taxes: {
        federalWithheld: 15300.00,
        socialSecurityWithheld: 5270.00,
        medicareWithheld: 1232.50
      },
      state: {
        code: 'CA',
        wages: 85000.00,
        taxWithheld: 4250.00
      }
    }
  ],
  
  income: {
    interest: {
      taxable: 1250.00
    },
    dividends: {
      total: 750.00,
      qualified: 500.00
    }
  },
  
  signatures: {
    taxpayer: 'John Smith',
    spouse: 'Jane Smith',
    date: '2024-04-15'
  }
};

/**
 * Tax Form Renderer
 * 
 * This class demonstrates how to render tax forms using the annotation system
 */
class TaxFormRenderer {
  private dataBindingEngine: DataBindingEngine;
  private context: CoordinateContext;
  
  constructor() {
    this.dataBindingEngine = new DataBindingEngine();
    this.context = {
      dpi: 96,
      containerWidth: 612, // 8.5 inches at 72 DPI
      containerHeight: 792  // 11 inches at 72 DPI
    };
    
    this.setupCustomTransformers();
  }
  
  /**
   * Setup custom transformers for the data binding engine
   */
  private setupCustomTransformers(): void {
    // Custom transformer for checking filing status
    this.dataBindingEngine.registerTransformer('checkFilingStatus', (value: any) => {
      return (status: string) => {
        return sampleTaxpayerData.taxpayer.filingStatus === status;
      };
    });
    
    // Custom transformer for summing W-2 wages
    this.dataBindingEngine.registerTransformer('sumW2Wages', (value: any) => {
      return sampleTaxpayerData.w2Forms.reduce((sum, w2) => sum + w2.wages.total, 0);
    });
    
    // Custom transformer for summing W-2 federal tax withheld
    this.dataBindingEngine.registerTransformer('sumW2FederalTax', (value: any) => {
      return sampleTaxpayerData.w2Forms.reduce((sum, w2) => sum + w2.taxes.federalWithheld, 0);
    });
    
    // Address formatting transformer
    this.dataBindingEngine.registerTransformer('formatAddress', (value: any) => {
      if (!value) return '';
      const parts = [
        value.street1,
        value.street2,
        [value.city, value.state, value.zipCode].filter(Boolean).join(', ')
      ].filter(Boolean);
      return parts.join('\n');
    });
  }
  
  /**
   * Render a tax form with the provided data
   */
  async renderForm(
    annotation: TaxFormAnnotation, 
    data: Record<string, any>,
    options: RenderingOptions = {}
  ): Promise<RenderResult> {
    console.log(`\n🏛️  Rendering ${annotation.metadata.formName} (${annotation.metadata.formId})`);
    console.log(`📅 Tax Year: ${annotation.metadata.taxYear}`);
    console.log(`📄 Version: ${annotation.metadata.version}`);
    console.log(`📊 Total Fields: ${annotation.fields.length}`);
    
    const renderResult: RenderResult = {
      formId: annotation.metadata.formId,
      formName: annotation.metadata.formName,
      renderedFields: [],
      validationErrors: [],
      renderTime: Date.now()
    };
    
    // Prepare data bindings for batch resolution
    const bindings = annotation.fields.map(field => ({
      fieldId: field.id,
      binding: field.dataBinding
    }));
    
    // Resolve all data bindings
    console.log('\n🔗 Resolving data bindings...');
    const bindingResults = batchResolve(bindings, data, this.dataBindingEngine);
    
    // Process each field
    for (const field of annotation.fields) {
      const bindingResult = bindingResults[field.id];
      
      if (!bindingResult.success) {
        renderResult.validationErrors.push({
          fieldId: field.id,
          fieldName: field.name,
          error: bindingResult.error || 'Unknown binding error',
          validationResults: bindingResult.validationResults || []
        });
      }
      
      // Normalize positioning
      const normalizedPosition = CoordinateUtils.normalizePosition(field.position, this.context);
      
      // Create rendered field
      const renderedField: RenderedField = {
        fieldId: field.id,
        fieldName: field.name,
        fieldType: field.type,
        value: bindingResult.value,
        formattedValue: this.formatFieldValue(field, bindingResult.value),
        position: normalizedPosition,
        styling: this.generateCSS(field),
        validationStatus: bindingResult.success ? 'valid' : 'invalid'
      };
      
      renderResult.renderedFields.push(renderedField);
      
      // Log field rendering
      console.log(`  ✅ ${field.name}: "${renderedField.formattedValue}" at (${normalizedPosition.x}, ${normalizedPosition.y})`);
    }
    
    renderResult.renderTime = Date.now() - renderResult.renderTime;
    
    console.log(`\n✨ Rendering completed in ${renderResult.renderTime}ms`);
    console.log(`📋 Fields rendered: ${renderResult.renderedFields.length}`);
    console.log(`⚠️  Validation errors: ${renderResult.validationErrors.length}`);
    
    return renderResult;
  }
  
  /**
   * Format a field value according to its type and configuration
   */
  private formatFieldValue(field: FieldDefinition, value: any): string {
    if (value === null || value === undefined) {
      return '';
    }
    
    switch (field.type) {
      case 'currency':
        if (typeof value === 'number') {
          return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
          }).format(value);
        }
        return value.toString();
      
      case 'ssn':
        const ssnValue = value.toString().replace(/\D/g, '');
        if (ssnValue.length === 9) {
          return `${ssnValue.slice(0, 3)}-${ssnValue.slice(3, 5)}-${ssnValue.slice(5)}`;
        }
        return value.toString();
      
      case 'date':
        if (field.typeConfig?.dateFormat?.format) {
          try {
            const date = new Date(value);
            return date.toLocaleDateString('en-US');
          } catch {
            return value.toString();
          }
        }
        return value.toString();
      
      case 'checkbox':
        return value ? '☑' : '☐';
      
      case 'percentage':
        if (typeof value === 'number') {
          return `${(value * 100).toFixed(1)}%`;
        }
        return value.toString();
      
      default:
        return value.toString();
    }
  }
  
  /**
   * Generate CSS styling for a field
   */
  private generateCSS(field: FieldDefinition): string {
    const { formatting } = field;
    const styles: string[] = [];
    
    // Font properties
    if (formatting.font) {
      styles.push(`font-family: ${formatting.font.family}`);
      styles.push(`font-size: ${formatting.font.size.value}${formatting.font.size.unit}`);
      styles.push(`font-weight: ${formatting.font.weight}`);
      styles.push(`font-style: ${formatting.font.style}`);
      styles.push(`color: ${formatting.font.color}`);
    }
    
    // Text alignment
    styles.push(`text-align: ${formatting.textAlign}`);
    styles.push(`vertical-align: ${formatting.verticalAlign}`);
    
    // Background and borders
    if (formatting.backgroundColor) {
      styles.push(`background-color: ${formatting.backgroundColor}`);
    }
    
    if (formatting.border) {
      styles.push(`border: ${formatting.border.width.value}${formatting.border.width.unit} ${formatting.border.style} ${formatting.border.color}`);
    }
    
    // Padding
    if (formatting.padding) {
      styles.push(`padding: ${formatting.padding.top.value}${formatting.padding.top.unit} ${formatting.padding.right.value}${formatting.padding.right.unit} ${formatting.padding.bottom.value}${formatting.padding.bottom.unit} ${formatting.padding.left.value}${formatting.padding.left.unit}`);
    }
    
    return styles.join('; ');
  }
  
  /**
   * Generate HTML output for a rendered form
   */
  generateHTML(renderResult: RenderResult): string {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${renderResult.formName}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .form-container { position: relative; width: 8.5in; height: 11in; border: 1px solid #ccc; margin: 20px auto; }
        .field { position: absolute; overflow: hidden; }
        .validation-errors { background-color: #ffe6e6; border: 1px solid #ff9999; padding: 10px; margin: 10px 0; }
        .form-info { background-color: #e6f3ff; border: 1px solid #99ccff; padding: 10px; margin: 10px 0; }
    </style>
</head>
<body>
    <div class="form-info">
        <h2>${renderResult.formName}</h2>
        <p>Form ID: ${renderResult.formId}</p>
        <p>Rendered in: ${renderResult.renderTime}ms</p>
        <p>Fields: ${renderResult.renderedFields.length}</p>
    </div>
    
    ${renderResult.validationErrors.length > 0 ? `
    <div class="validation-errors">
        <h3>Validation Errors:</h3>
        <ul>
            ${renderResult.validationErrors.map(error => 
              `<li><strong>${error.fieldName}</strong>: ${error.error}</li>`
            ).join('')}
        </ul>
    </div>
    ` : ''}
    
    <div class="form-container">
        ${renderResult.renderedFields.map(field => `
        <div class="field" style="
            left: ${field.position.x}px;
            top: ${field.position.y}px;
            width: ${field.position.width}px;
            height: ${field.position.height}px;
            ${field.styling}
        ">
            ${field.formattedValue}
        </div>
        `).join('')}
    </div>
</body>
</html>`;
    
    return html;
  }
}

/**
 * Result types for the demo
 */
interface RenderResult {
  formId: string;
  formName: string;
  renderedFields: RenderedField[];
  validationErrors: ValidationError[];
  renderTime: number;
}

interface RenderedField {
  fieldId: string;
  fieldName: string;
  fieldType: string;
  value: any;
  formattedValue: string;
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  styling: string;
  validationStatus: 'valid' | 'invalid';
}

interface ValidationError {
  fieldId: string;
  fieldName: string;
  error: string;
  validationResults: any[];
}

/**
 * Main demo function
 */
async function runDemo(): Promise<void> {
  console.log('🚀 Tax Form Annotation System - Demo Application');
  console.log('='.repeat(60));
  
  const renderer = new TaxFormRenderer();
  
  try {
    // Render Form 1040
    console.log('\n📄 DEMO 1: Rendering Form 1040');
    console.log('-'.repeat(40));
    const form1040Result = await renderer.renderForm(form1040Annotation, sampleTaxpayerData);
    
    // Render W-2 (using the first W-2 from sample data)
    console.log('\n📄 DEMO 2: Rendering Form W-2');
    console.log('-'.repeat(40));
    const formW2Result = await renderer.renderForm(formW2Annotation, sampleTaxpayerData.w2Forms[0]);
    
    // Generate HTML outputs
    console.log('\n🌐 Generating HTML outputs...');
    const form1040HTML = renderer.generateHTML(form1040Result);
    const formW2HTML = renderer.generateHTML(formW2Result);
    
    console.log('\n📊 DEMO SUMMARY');
    console.log('='.repeat(60));
    console.log(`Forms rendered: 2`);
    console.log(`Total fields processed: ${form1040Result.renderedFields.length + formW2Result.renderedFields.length}`);
    console.log(`Total validation errors: ${form1040Result.validationErrors.length + formW2Result.validationErrors.length}`);
    console.log(`Total render time: ${form1040Result.renderTime + formW2Result.renderTime}ms`);
    
    // Data binding examples
    console.log('\n🔗 DATA BINDING EXAMPLES');
    console.log('-'.repeat(40));
    console.log('Object Path Examples:');
    console.log('  taxpayer.personalInfo.firstName → "John"');
    console.log('  w2Forms[0].wages.total → $75,000.00');
    console.log('  spouse.personalInfo.lastName → "Smith"');
    
    console.log('\nCustom Function Examples:');
    console.log('  sum(w2Forms[].wages) → $160,000.00');
    console.log('  formatAddress(taxpayer.address) → "123 Main Street\\nApt 4B\\nSan Francisco, CA 94105"');
    console.log('  checkFilingStatus("marriedJointly") → true');
    
    console.log('\n✅ Demo completed successfully!');
    console.log('\n💡 Key Features Demonstrated:');
    console.log('   • Precise positioning with multiple units (mm, px, pt, in, %)');
    console.log('   • Deep nested data binding with object paths and custom functions');
    console.log('   • Type-specific formatting (currency, SSN, dates, checkboxes)');
    console.log('   • Validation rules and error handling');
    console.log('   • Calculated fields and dependencies');
    console.log('   • Multiple form types (1040, W-2)');
    console.log('   • HTML output generation');
    
  } catch (error) {
    console.error('❌ Demo failed:', error);
    process.exit(1);
  }
}

// Export for use in other modules
export { TaxFormRenderer, sampleTaxpayerData };

// Run demo if this file is executed directly
if (import.meta.main) {
  runDemo().catch(console.error);
}
