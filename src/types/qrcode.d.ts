declare module 'qrcode' {
  export type QrErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H'

  export interface QRCodeToDataURLOptions {
    margin?: number
    width?: number
    errorCorrectionLevel?: QrErrorCorrectionLevel
    color?: {
      dark?: string
      light?: string
    }
  }

  export interface QrBitMatrix {
    size: number
    data: Uint8Array
    get(row: number, col: number): number
  }

  export interface QrSymbol {
    modules: QrBitMatrix
  }

  export function toDataURL(text: string, options?: QRCodeToDataURLOptions): Promise<string>
  export function create(
    text: string,
    options?: { errorCorrectionLevel?: QrErrorCorrectionLevel },
  ): QrSymbol
  export function toString(
    text: string,
    options?: QRCodeToDataURLOptions & { type?: 'svg' | 'utf8' | 'terminal' },
  ): Promise<string>
}
