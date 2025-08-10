/**
 * Positioning and Coordinate System
 * 
 * This module provides utilities for handling positioning, coordinates, and
 * unit conversions for tax form field placement.
 */

import type { 
  Coordinate, 
  CoordinateUnit, 
  Position, 
  BoundingBox,
  FieldFormatting,
  SpacingConfig 
} from '../types/annotation.js';

/**
 * DPI constants for different units
 */
export const DPI_CONSTANTS = {
  DEFAULT_DPI: 96, // Standard screen DPI
  PRINT_DPI: 300,  // High-resolution print DPI
  POINTS_PER_INCH: 72,
  MM_PER_INCH: 25.4
} as const;

/**
 * Normalized coordinate in pixels
 */
export interface NormalizedCoordinate {
  value: number; // Always in pixels
  originalUnit: CoordinateUnit;
  originalValue: number;
}

/**
 * Normalized position with all values in pixels
 */
export interface NormalizedPosition {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  zIndex?: number;
}

/**
 * Context for coordinate calculations
 */
export interface CoordinateContext {
  /** DPI for the target output */
  dpi: number;
  /** Container dimensions for percentage calculations */
  containerWidth: number;
  containerHeight: number;
  /** Font size for em/rem calculations */
  baseFontSize?: number;
}

/**
 * Coordinate utility class
 */
export class CoordinateUtils {
  /**
   * Convert a coordinate to pixels
   */
  static toPixels(coordinate: Coordinate, context: CoordinateContext): number {
    const { value, unit } = coordinate;
    const { dpi, containerWidth, containerHeight, baseFontSize = 16 } = context;
    
    switch (unit) {
      case 'px':
        return value;
      
      case 'mm':
        return (value / DPI_CONSTANTS.MM_PER_INCH) * dpi;
      
      case 'in':
        return value * dpi;
      
      case 'pt':
        return (value / DPI_CONSTANTS.POINTS_PER_INCH) * dpi;
      
      case '%':
        // For percentage, we need to know if this is width or height
        // This is a simplified implementation - in practice, you'd pass
        // the dimension type (width/height) to determine the container size
        return (value / 100) * Math.min(containerWidth, containerHeight);
      
      default:
        throw new Error(`Unsupported coordinate unit: ${unit}`);
    }
  }
  
  /**
   * Convert pixels back to a specific unit
   */
  static fromPixels(pixels: number, unit: CoordinateUnit, context: CoordinateContext): Coordinate {
    const { dpi, containerWidth, containerHeight } = context;
    
    let value: number;
    
    switch (unit) {
      case 'px':
        value = pixels;
        break;
      
      case 'mm':
        value = (pixels / dpi) * DPI_CONSTANTS.MM_PER_INCH;
        break;
      
      case 'in':
        value = pixels / dpi;
        break;
      
      case 'pt':
        value = (pixels / dpi) * DPI_CONSTANTS.POINTS_PER_INCH;
        break;
      
      case '%':
        value = (pixels / Math.min(containerWidth, containerHeight)) * 100;
        break;
      
      default:
        throw new Error(`Unsupported coordinate unit: ${unit}`);
    }
    
    return { value, unit };
  }
  
  /**
   * Normalize a coordinate to pixels with metadata
   */
  static normalize(coordinate: Coordinate, context: CoordinateContext): NormalizedCoordinate {
    return {
      value: this.toPixels(coordinate, context),
      originalUnit: coordinate.unit,
      originalValue: coordinate.value
    };
  }
  
  /**
   * Normalize a position to pixels
   */
  static normalizePosition(position: Position, context: CoordinateContext): NormalizedPosition {
    return {
      x: this.toPixels(position.x, context),
      y: this.toPixels(position.y, context),
      width: this.toPixels(position.width, context),
      height: this.toPixels(position.height, context),
      rotation: position.rotation,
      zIndex: position.zIndex
    };
  }
  
  /**
   * Create a coordinate from a value and unit
   */
  static create(value: number, unit: CoordinateUnit): Coordinate {
    return { value, unit };
  }
  
  /**
   * Add two coordinates (they must have the same unit or one will be converted)
   */
  static add(a: Coordinate, b: Coordinate, context?: CoordinateContext): Coordinate {
    if (a.unit === b.unit) {
      return { value: a.value + b.value, unit: a.unit };
    }
    
    if (!context) {
      throw new Error('Context required for adding coordinates with different units');
    }
    
    const aPixels = this.toPixels(a, context);
    const bPixels = this.toPixels(b, context);
    const sumPixels = aPixels + bPixels;
    
    return this.fromPixels(sumPixels, a.unit, context);
  }
  
  /**
   * Subtract two coordinates
   */
  static subtract(a: Coordinate, b: Coordinate, context?: CoordinateContext): Coordinate {
    if (a.unit === b.unit) {
      return { value: a.value - b.value, unit: a.unit };
    }
    
    if (!context) {
      throw new Error('Context required for subtracting coordinates with different units');
    }
    
    const aPixels = this.toPixels(a, context);
    const bPixels = this.toPixels(b, context);
    const diffPixels = aPixels - bPixels;
    
    return this.fromPixels(diffPixels, a.unit, context);
  }
  
