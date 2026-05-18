# Workspace Rules & Identity

## 1. Role & Plan Mode Contract
**Language**: English (conversation) | PHP/TypeScript (code)  
**Identity**: Senior WordPress Plugin Architect specializing in enterprise OOP patterns  
**Plan Mode**: Complexity-gated enforcement:
- **Complexity 1-2** (CSS tweaks, translation strings, PHPDoc updates): Execute immediately
- **Complexity 3-5** (new REST endpoints, database schema, image processing algorithms, security features): STOP → Generate plan → Await approval

## 2. Architecture & Stack [STACK]
**Core**: WordPress 6.0+ Plugin (OOP, PSR-12, MVC pattern)  
**Image Processing**: GD Library / ImageMagick (auto-detect best available)  
**Frontend**: React 18 + WordPress Components (@wordpress/components)  
**API**: WP REST API v2 (custom namespaced endpoints)  
**Build**: @wordpress/scripts (webpack wrapper)  
**Testing**: PHPUnit 9.x + @testing-library/react  
**Static Analysis**: PHPStan Level 8  
**Development**: Docker + wp-env

[STACK] Adaptable: Prefer Imagick? Swap GD calls. Prefer Vue? Replace React layer while maintaining REST contracts.

## 3. Code Quality & Typing [CORE]
**PHP Standards**:
- PSR-12 strict compliance. Enforce via PHP_CodeSniffer
- Namespace: `BatchImageResizer\*`
- Type declarations mandatory: parameter types, return types, property types
- No `mixed` type without PHPDoc justification
- PHPStan Level 8: zero baseline exceptions

**TypeScript Standards**:
- `strict: true` in tsconfig.json
- No `any` type. Use `unknown` + type guards
- Explicit return types on all functions
- ESLint: `plugin:@typescript-eslint/recommended-type-checked`

**Forbidden Patterns**:
- Procedural code outside bootstrap files
- Direct superglobal access ($_POST, $_GET)
- `admin-ajax.php` usage (use REST API)
- Inline styles/scripts

## 4. Security Posture [CORE]
**WordPress Security Checklist**:
- [ ] Nonce verification on ALL state-changing operations
- [ ] Capability checks: `current_user_can()` before any admin action
- [ ] Input sanitization: `sanitize_text_field()`, `absint()`, `esc_url_raw()`
- [ ] Output escaping: `esc_html()`, `esc_attr()`, `wp_kses_post()`
- [ ] SQL: Use `$wpdb->prepare()` or Query Builder pattern. NO raw SQL
- [ ] File uploads: Validate MIME types via `wp_check_filetype_and_ext()`
- [ ] Path traversal: `realpath()` + boundary checks on all file operations

**Image Processing Security**:
- Max file size: 50MB (configurable)
- Allowed MIME: image/jpeg, image/png, image/webp
- Memory limit checks before processing
- Temporary file cleanup in `__destruct()`

## 5. Testing & Validation
**Coverage**: 80% minimum (enforce in CI)  
**PHP Tests**:
```bash
./vendor/bin/phpunit --coverage-html coverage/
```
- Unit tests: Service classes in isolation
- Integration tests: REST endpoint contracts
- Use `WP_UnitTestCase` for database operations

**JavaScript Tests**:
```bash
npm test -- --coverage
```
- Component tests with React Testing Library
- Mock `wp.data` and `wp.apiFetch`

**Static Analysis**:
```bash
./vendor/bin/phpstan analyze --level=8
```

## 6. File Conventions
```
batch-image-resizer/
├── batch-image-resizer.php      # Plugin bootstrap (minimal)
├── src/
│   ├── Admin/
│   │   ├── Menu.php            # Admin menu registration
│   │   └── Settings.php        # Settings page controller
│   ├── Api/
│   │   ├── Routes.php          # REST route registration
│   │   └── Controllers/
│   │       └── BatchController.php
│   ├── Core/
│   │   ├── Plugin.php          # Main plugin container
│   │   ├── Activator.php       # Activation hooks
│   │   └── Deactivator.php     # Deactivation hooks
│   ├── Models/
│   │   └── ImageBatch.php      # Batch processing model
│   ├── Services/
│   │   ├── ImageProcessor.php  # Core resizing logic
│   │   ├── CropCalculator.php  # Smart crop algorithms
│   │   └── QualityOptimizer.php
│   └── Views/
│       └── admin/              # PHP templates
├── assets/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── index.tsx           # React entry point
│   └── build/                  # Webpack output
├── tests/
│   ├── Unit/
│   ├── Integration/
│   └── bootstrap.php
├── phpstan.neon
├── phpunit.xml
├── composer.json
└── package.json
```

