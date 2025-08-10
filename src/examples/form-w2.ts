/**
 * Example: Wage and Tax Statement (Form W-2)
 * 
 * This file demonstrates how to annotate a Form W-2 using the tax form
 * annotation system. W-2 forms are provided by employers to employees
 * and contain wage and tax information for the year.
 */

import type { TaxFormAnnotation } from '../types/annotation.js';
import { coord } from '../core/positioning.js';
import { createDataBinding, createValidationRule } from '../core/data-binding.js';

/**
 * Form W-2 (2023) field annotations
 * Based on the official IRS Form W-2 layout
 */
export const formW2Annotation: TaxFormAnnotation = {
  metadata: {
    formId: 'W-2',
    formName: 'Wage and Tax Statement',
    taxYear: 2023,
    version: '2023.1',
    irsReference: 'https://www.irs.gov/forms-pubs/about-form-w-2',
    description: 'Form W-2 reports an employee\'s annual wages and the amount of taxes withheld',
    dimensions: {
      width: coord.in(8.5),
      height: coord.in(11)
    },
    pages: 1
  },
  
  fields: [
    // =========================
    // EMPLOYER INFORMATION (Box a-f)
    // =========================
    {
      id: 'employer_ein',
      name: 'Employer ID Number (Box b)',
      type: 'ein',
      position: {
        x: coord.mm(20),
        y: coord.mm(25),
        width: coord.mm(40),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'objectPath',
        'employer.ein',
        {
          validation: [
            createValidationRule('required', {}, 'Employer EIN is required'),
            createValidationRule('pattern', { 
              pattern: '^\\d{2}-\\d{7}$' 
            }, 'EIN must be in format XX-XXXXXXX')
          ]
        }
      ),
      formatting: {
        font: {
          family: 'Courier New',
          size: coord.pt(9),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'left',
        verticalAlign: 'middle',
        backgroundColor: '#f8f8f8'
      },
      required: true,
      description: 'Employer\'s federal identification number',
      tabIndex: 1
    },
    
    {
      id: 'employer_name',
      name: 'Employer Name (Box c)',
      type: 'text',
      position: {
        x: coord.mm(20),
        y: coord.mm(35),
        width: coord.mm(80),
        height: coord.mm(12)
      },
      dataBinding: createDataBinding(
        'objectPath',
        'employer.name',
        {
          transformer: 'uppercase',
          validation: [
            createValidationRule('required', {}, 'Employer name is required')
          ]
        }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(9),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'left',
        verticalAlign: 'top',
        wordWrap: true
      },
      required: true,
      description: 'Employer\'s legal business name',
      tabIndex: 2
    },
    
    {
      id: 'employer_address',
      name: 'Employer Address (Box c)',
      type: 'text',
      position: {
        x: coord.mm(20),
        y: coord.mm(50),
        width: coord.mm(80),
        height: coord.mm(20)
      },
      dataBinding: createDataBinding(
        'custom',
        'formatAddress(employer.address)',
        { defaultValue: '' }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(8),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'left',
        verticalAlign: 'top',
        wordWrap: true
      },
      description: 'Employer\'s mailing address',
      tabIndex: 3
    },
    
    // =========================
    // EMPLOYEE INFORMATION (Box d-f)
    // =========================
    {
      id: 'control_number',
      name: 'Control Number (Box d)',
      type: 'text',
      position: {
        x: coord.mm(110),
        y: coord.mm(25),
        width: coord.mm(30),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'objectPath',
        'controlNumber',
        { defaultValue: '' }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(9),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'left',
        verticalAlign: 'middle'
      },
      description: 'Optional control number for employer\'s use',
      tabIndex: 4
    },
    
    {
      id: 'employee_name',
      name: 'Employee Name (Box e)',
      type: 'text',
      position: {
        x: coord.mm(110),
        y: coord.mm(35),
        width: coord.mm(80),
        height: coord.mm(12)
      },
      dataBinding: createDataBinding(
        'custom',
        'concat(employee.firstName, employee.lastName)',
        {
          validation: [
            createValidationRule('required', {}, 'Employee name is required')
          ]
        }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(9),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'left',
        verticalAlign: 'top'
      },
      required: true,
      description: 'Employee\'s full legal name',
      tabIndex: 5
    },
    
    {
      id: 'employee_address',
      name: 'Employee Address (Box f)',
      type: 'text',
      position: {
        x: coord.mm(110),
        y: coord.mm(50),
        width: coord.mm(80),
        height: coord.mm(20)
      },
      dataBinding: createDataBinding(
        'custom',
        'formatAddress(employee.address)',
        { defaultValue: '' }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(8),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'left',
        verticalAlign: 'top',
        wordWrap: true
      },
      description: 'Employee\'s mailing address',
      tabIndex: 6
    },
    
    // =========================
    // WAGE AND TAX INFORMATION (Boxes 1-20)
    // =========================
    {
      id: 'wages_box1',
      name: 'Wages, Tips, Other Compensation (Box 1)',
      type: 'currency',
      position: {
        x: coord.mm(45),
        y: coord.mm(80),
        width: coord.mm(35),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'objectPath',
        'wages.total',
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
          size: coord.pt(9),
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
        },
        numberFormat: {
          decimalPlaces: 2,
          thousandsSeparator: ',',
          decimalSeparator: '.'
        }
      },
      required: true,
      description: 'Total wages, tips, and other compensation',
      tabIndex: 10
    },
    
    {
      id: 'federal_tax_withheld_box2',
      name: 'Federal Income Tax Withheld (Box 2)',
      type: 'currency',
      position: {
        x: coord.mm(45),
        y: coord.mm(90),
        width: coord.mm(35),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'objectPath',
        'taxes.federalWithheld',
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
          size: coord.pt(9),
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
        },
        numberFormat: {
          decimalPlaces: 2,
          thousandsSeparator: ',',
          decimalSeparator: '.'
        }
      },
      description: 'Total federal income tax withheld',
      tabIndex: 11
    },
    
    {
      id: 'social_security_wages_box3',
      name: 'Social Security Wages (Box 3)',
      type: 'currency',
      position: {
        x: coord.mm(45),
        y: coord.mm(100),
        width: coord.mm(35),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'objectPath',
        'wages.socialSecurityWages',
        {
          transformer: 'currency',
          defaultValue: 0
        }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(9),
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
      description: 'Wages subject to Social Security tax',
      tabIndex: 12
    },
    
    {
      id: 'social_security_tax_box4',
      name: 'Social Security Tax Withheld (Box 4)',
      type: 'currency',
      position: {
        x: coord.mm(85),
        y: coord.mm(100),
        width: coord.mm(35),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'objectPath',
        'taxes.socialSecurityWithheld',
        {
          transformer: 'currency',
          defaultValue: 0
        }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(9),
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
      description: 'Social Security tax withheld',
      tabIndex: 13
    },
    
    {
      id: 'medicare_wages_box5',
      name: 'Medicare Wages and Tips (Box 5)',
      type: 'currency',
      position: {
        x: coord.mm(45),
        y: coord.mm(110),
        width: coord.mm(35),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'objectPath',
        'wages.medicareWages',
        {
          transformer: 'currency',
          defaultValue: 0
        }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(9),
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
      description: 'Wages and tips subject to Medicare tax',
      tabIndex: 14
    },
    
    {
      id: 'medicare_tax_box6',
      name: 'Medicare Tax Withheld (Box 6)',
      type: 'currency',
      position: {
        x: coord.mm(85),
        y: coord.mm(110),
        width: coord.mm(35),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'objectPath',
        'taxes.medicareWithheld',
        {
          transformer: 'currency',
          defaultValue: 0
        }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(9),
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
      description: 'Medicare tax withheld',
      tabIndex: 15
    },
    
    // =========================
    // EMPLOYEE SSN (Box a)
    // =========================
    {
      id: 'employee_ssn',
      name: 'Employee Social Security Number (Box a)',
      type: 'ssn',
      position: {
        x: coord.mm(150),
        y: coord.mm(80),
        width: coord.mm(40),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'objectPath',
        'employee.ssn',
        {
          transformer: 'ssn',
          validation: [
            createValidationRule('required', {}, 'Employee SSN is required'),
            createValidationRule('pattern', { 
              pattern: '^\\d{3}-\\d{2}-\\d{4}$' 
            }, 'SSN must be in format XXX-XX-XXXX')
          ]
        }
      ),
      formatting: {
        font: {
          family: 'Courier New',
          size: coord.pt(9),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'center',
        verticalAlign: 'middle',
        backgroundColor: '#f0f0f0'
      },
      required: true,
      description: 'Employee\'s Social Security Number',
      tabIndex: 20
    },
    
    // =========================
    // STATE INFORMATION (Boxes 15-20)
    // =========================
    {
      id: 'state_code_box15',
      name: 'State (Box 15)',
      type: 'text',
      position: {
        x: coord.mm(20),
        y: coord.mm(140),
        width: coord.mm(15),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'objectPath',
        'state.code',
        {
          transformer: 'uppercase',
          defaultValue: ''
        }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(9),
          weight: 'normal',
          style: 'normal',
          color: '#000000'
        },
        textAlign: 'center',
        verticalAlign: 'middle'
      },
      description: 'State abbreviation (e.g., CA, NY, TX)',
      tabIndex: 30
    },
    
    {
      id: 'state_wages_box16',
      name: 'State Wages, Tips, etc. (Box 16)',
      type: 'currency',
      position: {
        x: coord.mm(40),
        y: coord.mm(140),
        width: coord.mm(35),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'objectPath',
        'state.wages',
        {
          transformer: 'currency',
          defaultValue: 0
        }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(9),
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
      description: 'State wages and tips',
      tabIndex: 31
    },
    
    {
      id: 'state_tax_box17',
      name: 'State Income Tax (Box 17)',
      type: 'currency',
      position: {
        x: coord.mm(80),
        y: coord.mm(140),
        width: coord.mm(35),
        height: coord.mm(8)
      },
      dataBinding: createDataBinding(
        'objectPath',
        'state.taxWithheld',
        {
          transformer: 'currency',
          defaultValue: 0
        }
      ),
      formatting: {
        font: {
          family: 'Arial',
          size: coord.pt(9),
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
      description: 'State income tax withheld',
      tabIndex: 32
    }
  ],
  
  globalStyles: {
    font: {
      family: 'Arial',
      size: coord.pt(9),
      weight: 'normal',
      style: 'normal',
      color: '#000000'
    },
    border: {
      width: coord.px(1),
      style: 'solid',
      color: '#cccccc'
    },
    padding: {
      top: coord.px(2),
      right: coord.px(3),
      bottom: coord.px(2),
      left: coord.px(3)
    }
  },
  
  validationRules: [
    createValidationRule('required', {}, 'Required fields must be completed'),
    createValidationRule('custom', { 
      rule: 'w2_consistency_check' 
    }, 'W-2 data must be internally consistent')
  ],
  
  transformers: {
    'formatAddress': `
      function(address) {
        if (!address) return '';
        const parts = [
          address.street1,
          address.street2,
          [address.city, address.state, address.zipCode].filter(Boolean).join(', ')
        ].filter(Boolean);
        return parts.join('\\n');
      }
    `,
    'concat': `
      function(...values) {
        return values.filter(Boolean).join(' ');
      }
    `
  },
  
  schemaVersion: '1.0.0',
  createdAt: new Date().toISOString(),
  lastModified: new Date().toISOString(),
  author: 'Instead Tax Platform'
};

export default formW2Annotation;
