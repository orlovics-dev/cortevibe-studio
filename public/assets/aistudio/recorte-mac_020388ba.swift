// Editron · recorte-mac.swift — máscara da pessoa quadro a quadro com o Vision da Apple (usado pelo recorte.py).
// Uso: recorte-mac PASTA_JPG PASTA_PNG [rapido] — para cada .jpg grava um .png em tons de cinza (branco = pessoa).
import Foundation
import Vision
import AppKit
import CoreImage
let entrada = CommandLine.arguments[1], saida = CommandLine.arguments[2]
let nivel: VNGeneratePersonSegmentationRequest.QualityLevel = CommandLine.arguments.count > 3 && CommandLine.arguments[3] == "rapido" ? .balanced : .accurate
let arquivos = try FileManager.default.contentsOfDirectory(atPath: entrada).filter { $0.hasSuffix(".jpg") }.sorted()
let ctx = CIContext()
for f in arquivos {
    guard let img = NSImage(contentsOfFile: entrada + "/" + f), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { continue }
    let req = VNGeneratePersonSegmentationRequest()
    req.qualityLevel = nivel
    req.outputPixelFormat = kCVPixelFormatType_OneComponent8
    try VNImageRequestHandler(cgImage: cg, options: [:]).perform([req])
    guard let buf = req.results?.first?.pixelBuffer else { continue }
    var m = CIImage(cvPixelBuffer: buf)
    m = m.transformed(by: CGAffineTransform(scaleX: CGFloat(cg.width) / m.extent.width, y: CGFloat(cg.height) / m.extent.height))
    let url = URL(fileURLWithPath: saida + "/" + f.replacingOccurrences(of: ".jpg", with: ".png"))
    try ctx.writePNGRepresentation(of: m, to: url, format: .L8, colorSpace: CGColorSpaceCreateDeviceGray())
}