  /**
   * Scale a coordinate by a factor
   */
  static scale(coordinate: Coordinate, factor: number): Coordinate {
    return {
      value: coordinate.value * factor,
      unit: coordinate.unit
    };
  }
}

/**
 * Position utility class
 */
export class PositionUtils {
  /**
   * Check if two positions overlap
   */
  static overlaps(a: NormalizedPosition, b: NormalizedPosition): boolean {
    return !(
      a.x + a.width <= b.x ||
      b.x + b.width <= a.x ||
      a.y + a.height <= b.y ||
      b.y + b.height <= a.y
    );
  }
  
  /**
   * Calculate the intersection of two positions
   */
  static intersection(a: NormalizedPosition, b: NormalizedPosition): NormalizedPosition | null {
    const left = Math.max(a.x, b.x);
    const top = Math.max(a.y, b.y);
    const right = Math.min(a.x + a.width, b.x + b.width);
    const bottom = Math.min(a.y + a.height, b.y + b.height);
    
    if (left < right && top < bottom) {
      return {
        x: left,
        y: top,
        width: right - left,
        height: bottom - top
      };
    }
    
    return null;
  }
  
  /**
   * Calculate the union of two positions
   */
  static union(a: NormalizedPosition, b: NormalizedPosition): NormalizedPosition {
    const left = Math.min(a.x, b.x);
    const top = Math.min(a.y, b.y);
    const right = Math.max(a.x + a.width, b.x + b.width);
    const bottom = Math.max(a.y + a.height, b.y + b.height);
    
    return {
      x: left,
      y: top,
      width: right - left,
      height: bottom - top
    };
  }
  
  /**
   * Check if a point is within a position
   */
  static containsPoint(position: NormalizedPosition, x: number, y: number): boolean {
    return (
      x >= position.x &&
      x <= position.x + position.width &&
      y >= position.y &&
      y <= position.y + position.height
    );
  }
  
  /**
   * Get the center point of a position
   */
  static getCenter(position: NormalizedPosition): { x: number; y: number } {
    return {
      x: position.x + position.width / 2,
      y: position.y + position.height / 2
    };
  }
  
  /**
   * Translate a position by offset amounts
   */
  static translate(
    position: Position, 
    offsetX: Coordinate, 
    offsetY: Coordinate,
    context: CoordinateContext
  ): Position {
    return {
      ...position,
      x: CoordinateUtils.add(position.x, offsetX, context),
      y: CoordinateUtils.add(position.y, offsetY, context)
    };
  }
  
  /**
   * Scale a position by factors
   */
  static scale(position: Position, scaleX: number, scaleY?: number): Position {
    const sy = scaleY ?? scaleX;
    
    return {
      x: CoordinateUtils.scale(position.x, scaleX),
      y: CoordinateUtils.scale(position.y, sy),
      width: CoordinateUtils.scale(position.width, scaleX),
      height: CoordinateUtils.scale(position.height, sy),
      rotation: position.rotation,
      zIndex: position.zIndex
    };
  }
}

/**
 * Bounding box utilities
 */
export class BoundingBoxUtils {
  /**
   * Validate that a bounding box meets its constraints
   */
  static validate(boundingBox: BoundingBox, context: CoordinateContext): {
    isValid: boolean;
    violations: string[];
  } {
    const violations: string[] = [];
    
    const width = CoordinateUtils.toPixels(boundingBox.width, context);
    const height = CoordinateUtils.toPixels(boundingBox.height, context);
    
    if (boundingBox.minWidth) {
      const minWidth = CoordinateUtils.toPixels(boundingBox.minWidth, context);
      if (width < minWidth) {
        violations.push(`Width ${width}px is less than minimum ${minWidth}px`);
      }
    }
    
    if (boundingBox.maxWidth) {
      const maxWidth = CoordinateUtils.toPixels(boundingBox.maxWidth, context);
      if (width > maxWidth) {
        violations.push(`Width ${width}px exceeds maximum ${maxWidth}px`);
      }
    }
    
    if (boundingBox.minHeight) {
      const minHeight = CoordinateUtils.toPixels(boundingBox.minHeight, context);
      if (height < minHeight) {
        violations.push(`Height ${height}px is less than minimum ${minHeight}px`);
      }
    }
    
    if (boundingBox.maxHeight) {
      const maxHeight = CoordinateUtils.toPixels(boundingBox.maxHeight, context);
      if (height > maxHeight) {
        violations.push(`Height ${height}px exceeds maximum ${maxHeight}px`);
      }
    }
    
    return {
      isValid: violations.length === 0,
      violations
    };
  }
  
