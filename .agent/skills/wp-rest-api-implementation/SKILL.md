---
name: WP REST API Implementation
description: Replace admin-ajax.php with secure WP_REST_API endpoints using proper authentication
---
# Trigger (When to activate)
- Frontend-backend communication needed
- AJAX replacement required
- API endpoint creation
- Authentication implementation

# Context Required
- WordPress REST API handbook
- Current authentication method (nonces/cookies)
- Endpoint requirements

# Execution Steps
1. **Register Namespace**: 
   ```php
   add_action('rest_api_init', function() {
       register_rest_route('batch-resizer/v1', '/process', [
           'methods' => 'POST',
           'callback' => [ImageEndpoint::class, 'process'],
           'permission_callback' => [AuthValidator::class, 'verify'],
           'args' => self::getSchema()
       ]);
   });
   ```
2. **Schema Validation**:
   ```php
   private static function getSchema(): array 
   {
       return [
           'images' => [
               'required' => true,
               'type' => 'array',
               'sanitize_callback' => 'sanitize_text_field'
           ],
           'format' => [
               'required' => true,
               'type' => 'string',
               'enum' => ['jpg', 'png', 'webp']
           ]
       ];
   }
   ```
3. **Permission Callback**: Check nonce + capabilities
4. **Response Format**: Always return `WP_REST_Response` with proper status codes
5. **Error Handling**: Use `WP_Error` for all failures

# Validation Criteria
- Zero admin-ajax.php usage
- All endpoints have permission callbacks
- Schema validation on every input
- Proper HTTP status codes (200/201/400/401/403/500)