# Fractal Drawer

## Purpose

This project is a comprehensive fractal visualization tool that generates and renders three distinct types of fractals: the Pythagoras Tree (geometric fractal) and two algebraic fractals (Mandelbrot and Julia sets). It provides interactive controls for customizing fractal parameters, color palettes, and allows real-time exploration through zooming and panning.

## Key Features

- **Multiple Fractal Types**:
  - **Pythagoras Tree**: Recursive geometric fractal based on Pythagorean theorem
  - **Mandelbrot Set**: Classic algebraic fractal with arbitrary exponents (z² to z⁶)
  - **Julia Set**: Related algebraic fractal with customizable complex constant
  
- **Pythagoras Tree Controls**:
  - Adjustable iteration depth (0-14 levels)
  - Variable branch angle (1-89 degrees)
  - Gradient color transitions from start to end color
  
- **Mandelbrot Set Controls**:
  - Customizable power/exponent (n = 2 to 6)
  - Adjustable escape radius and maximum iterations
  - Custom initial value z₀ (default 0 for classic set)
  - Six color palettes (Winter Forest, City Night, Concrete Walls, New Dawn, Sunset Glow, Deep Sea)
  
- **Julia Set Controls**:
  - Customizable power/exponent (n = 2 to 6)
  - Adjustable complex constant c (real and imaginary parts)
  - Escape radius and maximum iterations control
  - Multiple color palettes
  
- **Interactive Navigation**:
  - Mouse wheel zoom with center-focused scaling
  - Click and drag to pan the view
  - Reset view buttons for each fractal type

## Technologies Used

- **HTML5**: Page structure and controls layout
- **CSS3**: Professional styling with control groups and color pickers
- **JavaScript (ES6+)**: Core fractal generation and rendering
  - Canvas API with ImageData for pixel-perfect rendering
  - Complex number arithmetic for algebraic fractals
  - Recursive algorithms for geometric fractals
  - Polar coordinate transformations for power calculations
  - Color interpolation and palette management
- **Mathematical Concepts**:
  - Iterative complex functions: $z_{n+1} = z_n^p + c$
  - Escape-time algorithms
  - Recursive geometric transformations
  - Polar form for complex exponentiation

## How It Works

### Pythagoras Tree
Recursively generates a tree structure where each square spawns two smaller squares positioned at an angle, creating a fractal pattern reminiscent of the Pythagorean theorem visualization.

### Mandelbrot Set
For each pixel representing complex number $c$, iterates the function:

$$z_{n+1} = z_n^p + c$$

starting from $z_0$ (default 0). If the magnitude exceeds the escape radius within K iterations, the pixel is colored based on the iteration count; otherwise, it's part of the set (black).

### Julia Set
Similar to Mandelbrot, but with fixed $c$ and varying initial $z_0$ values:

$$z_{n+1} = z_n^p + c$$

Each pixel represents a different starting point $z_0$, with $c$ held constant.

## Usage

1. Open `index.html` in a modern web browser
2. Select a fractal type from the dropdown menu
3. Adjust parameters using the control panel:
   - For Pythagoras Tree: iterations and angle
   - For Mandelbrot/Julia: power, radius, max iterations, and constants
4. Choose a color palette for algebraic fractals
5. Use mouse wheel to zoom into interesting areas
6. Click and drag to pan around the fractal
7. Click "Reset View" to return to default viewport

## Color Palettes

The algebraic fractals support six distinct color schemes:
- **Winter Forest**: Cool blues transitioning to greens
- **City Night**: Dark blues and purples with grey accents
- **Concrete Walls**: Monochromatic grey gradients
- **New Dawn**: Warm oranges, yellows, and pastels
- **Sunset Glow**: Vibrant reds, oranges, and teals
- **Deep Sea**: Deep ocean blues with light highlights