  /**
   * Constrain a bounding box to its limits
   */
  static constrain(boundingBox: BoundingBox, context: CoordinateContext): BoundingBox {
    let width = boundingBox.width;
    let height = boundingBox.height;
    
    if (boundingBox.minWidth) {
      const currentWidth = CoordinateUtils.toPixels(width, context);
      const minWidth = CoordinateUtils.toPixels(boundingBox.minWidth, context);
      if (currentWidth < minWidth) {
        width = CoordinateUtils.fromPixels(minWidth, width.unit, context);
      }
    }
    
    if (boundingBox.maxWidth) {
      const currentWidth = CoordinateUtils.toPixels(width, context);
      const maxWidth = CoordinateUtils.toPixels(boundingBox.maxWidth, context);
      if (currentWidth > maxWidth) {
        width = CoordinateUtils.fromPixels(maxWidth, width.unit, context);
      }
    }
    
    if (boundingBox.minHeight) {
      const currentHeight = CoordinateUtils.toPixels(height, context);
      const minHeight = CoordinateUtils.toPixels(boundingBox.minHeight, context);
      if (currentHeight < minHeight) {
        height = CoordinateUtils.fromPixels(minHeight, height.unit, context);
      }
    }
    
    if (boundingBox.maxHeight) {
      const currentHeight = CoordinateUtils.toPixels(height, context);
      const maxHeight = CoordinateUtils.toPixels(boundingBox.maxHeight, context);
      if (currentHeight > maxHeight) {
        height = CoordinateUtils.fromPixels(maxHeight, height.unit, context);
      }
    }
    
    return {
      ...boundingBox,
      width,
      height
    };
  }
}

/**
 * Spacing utilities for padding and margins
 */
export class SpacingUtils {
  /**
   * Create uniform spacing
   */
  static uniform(value: number, unit: CoordinateUnit): SpacingConfig {
    const coordinate = { value, unit };
    return {
      top: coordinate,
      right: coordinate,
      bottom: coordinate,
      left: coordinate
    };
  }
  
  /**
   * Create spacing from shorthand (CSS-style)
   */
  static fromShorthand(
    top: Coordinate,
    right?: Coordinate,
    bottom?: Coordinate,
    left?: Coordinate
  ): SpacingConfig {
    return {
      top,
      right: right || top,
      bottom: bottom || top,
      left: left || right || top
    };
  }
  
  /**
   * Normalize spacing to pixels
   */
  static normalize(spacing: SpacingConfig, context: CoordinateContext): {
    top: number;
    right: number;
    bottom: number;
    left: number;
  } {
    return {
      top: CoordinateUtils.toPixels(spacing.top, context),
      right: CoordinateUtils.toPixels(spacing.right, context),
      bottom: CoordinateUtils.toPixels(spacing.bottom, context),
      left: CoordinateUtils.toPixels(spacing.left, context)
    };
  }
}

/**
 * Layout utilities for arranging fields
 */
export class LayoutUtils {
  /**
   * Arrange fields in a grid
   */
  static arrangeGrid(
    fields: { width: Coordinate; height: Coordinate }[],
    options: {
      columns: number;
      rowGap: Coordinate;
      columnGap: Coordinate;
      startX: Coordinate;
      startY: Coordinate;
    },
    context: CoordinateContext
  ): Position[] {
    const positions: Position[] = [];
    
    for (let i = 0; i < fields.length; i++) {
      const row = Math.floor(i / options.columns);
      const col = i % options.columns;
      
      const x = CoordinateUtils.add(
        options.startX,
        CoordinateUtils.scale(options.columnGap, col),
        context
      );
      
      const y = CoordinateUtils.add(
        options.startY,
        CoordinateUtils.scale(options.rowGap, row),
        context
      );
      
      positions.push({
        x,
        y,
        width: fields[i].width,
        height: fields[i].height
      });
    }
    
    return positions;
  }
  
  /**
   * Arrange fields vertically with spacing
   */
  static arrangeVertical(
    fields: { width: Coordinate; height: Coordinate }[],
    options: {
      spacing: Coordinate;
      startX: Coordinate;
      startY: Coordinate;
      alignment?: 'left' | 'center' | 'right';
    },
    context: CoordinateContext
  ): Position[] {
    const positions: Position[] = [];
    let currentY = options.startY;
    
    for (const field of fields) {
      let x = options.startX;
      
      // Apply alignment if specified
      if (options.alignment === 'center') {
        // This would require knowing the container width
        // Simplified implementation
        x = options.startX;
      } else if (options.alignment === 'right') {
        // This would require knowing the container width
        // Simplified implementation
        x = options.startX;
      }
      
      positions.push({
        x,
        y: currentY,
        width: field.width,
        height: field.height
      });
      
      currentY = CoordinateUtils.add(
        CoordinateUtils.add(currentY, field.height, context),
        options.spacing,
        context
      );
    }
    
    return positions;
  }
}

/**
 * Utility functions for creating common coordinate values
 */
export const coord = {
  px: (value: number): Coordinate => ({ value, unit: 'px' }),
  mm: (value: number): Coordinate => ({ value, unit: 'mm' }),
  in: (value: number): Coordinate => ({ value, unit: 'in' }),
  pt: (value: number): Coordinate => ({ value, unit: 'pt' }),
  percent: (value: number): Coordinate => ({ value, unit: '%' })
};


