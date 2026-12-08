import Cocoa
import CoreGraphics

let srcPath = "/Users/rohitsukale/.gemini/antigravity-ide/brain/9729b407-a4c5-4fef-a150-85e36844233d/.user_uploaded/media_1787772308678.jpg"
guard let image = NSImage(contentsOfFile: srcPath),
      let cgImage = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
    print("Failed to load image")
    exit(1)
}

let w = cgImage.width
let h = cgImage.height
let cropX = Int(Double(w) * 0.40)
let cropW = w - cropX
let cropH = h

let cropRect = CGRect(x: cropX, y: 0, width: cropW, height: cropH)
guard let cropped = cgImage.cropping(to: cropRect) else {
    print("Failed to crop")
    exit(1)
}

let colorSpace = CGColorSpaceCreateDeviceRGB()
guard let context = CGContext(data: nil, width: cropW, height: cropH, bitsPerComponent: 8, bytesPerRow: cropW * 4, space: colorSpace, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else {
    print("Failed to create context")
    exit(1)
}

context.draw(cropped, in: CGRect(x: 0, y: 0, width: cropW, height: cropH))

guard let pixelData = context.data else {
    print("Failed to get pixel data")
    exit(1)
}

let ptr = pixelData.bindMemory(to: UInt8.self, capacity: cropW * cropH * 4)
let fadeWidth = Int(Double(cropW) * 0.38)

for y in 0..<cropH {
    for x in 0..<fadeWidth {
        let index = (y * cropW + x) * 4
        let factor = pow(Double(x) / Double(fadeWidth), 1.8)
        let alpha = Double(ptr[index + 3]) * factor
        ptr[index] = UInt8(Double(ptr[index]) * factor)
        ptr[index + 1] = UInt8(Double(ptr[index + 1]) * factor)
        ptr[index + 2] = UInt8(Double(ptr[index + 2]) * factor)
        ptr[index + 3] = UInt8(min(255.0, max(0.0, alpha)))
    }
}

guard let outputCg = context.makeImage() else {
    print("Failed to make output image")
    exit(1)
}

let outUrl = URL(fileURLWithPath: "/Users/rohitsukale/TY SYLLABUS/Solaraith AI/public/images/hero/hero-robot.png")
guard let dest = CGImageDestinationCreateWithURL(outUrl as CFURL, "public.png" as CFString, 1, nil) else {
    print("Failed destination")
    exit(1)
}

CGImageDestinationAddImage(dest, outputCg, nil)
CGImageDestinationFinalize(dest)
print("Saved hero-robot.png successfully! Dimensions: \(cropW)x\(cropH)")
