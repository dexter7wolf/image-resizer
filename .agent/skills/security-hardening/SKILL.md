---
name: Security Hardening
description: Implement WordPress security best practices with strict sanitization, escaping, and CSRF protection
---
# Trigger (When to activate)
- User input handling
- Database operations
- Output rendering
- File upload processing
- Nonce implementation

# Context Required
- WordPress Security Whitepaper
- OWASP Top 10
- Plugin security audit checklist

# Execution Steps
1. **Input Sanitization Layer**:
   ```php
   class SecurityValidator 
   {
       public function sanitizeImageData(array $raw): array 
       {
           return [
               'filename' => sanitize_file_name($raw['filename']),
               'format' => in_array($raw['format'], self::ALLOWED_FORMATS) 
                   ? $raw['format'] 
                   : 'jpg',
               'maxSize' => absint($raw['maxSize']),
               'resolution' => [
                   'width' => absint($raw['width']),
                   'height' => absint($raw['height'])
               ]
           ];
       }
   }
   ```
2. **Output Escaping**:
   - HTML: `esc_html()`, `esc_attr()`
   - URLs: `esc_url()`, `esc_url_raw()`
   - JavaScript: `esc_js()`, `wp_json_encode()`
3. **Nonce Implementation**:
   ```php
   // Generate
   wp_localize_script('batch-resizer', 'batchResizerApi', [
       'nonce' => wp_create_nonce('batch_resizer_action'),
       'endpoint' => rest_url('batch-resizer/v1/')
   ]);
   
   // Verify
   if (!wp_verify_nonce($_REQUEST['nonce'], 'batch_resizer_action')) {
       wp_die('Security check failed');
   }
   ```
4. **File Upload Security**:
   - Validate MIME types server-side
   - Check file extensions against whitelist
   - Store outside web root when possible
   - Generate unique filenames

# Validation Criteria
- Every variable escaped before output
- All inputs sanitized at entry point
- Nonces on all state-changing operations
- Zero direct SQL queries (use `$wpdb->prepare()`)