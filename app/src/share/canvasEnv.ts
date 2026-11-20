// What the image drawing needs from its surroundings: making canvases, loading images, fonts.
// The browser version is below; a test or script can pass its own (e.g. a Node canvas library).
export interface CanvasEnv {
  createCanvas(width: number, height: number): HTMLCanvasElement
  loadImage(src: string): Promise<CanvasImageSource>
  fontsReady(): Promise<void>
}

export const browserCanvasEnv: CanvasEnv = {
  createCanvas(width, height) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    return canvas
  },
  async loadImage(src) {
    const img = new Image()
    img.src = src
    await img.decode()
    return img
  },
  async fontsReady() {
    // the app's font; canvas text falls back to another font if it isn't loaded yet
    await Promise.all(['400', '500', '700'].map((w) => document.fonts.load(`${w} 40px Oswald`)))
  },
}

export function ctx2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas 2D not available')
  return ctx
}