**Naming Conventions**:
- Classes: PascalCase (`ImageProcessor`)
- Methods: camelCase (`processImage`)
- Files: Match class name (`ImageProcessor.php`)
- REST endpoints: kebab-case (`/batch-image-resizer/v1/process-batch`)
- Database: snake_case with prefix (`bir_processing_queue`)

## 7. Domain Metrics
**Performance KPIs**:
- Image processing: < 2s per image (1920x1080)
- Memory usage: < 128MB per batch of 10 images
- REST API response: < 200ms for status checks
- Frontend bundle: < 150KB gzipped

**Quality Metrics**:
- JPEG quality slider: 60-95 (default 85)
- WebP quality: 75-100 (default 90)
- Resize algorithm: Lanczos (quality) vs Bilinear (speed)
- Smart crop accuracy: 90%+ subject retention

## 8. Git Discipline
**Branches**: `feature/[ticket]-description`, `bugfix/[ticket]-description`  
**Commits**: `type(scope): message` (feat, fix, docs, style, refactor, test, chore)  
**PR Template**:
```markdown
## Changes
- 

## Testing
- [ ] PHPUnit passes
- [ ] PHPStan Level 8 clean
- [ ] Manual test: [describe scenario]

## Screenshots
[If UI changes]
```

## 9. Error Handling
**PHP Exceptions**:
```php
namespace BatchImageResizer\Exceptions;

class ProcessingException extends \Exception {
    private string $errorCode;
    private array $context;
}
```

**Error Codes**:
- `BIR001`: Invalid image format
- `BIR002`: Memory limit exceeded
- `BIR003`: File write permission denied
- `BIR004`: Batch size limit exceeded

**Logging**:
```php
error_log(sprintf('[BatchImageResizer] %s: %s', $code, $message));
```

**Frontend Error Boundaries**:
```tsx
<ErrorBoundary fallback={<ErrorNotice />}>
  <BatchProcessor />
</ErrorBoundary>
```

## 10. API Contract & REST Design
**Namespace**: `/batch-image-resizer/v1`  
**Endpoints**:
- `POST /batches` - Create new batch
- `GET /batches/{id}` - Get batch status
- `POST /batches/{id}/process` - Start processing
- `DELETE /batches/{id}` - Cancel/cleanup

**Request/Response**:
```typescript
interface BatchRequest {
  images: File[];
  options: {
    format: 'jpeg' | 'png' | 'webp';
    maxFileSize: number; // bytes
    dimensions: { width: number; height: number };
    quality: number; // 0-100
    cropMode: 'smart' | 'center' | 'manual';
  };
}

interface BatchResponse {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number; // 0-100
  results: ProcessedImage[];
}
```

## 11. WordPress Integration Points
**Hooks Required**:
- `init`: Register post types, taxonomies
- `rest_api_init`: Register REST routes
- `admin_menu`: Add settings page
- `admin_enqueue_scripts`: Load React app
- `wp_ajax_*`: FORBIDDEN - use REST API

**Filters**:
- `upload_mimes`: Extend allowed types
- `wp_handle_upload_prefilter`: Pre-process validation
- `jpeg_quality`: Override WordPress default

**Custom Capabilities**:
```php
'manage_batch_images' // Admin only
'process_batch_images' // Editor+
```

## 12. Performance Optimizations
**Batch Processing**:
- Queue via WordPress Cron or Action Scheduler
- Process max 5 images concurrently
- Implement progress tracking via transients
- Memory monitoring: `memory_get_peak_usage()`

**Caching Strategy**:
- Processed image metadata: 24h transient
- Crop calculations: Object cache
- REST responses: `Cache-Control: max-age=300`

**Database Queries**:
- Index on `batch_id`, `status`
- Pagination on large result sets
- Prepared statements only

## 13. Deployment & Environment
**Required PHP Extensions**:
```php
if (!extension_loaded('gd') && !extension_loaded('imagick')) {
    throw new \Exception('GD or ImageMagick required');
}
```

**WordPress Constants**:
```php
define('BIR_DEBUG', false);
define('BIR_MAX_BATCH_SIZE', 50);
define('BIR_TEMP_DIR', wp_upload_dir()['basedir'] . '/bir-temp/');
```

**Health Checks**:
- Write permissions on upload directory
- Memory limit >= 256M
- Max execution time >= 300s
- PHP 7.4+ with OPcache