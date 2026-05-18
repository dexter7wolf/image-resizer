---
name: Image Processing Pipeline
description: Implement smart image cropping, resizing, and format conversion with quality optimization
---
# Trigger (When to activate)
- Batch upload initiated
- Image processing request
- Format conversion needed
- Resolution upscaling required

# Context Required
- GD/ImageMagick availability
- Server memory limits
- Supported formats specification

# Execution Steps
1. **Processor Architecture**:
   ```php
   interface ImageProcessorInterface 
   {
       public function setTargetFormat(string $format): self;
       public function setMaxFileSize(int $bytes): self;
       public function setDimensions(int $width, int $height): self;
       public function process(string $sourcePath): ProcessResult;
   }
   ```
2. **Smart Crop Algorithm**:
   - Detect focal points using edge detection
   - Calculate optimal crop box for target aspect ratio
   - Preserve maximum visual information
3. **Quality Optimization Loop**:
   ```php
   private function optimizeQuality(string $path, int $targetSize): void 
   {
       $quality = 90;
       while (filesize($path) > $targetSize && $quality > 60) {
           $this->recompress($path, $quality -= 5);
       }
   }
   ```
4. **Upscaling Strategy**:
   - Use Lanczos interpolation for quality
   - Limit to 2x original resolution
   - Apply subtle sharpening post-resize
5. **Memory Management**:
   ```php
   ini_set('memory_limit', '256M');
   // Process in chunks for large batches
   array_chunk($images, 10, true);
   ```

# Validation Criteria
- All formats maintain 72 DPI for web
- Output dimensions match exactly as specified
- File size under target threshold
- No quality degradation on upscale < 2x
- Memory usage stays within limits