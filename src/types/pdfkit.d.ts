declare module "pdfkit" {
  import type { PassThrough } from "node:stream";

  interface PdfTextOptions {
    align?: "left" | "center" | "right" | "justify";
    width?: number;
    continued?: boolean;
    lineGap?: number;
  }

  interface PdfDocumentOptions {
    size?: string | [number, number];
    margin?: number;
    margins?: { top: number; bottom: number; left: number; right: number };
    info?: Record<string, string>;
  }

  class PDFDocument extends PassThrough {
    constructor(options?: PdfDocumentOptions);
    font(name: string): this;
    fontSize(size: number): this;
    fillColor(color: string): this;
    strokeColor(color: string): this;
    lineWidth(width: number): this;
    moveTo(x: number, y: number): this;
    lineTo(x: number, y: number): this;
    rect(x: number, y: number, w: number, h: number): this;
    fill(color?: string): this;
    stroke(color?: string): this;
    fillAndStroke(fillColor?: string, strokeColor?: string): this;
    text(text: string, x?: number, y?: number, options?: PdfTextOptions): this;
    text(text: string, options?: PdfTextOptions): this;
    moveDown(lines?: number): this;
    heightOfString(text: string, options?: PdfTextOptions): number;
    addPage(options?: PdfDocumentOptions): this;
    y: number;
    x: number;
    page: {
      width: number;
      height: number;
      margins: { top: number; bottom: number; left: number; right: number };
    };
    end(): this;
  }

  export = PDFDocument;
}
