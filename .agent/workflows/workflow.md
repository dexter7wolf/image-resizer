```markdown
# .agent/workflows/batch-image-resizer-workflows.md

## WORKFLOW-001: Plugin Architecture Setup

### Trigger
- New plugin initialization
- Major architecture refactoring

### Steps
1. **Scaffold Core Structure**
   ```bash
   mkdir -p includes/{Core,Models,Controllers,Services,API,Interfaces}
   mkdir -p assets/{css,js,images}
   mkdir -p templates/{admin,public,partials}
   mkdir -p tests/{unit,integration}
   ```

2. **Generate Autoloader**
   ```php
   // includes/Autoloader.php
   namespace BatchImageResizer;
   spl_autoload_register(function ($class) {
       $prefix = 'BatchImageResizer\\';
       if (strpos($class, $prefix) !== 0) return;
       $file = plugin_dir_path(__DIR__) . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
       if (file_exists($file)) require $file;
   });
   ```

3. **Bootstrap Plugin Core**
   ```php
   // includes/Core/Plugin.php
   namespace BatchImageResizer\Core;
   final class Plugin {
       private static ?self $instance = null;
       private Container $container;
       
       public static function getInstance(): self {
           if (null === self::$instance) {
               self::$instance = new self();
           }
           return self::$instance;
       }
       
       private function __construct() {
           $this->container = new Container();
           $this->registerServices();
           $this->registerHooks();
       }
   }
   ```

4. **Setup PHPStan**
   ```yaml
   # phpstan.neon
   parameters:
       level: 8
       paths:
           - includes/
       excludePaths:
           - includes/vendor/
       scanFiles:
           - %currentWorkingDirectory%/wordpress-stubs.php
   ```

5. **Verify Architecture**
   ```bash
   vendor/bin/phpstan analyse
   wp plugin activate batch-image-resizer --debug
   ```

### Rollback
```bash
git reset --hard HEAD~1
wp plugin deactivate batch-image-resizer
rm -rf includes/ assets/ templates/ tests/
```

---

## WORKFLOW-002: REST API Endpoint Creation

### Trigger
- New API endpoint requirement
- Frontend-backend communication setup

### Steps
1. **Create Route Controller**
   ```php
   // includes/API/ImageProcessingController.php
   namespace BatchImageResizer\API;
   use WP_REST_Request;
   use WP_REST_Response;
   
   class ImageProcessingController {
       private ImageService $imageService;
       
       public function registerRoutes(): void {
           register_rest_route('batch-resizer/v1', '/process', [
               'methods' => 'POST',
               'callback' => [$this, 'processImages'],
               'permission_callback' => [$this, 'checkPermissions'],
               'args' => $this->getEndpointArgs(),
           ]);
       }
       
       public function processImages(WP_REST_Request $request): WP_REST_Response {
           $validated = $this->validateRequest($request);
           if (is_wp_error($validated)) {
               return new WP_REST_Response($validated, 400);
           }
           
           $nonce = $request->get_header('X-WP-Nonce');
           if (!wp_verify_nonce($nonce, 'wp_rest')) {
               return new WP_REST_Response(['error' => 'Invalid nonce'], 403);
           }
           
           return new WP_REST_Response($this->imageService->processBatch($validated), 200);
       }
   }
   ```

2. **Register with Core**
   ```php
   // includes/Core/RESTManager.php
   add_action('rest_api_init', [$controller, 'registerRoutes']);
   ```

3. **Add Frontend Integration**
   ```javascript
   // assets/js/api-client.js
   class BatchResizerAPI {
       constructor() {
           this.apiUrl = `${wpApiSettings.root}batch-resizer/v1`;
           this.nonce = wpApiSettings.nonce;
       }
       
       async processImages(images, options) {
           const response = await fetch(`${this.apiUrl}/process`, {
               method: 'POST',
               headers: {
                   'Content-Type': 'application/json',
                   'X-WP-Nonce': this.nonce
               },
               body: JSON.stringify({ images, options })
           });
           
           if (!response.ok) throw new Error(`HTTP ${response.status}`);
           return response.json();
       }
   }
   ```

4. **Test Endpoint**
   ```bash
   curl -X POST https://site.test/wp-json/batch-resizer/v1/process \
        -H "X-WP-Nonce: $(wp eval 'echo wp_create_nonce("wp_rest");')" \
        -H "Content-Type: application/json" \
        -d '{"images": [], "options": {}}'
   ```

### Rollback
```bash
wp eval "unregister_rest_route('batch-resizer/v1', '/process');"
git checkout -- includes/API/ assets/js/api-client.js
```

---

## WORKFLOW-003: Image Processing Pipeline

### Trigger
- Image upload batch received
- Processing configuration changed

### Steps
1. **Initialize Processing Service**
   ```php
   // includes/Services/ImageProcessor.php
   namespace BatchImageResizer\Services;
   
   class ImageProcessor {
       private array $allowedFormats = ['jpg', 'jpeg', 'png', 'webp'];
       private int $jpegQuality = 85;
       private int $webpQuality = 80;
       private int $maxFileSize;
       private array $targetDimensions;
       
       public function processBatch(array $images, array $options): array {
           $this->validateOptions($options);
           $results = [];
           
           foreach ($images as $image) {
               try {
                   $results[] = $this->processImage($image);
               } catch (\Exception $e) {
                   $results[] = ['error' => $e->getMessage(), 'file' => $image['name']];
               }
           }
           
           return $results;
       }
       
       private function processImage(array $imageData): array {
           $path = $this->sanitizePath($imageData['path']);
           if (!$this->isValidImage($path)) {
               throw new \InvalidArgumentException('Invalid image file');
           }
           
           $editor = wp_get_image_editor($path);
           if (is_wp_error($editor)) {
               throw new \RuntimeException($editor->get_error_message());
           }
           
           // Smart crop & resize
           $editor->resize($this->targetDimensions['width'], $this->targetDimensions['height'], true);
           
           // Quality optimization loop
           $quality = $this->getQualityForFormat($this->targetFormat);
           while ($this->getFileSize($tempPath) > $this->maxFileSize && $quality > 20) {
               $quality -= 5;
               $editor->set_quality($quality);
               $editor->save($tempPath, $this->targetFormat);
           }
           
           return ['status' => 'success', 'path' => $tempPath, 'size' => filesize($tempPath)];
       }
   }
   ```

2. **Add AI-Powered Smart Crop**
   ```php
   // includes/Services/SmartCropper.php
   namespace BatchImageResizer\Services;
   
   class SmartCropper {
       public function detectFocalPoint(string $imagePath): array {
           // Edge detection algorithm
           $image = imagecreatefromstring(file_get_contents($imagePath));
           $width = imagesx($image);
           $height = imagesy($image);
           
           // Simplified saliency detection
           $saliencyMap = $this->generateSaliencyMap($image, $width, $height);
           return $this->findOptimalCropArea($saliencyMap, $width, $height);
       }
   }
   ```

3. **Implement Upscaling Service**
   ```php
   // includes/Services/ImageUpscaler.php
   namespace BatchImageResizer\Services;
   
   class ImageUpscaler {
       public function upscale(string $path, int $targetWidth, int $targetHeight): string {
           $image = imagecreatefromstring(file_get_contents($path));
           $current = [imagesx($image), imagesy($image)];
           
           if ($current[0] >= $targetWidth && $current[1] >= $targetHeight) {
               return $path; // No upscaling needed
           }
           
           // Lanczos resampling for quality preservation
           $upscaled = imagecreatetruecolor($targetWidth, $targetHeight);
           imagecopyresampled(
               $upscaled, $image, 0, 0, 0, 0,
               $targetWidth, $targetHeight, $current[0], $current[1]
           );
           
           $outputPath = $this->generateOutputPath($path);
           imagepng($upscaled, $outputPath);
           
           return $outputPath;
       }
   }
   ```

4. **Test Pipeline**
   ```php
   // tests/integration/ImageProcessingTest.php
   class ImageProcessingTest extends WP_UnitTestCase {
       public function test_batch_processing_maintains_quality() {
           $processor = new ImageProcessor();
           $testImages = $this->getTestImages();
           
           $results = $processor->processBatch($testImages, [
               'format' => 'webp',
               'maxSize' => 200000, // 200KB
               'dimensions' => ['width' => 1200, 'height' => 800]
           ]);
           
           foreach ($results as $result) {
               $this->assertEquals('success', $result['status']);
               $this->assertLessThan(200000, $result['size']);
           }
       }
   }
   ```

### Rollback
```bash
wp transient delete --all
rm -rf wp-content/uploads/batch-resizer/temp/*
git checkout -- includes/Services/
```

---

## WORKFLOW-004: Security Audit & Hardening

### Trigger
- Pre-release security check
- Vulnerability report
- Monthly security review

### Steps
1. **Run Security Scanner**
   ```bash
   # PHPCS with WordPress Security standards
   vendor/bin/phpcs --standard=WordPress-Security includes/
   
   # PHPStan security rules
   vendor/bin/phpstan analyse --level=max --configuration=phpstan-security.neon
   ```

2. **Audit Input Sanitization**
   ```php
   // includes/Security/InputSanitizer.php
   namespace BatchImageResizer\Security;
   
   class InputSanitizer {
       public static function sanitizeImageOptions(array $raw): array {
           return [
               'format' => in_array($raw['format'], ['jpg', 'png', 'webp']) ? $raw['format'] : 'jpg',
               'maxSize' => absint($raw['maxSize'] ?? 1048576),
               'width' => absint($raw['width'] ?? 1920),
               'height' => absint($raw['height'] ?? 1080),
               'quality' => min(100, max(0, absint($raw['quality'] ?? 85))),
           ];
       }
       
       public static function sanitizePath(string $path): string {
           $path = wp_normalize_path($path);
           $uploads = wp_upload_dir();
           
           if (strpos($path, $uploads['basedir']) !== 0) {
               throw new \SecurityException('Path traversal attempt detected');
           }
           
           return $path;
       }
   }
   ```

3. **Verify Nonce Implementation**
   ```php
   // Audit all AJAX/REST endpoints
   grep -r "wp_verify_nonce\|check_ajax_referer\|check_admin_referer" includes/
   
   // Ensure every form has nonce field
   grep -r "<form" templates/ | xargs -I {} grep -l "wp_nonce_field" {}
   ```

4. **Capability Checks Audit**
   ```php
   // includes/Security/CapabilityManager.php
   class CapabilityManager {
       const PROCESS_IMAGES = 'batch_resize_process';
       const MANAGE_SETTINGS = 'batch_resize_settings';
       
       public static function registerCapabilities(): void {
           $admin = get_role('administrator');
           $admin->add_cap(self::PROCESS_IMAGES);
           $admin->add_cap(self::MANAGE_SETTINGS);
           
           $editor = get_role('editor');
           $editor->add_cap(self::PROCESS_IMAGES);
       }
       
       public static function currentUserCan(string $capability): bool {
           return current_user_can($capability);
       }
   }
   ```

5. **Generate Security Report**
   ```bash
   # Output security audit report
   echo "# Security Audit Report - $(date)" > SECURITY_AUDIT.md
   echo "## Sanitization Coverage" >> SECURITY_AUDIT.md
   grep -r "sanitize_\|esc_\|wp_kses" includes/ | wc -l >> SECURITY_AUDIT.md
   
   echo "## Nonce Coverage" >> SECURITY_AUDIT.md
   grep -r "wp_verify_nonce\|check_" includes/ | wc -l >> SECURITY_AUDIT.md
   
   echo "## SQL Injection Prevention" >> SECURITY_AUDIT.md
   grep -r "\$wpdb->prepare" includes/ | wc -l >> SECURITY_AUDIT.md
   ```

### Rollback
```bash
git checkout -- includes/Security/
rm SECURITY_AUDIT.md
```
```