import AppKit
let root=ProcessInfo.processInfo.environment["w"]!
func col(_ n:Int)->NSColor { NSColor(srgbRed:CGFloat(n>>16)/255,green:CGFloat((n>>8)&255)/255,blue:CGFloat(n&255)/255,alpha:1) }
for k in [1,2] {
 let b=NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:680*k,pixelsHigh:326*k,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
 b.size=NSSize(width:680,height:326)
 NSGraphicsContext.saveGraphicsState()
 NSGraphicsContext.current=NSGraphicsContext(bitmapImageRep:b)
 let full=NSRect(x:0,y:0,width:680,height:326)
 NSGradient(colors:[col(0xfffbe7),col(0xf7f9fe),col(0xefeffc)])!.draw(in:full,angle:-64)
 func label(_ text:String,_ y:CGFloat,_ size:CGFloat,_ weight:NSFont.Weight,_ color:Int){
 let attr:[NSAttributedString.Key:Any]=[.font:NSFont.systemFont(ofSize:size,weight:weight),.foregroundColor:col(color)]
 let s=(text as NSString).size(withAttributes:attr)
 (text as NSString).draw(at:NSPoint(x:round((680-s.width)/2),y:326-y-s.height/2),withAttributes:attr)
 }
 for (i,c) in [0xe7d958,0xf6b7c3,0x4b5876,0xc8cbd4].enumerated(){
  col(c).setFill()
  NSBezierPath(roundedRect:NSRect(x:293+i*25,y:286,width:19,height:9),xRadius:5,yRadius:5).fill()
 }
 label("把小柚拖到「应用程序」",73,26,.semibold,0x181926)
 label("适用于 Apple 芯片 Mac",108,14,.regular,0x666974)
 let arrow=NSBezierPath()
 arrow.lineWidth=4;arrow.lineCapStyle = .round;arrow.lineJoinStyle = .round
 arrow.move(to:.init(x:310,y:130));arrow.line(to:.init(x:370,y:130))
 arrow.move(to:.init(x:354,y:146));arrow.line(to:.init(x:370,y:130));arrow.line(to:.init(x:354,y:114))
 col(0x555a6b).setStroke();arrow.stroke()
 label("复制完成后，请从「应用程序」中打开小柚",295,13,.regular,0x666974)
 NSGraphicsContext.restoreGraphicsState()
 try b.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:root+(k==1 ? "/bg.png":"/bg@2x.png")))
}
