// rostos-mac.swift (Editron 4.0, usado pelo rostos.py e pelo podcast.py; só macOS) — para cada JPG da pasta: todos os rostos,
// do maior para o menor, como "centro x,centro y,olhos y,topo,largura" em px da imagem (Vision da Apple). Sem rosto: "-".
import Foundation
import Vision
import AppKit
let dir = CommandLine.arguments[1]
let files = try FileManager.default.contentsOfDirectory(atPath: dir).filter { $0.hasSuffix(".jpg") }.sorted()
for f in files {
    guard let img = NSImage(contentsOfFile: dir + "/" + f), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { continue }
    let W = Double(cg.width), H = Double(cg.height)
    let req = VNDetectFaceLandmarksRequest()
    try? VNImageRequestHandler(cgImage: cg, options: [:]).perform([req])
    var partes: [String] = []
    for face in (req.results ?? []).sorted(by: { $0.boundingBox.width > $1.boundingBox.width }) {
        let bb = face.boundingBox
        var eyesY = (1 - (bb.minY + bb.height * 0.62)) * H
        if let l = face.landmarks?.leftPupil?.normalizedPoints.first, let r = face.landmarks?.rightPupil?.normalizedPoints.first {
            eyesY = (1 - (bb.minY + Double(l.y) * bb.height + bb.minY + Double(r.y) * bb.height) / 2) * H
        }
        partes.append(String(format: "%.0f,%.0f,%.0f,%.0f,%.0f", bb.midX * W, (1 - bb.midY) * H, eyesY, (1 - bb.maxY) * H, bb.width * W))
    }
    print(f + " " + (partes.isEmpty ? "-" : partes.joined(separator: " ")))
}
