// Aumenta al doble las fotos originales con la superresolución de macOS 26.
// Corre en la propia Mac: no envía las fotos a ningún servicio. Es opcional:
// sus resultados ya están guardados en assets/alta.
//
// Uso: swiftc -O scripts/superresolucion.swift -o /tmp/sr && /tmp/sr assets/originales assets/alta
import CoreImage
import CoreMedia
import CoreVideo
import Foundation
import VideoToolbox

typealias Escalador = VTLowLatencySuperResolutionScalerConfiguration

let argumentos = CommandLine.arguments
guard argumentos.count == 3, Escalador.isSupported, let maximo = Escalador.maximumDimensions else {
  print("Requiere macOS 26 con Apple Silicon. Uso: sr <originales> <destino>")
  exit(1)
}
let origen = URL(fileURLWithPath: argumentos[1]), destino = URL(fileURLWithPath: argumentos[2])
let contexto = CIContext(), srgb = CGColorSpace(name: CGColorSpace.sRGB)!
let escala = 2, traslape = 48, margen = 16, ladoMaximo: CGFloat = 2560

func cortes(_ total: Int, _ mosaico: Int) -> [Int] {
  if total <= mosaico { return [0] }
  let n = Int(ceil(Double(total - traslape) / Double(mosaico - traslape)))
  return (0..<n).map { Int((Double($0) * Double(total - mosaico) / Double(n - 1)).rounded()) & ~1 }
}

func bufer(_ atributos: [String: any Sendable], _ ancho: Int, _ alto: Int) -> CVPixelBuffer {
  var d = atributos as [String: Any]
  let clave = kCVPixelBufferPixelFormatTypeKey as String
  let formato = (d[clave] as? OSType) ?? (d[clave] as? [OSType])?.first ?? kCVPixelFormatType_420YpCbCr8BiPlanarFullRange
  d.removeValue(forKey: clave)
  var salida: CVPixelBuffer?
  CVPixelBufferCreate(nil, ancho, alto, formato, d as CFDictionary, &salida)
  return salida!
}

func aumentar(_ archivo: URL) throws {
  let base = CIImage(contentsOf: archivo, options: [.applyOrientationProperty: true])!
  // Un desenfoque mínimo evita que se amplifique la trama del JPEG.
  let imagen = base.clampedToExtent().applyingGaussianBlur(sigma: 0.55).cropped(to: base.extent)
  let ancho = Int(base.extent.width) & ~1, alto = Int(base.extent.height) & ~1
  let mw = min(ancho, Int(maximo.width)) & ~1, mh = min(alto, Int(maximo.height)) & ~1
  let configuracion = Escalador(frameWidth: mw, frameHeight: mh, scaleFactor: Float(escala))
  let procesador = VTFrameProcessor()
  try procesador.startSession(configuration: configuracion)
  defer { procesador.endSession() }

  var lienzo = CIImage(color: .black).cropped(to: CGRect(x: 0, y: 0, width: ancho * escala, height: alto * escala))
  var cuadro = 0
  let espera = DispatchSemaphore(value: 0)
  for y in cortes(alto, mh) {
    for x in cortes(ancho, mw) {
      let e = bufer(configuracion.sourcePixelBufferAttributes, mw, mh)
      let s = bufer(configuracion.destinationPixelBufferAttributes, mw * escala, mh * escala)
      contexto.render(
        imagen.transformed(by: .init(translationX: CGFloat(-x), y: CGFloat(-y))), to: e,
        bounds: CGRect(x: 0, y: 0, width: mw, height: mh), colorSpace: srgb)
      let tiempo = CMTime(value: CMTimeValue(cuadro * 100), timescale: 1)
      cuadro += 1
      let parametros = VTLowLatencySuperResolutionScalerParameters(
        sourceFrame: VTFrameProcessorFrame(buffer: e, presentationTimeStamp: tiempo)!,
        destinationFrame: VTFrameProcessorFrame(buffer: s, presentationTimeStamp: tiempo)!)
      procesador.process(parameters: parametros) { _, error in
        if let error { print("Error:", error) }
        espera.signal()
      }
      espera.wait()
      var util = CGRect(x: 0, y: 0, width: mw * escala, height: mh * escala)
      let m = CGFloat(margen * escala)
      if x > 0 { util.origin.x += m; util.size.width -= m }
      if y > 0 { util.origin.y += m; util.size.height -= m }
      lienzo = CIImage(cvPixelBuffer: s).cropped(to: util)
        .transformed(by: .init(translationX: CGFloat(x * escala), y: CGFloat(y * escala)))
        .composited(over: lienzo)
    }
  }
  let factor = min(1, ladoMaximo / CGFloat(max(ancho, alto) * escala))
  let final = lienzo.applyingFilter("CILanczosScaleTransform", parameters: [kCIInputScaleKey: factor])
  let nombre = archivo.deletingPathExtension().lastPathComponent + ".jpg"
  try contexto.writeJPEGRepresentation(
    of: final, to: destino.appendingPathComponent(nombre), colorSpace: srgb,
    options: [CIImageRepresentationOption(rawValue: kCGImageDestinationLossyCompressionQuality as String): 0.93])
}

try FileManager.default.createDirectory(at: destino, withIntermediateDirectories: true)
let archivos = try FileManager.default.contentsOfDirectory(at: origen, includingPropertiesForKeys: nil)
  .filter { $0.pathExtension == "jpg" && $0.lastPathComponent != "logo.jpg" }
for archivo in archivos { try autoreleasepool { try aumentar(archivo) } }
print("Listas:", archivos.count)
