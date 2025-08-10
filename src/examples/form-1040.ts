/**
 * Example: U.S. Individual Income Tax Return (Form 1040)
 * 
 * This file demonstrates how to annotate a Form 1040 using the tax form
 * annotation system. It includes positioning, data binding, and formatting
 * for key fields on the 2023 Form 1040.
 */

import type { TaxFormAnnotation, FieldDefinition } from '../types/annotation.js';
import { coord } from '../core/positioning.js';
import { createDataBinding, createValidationRule } from '../core/data-binding.js';

/**
 * Form 1040 (2023) field annotations
 * Based on the official IRS Form 1040 layout
 */
export const form1040Annotation: TaxFormAnnotation = {
  metadata: {
    formId: '1040',
    formName: 'U.S. Individual Income Tax Return',
    taxYear: 2023,
    version: '2023.1',
    irsReference: 'https://www.irs.gov/forms-pubs/about-form-1040',
    description: 'Form 1040 is used by U.S. individual taxpayers to file an annual income tax return',
    dimensions: {
      width: coord.in(8.5),
      height: coord.in(11)
    },
    pages: 2
  },
  
  fields: [
    // =========================
    // PERSONAL INFORMATION
    // =========================
    {
      id: 'taxpayer_first_name',
      name: 'Taxpayer First Name',
      type: 'text',
      position: {
        x: coord.mm(20),
        y: coord.mm(45),
        width: coord.mm(60),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding('objectPath', 'taxpayer.personalInfo.firstName'),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(10),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'left',
        verticalAlign: 'middle',
        padding: {
          top: coord.px(2),
          right: coord.px(4),
          bottom: coord.px(2),
          left: coord.px(4)
        }
      },
      required: true,
      description: 'Taxpayer\'s legal first name',
      tabIndex: 1
    },
    
    {
      id: 'taxpayer_last_name',
      name: 'Taxpayer Last Name',
      type: 'text',
      position: {
        x: coord.mm(85),
        y: coord.mm(45),
        width: coord.mm(75),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding('objectPath', 'taxpayer.personalInfo.lastName'),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(10),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'left',
        verticalAlign: 'middle',
        padding: {
          top: coord.px(2),
          right: coord.px(4),
          bottom: coord.px(2),
          left: coord.px(4)
        }
      },
      required: true,
      description: 'Taxpayer\'s legal last name',
      tabIndex: 2
    },
    
    {
      id: 'taxpayer_ssn',
      name: 'Social Security Number',
      type: 'ssn',
      position: {
        x: coord.mm(165),
        y: coord.mm(45),
        width: coord.mm(40),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'objectPath', 
        'taxpayer.personalInfo.ssn',
        {
          transformer: 'ssn',
          validation: [
            createValidationRule('required', {}, 'SSN is required'),
            createValidationRule('pattern', { pattern: '^\\d{3}-\\d{2}-\\d{4}$' }, 'SSN must be in format XXX-XX-XXXX')
          ]
        }
      ),
      formatting: {
        font: {
          family: 'Courier New',
          size: coord.pt(10),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'center',
        verticalAlign: 'middle'
      },
      required: true,
      description: 'Taxpayer\'s Social Security Number',
      tabIndex: 3
    },
    
    // =========================
    // FILING STATUS
    // =========================
    {
      id: 'filing_status_single',
      name: 'Filing Status - Single',
      type: 'checkbox',
      position: {
        x: coord.mm(25),
        y: coord.mm(70),
        width: coord.mm(5),
        height: coord.mm(5)
      },
      dataBinding: createDataBinding(
        'custom',
        'checkFilingStatus("single")',
        { defaultValue: false }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(12),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'center',
        verticalAlign: 'middle'
      },
      typeConfig: {
        checkboxConfig: {
          checkedValue: true,
          uncheckedValue: false,
          style: 'square'
        }
      },
      description: 'Check if filing status is Single',
      tabIndex: 10
    },
    
    {
      id: 'filing_status_married_jointly',
      name: 'Filing Status - Married Filing Jointly',
      type: 'checkbox',
      position: {
        x: coord.mm(70),
        y: coord.mm(70),
        width: coord.mm(5),
        height: coord.mm(5)
      },
      dataBinding: createDataBinding(
        'custom',
        'checkFilingStatus("marriedJointly")',
        { defaultValue: false }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(12),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'center',
        verticalAlign: 'middle'
      },
      typeConfig: {
        checkboxConfig: {
          checkedValue: true,
          uncheckedValue: false,
          style: 'square'
        }
      },
      description: 'Check if filing status is Married Filing Jointly',
      tabIndex: 11
    },
    
    // =========================
    // INCOME SECTION
    // =========================
    {
      id: 'wages_line_1a',
      name: 'Wages, Salaries, Tips (Line 1a)',
      type: 'currency',
      position: {
        x: coord.mm(170),
        y: coord.mm(110),
        width: coord.mm(30),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'custom',
        'sum(w2Forms[].wages)',
        {
          transformer: 'currency',
          validation: [
            createValidationRule('range', { min: 0 }, 'Wages cannot be negative')
          ]
        }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(10),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'right',
        verticalAlign: 'middle',
        padding: {
          top: coord.px(2),
          right: coord.px(4),
          bottom: coord.px(2),
          left: coord.px(4)
        }
      },
      typeConfig: {
        currencyFormat: {
          currency: 'USD',
          symbol: '$',
          position: 'before'
        }
      },
      description: 'Total wages from all W-2 forms',
      tabIndex: 20
    },
    
    {
      id: 'tax_withheld_line_1b',
      name: 'Federal Income Tax Withheld (Line 1b)',
      type: 'currency',
      position: {
        x: coord.mm(170),
        y: coord.mm(120),
        width: coord.mm(30),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'custom',
        'sum(w2Forms[].federalTaxWithheld)',
        {
          transformer: 'currency',
          validation: [
            createValidationRule('range', { min: 0 }, 'Tax withheld cannot be negative')
          ]
        }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(10),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'right',
        verticalAlign: 'middle',
        padding: {
          top: coord.px(2),
          right: coord.px(4),
          bottom: coord.px(2),
          left: coord.px(4)
        }
      },
      typeConfig: {
        currencyFormat: {
          currency: 'USD',
          symbol: '$',
          position: 'before'
        }
      },
      description: 'Total federal tax withheld from all W-2 forms',
      tabIndex: 21
    },
    
    {
      id: 'interest_income_line_2a',
      name: 'Taxable Interest (Line 2a)',
      type: 'currency',
      position: {
        x: coord.mm(170),
        y: coord.mm(130),
        width: coord.mm(30),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'objectPath',
        'income.interest.taxable',
        {
          defaultValue: 0,
          transformer: 'currency'
        }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(10),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'right',
        verticalAlign: 'middle',
        padding: {
          top: coord.px(2),
          right: coord.px(4),
          bottom: coord.px(2),
          left: coord.px(4)
        }
      },
      typeConfig: {
        currencyFormat: {
          currency: 'USD',
          symbol: '$',
          position: 'before'
        }
      },
      description: 'Taxable interest income',
      tabIndex: 22
    },
    
    // =========================
    // CALCULATED FIELDS
    // =========================
    {
      id: 'total_income_line_9',
      name: 'Total Income (Line 9)',
      type: 'calculated',
      position: {
        x: coord.mm(170),
        y: coord.mm(180),
        width: coord.mm(30),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'custom',
        'sum(wages_line_1a, interest_income_line_2a)',
        { transformer: 'currency' }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(10),
          weight: 'bold',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'right',
        verticalAlign: 'middle',
        padding: {
          top: coord.px(2),
          right: coord.px(4),
          bottom: coord.px(2),
          left: coord.px(4)
        },
        border: {
          width: coord.px(1),
          style: 'solid',
          color: '#000000'
        }
      },
      typeConfig: {
        calculation: {
          formula: 'wages_line_1a + interest_income_line_2a',
          dependencies: ['wages_line_1a', 'interest_income_line_2a']
        },
        currencyFormat: {
          currency: 'USD',
          symbol: '$',
          position: 'before'
        }
      },
      description: 'Total of all income lines',
      tabIndex: 30
    },
    
    // =========================
    // SIGNATURE SECTION
    // =========================
    {
      id: 'taxpayer_signature',
      name: 'Taxpayer Signature',
      type: 'signature',
      position: {
        x: coord.mm(30),
        y: coord.mm(250),
        width: coord.mm(80),
        height: coord.mm(15)
      },
      dataBinding: createDataBinding(
        'objectPath',
        'signatures.taxpayer',
        { defaultValue: '' }
      ),
      formatting: {
        font: {
          family: 'Brush Script MT',
          size: coord.pt(12),
          weight: 'normal',
          style: 'italic',
          color: '#000080'
        },
        textAlign: 'left',
        verticalAlign: 'bottom',
        border: {
          width: coord.px(1),
          style: 'solid',
          color: '#cccccc'
        }
      },
      required: true,
      description: 'Taxpayer must sign here',
      tabIndex: 100
    },
    
    {
      id: 'signature_date',
      name: 'Date Signed',
      type: 'date',
      position: {
        x: coord.mm(120),
        y: coord.mm(250),
        width: coord.mm(30),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'objectPath',
        'signatures.date',
        {
          defaultValue: 'today',
          transformer: 'date'
        }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(10),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'center',
        verticalAlign: 'middle'
      },
      typeConfig: {
        dateFormat: {
          format: 'MM/DD/YYYY',
          locale: 'en-US'
        }
      },
      required: true,
      description: 'Date the return was signed',
      tabIndex: 101
    }
  ],
  
  globalStyles: {
    font: {
      family: 'Arial',
      size: coord.pt(10),
      weight: 'normal',
      style: 'normal',
      color: '#000000'
    },
    padding: {
      top: coord.px(2),
      right: coord.px(2),
      bottom: coord.px(2),
      left: coord.px(2)
    }
  },
  
  validationRules: [
    createValidationRule('required', {}, 'All required fields must be completed'),
    createValidationRule('custom', { 
      rule: 'signature_validation' 
    }, 'Tax return must be signed and dated')
  ],
  
  transformers: {
    'checkFilingStatus': `
      function(status) {
        return this.taxpayer?.filingStatus === status;
      }
    `,
    'sum': `
      function(...fieldPaths) {
        let total = 0;
        for (const path of fieldPaths) {
          const value = this.resolveField(path);
          if (typeof value === 'number') total += value;
        }
        return total;
      }
    `,
    'today': `
      function() {
        return new Date().toLocaleDateString('en-US');
      }
    `
  },
  
  schemaVersion: '1.0.0',
  createdAt: new Date().toISOString(),
  lastModified: new Date().toISOString(),
  author: 'Instead Tax Platform'
};

export default form1040Annotation;
