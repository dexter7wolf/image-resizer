---
name: WordPress OOP Architecture
description: Enforce enterprise-grade OOP patterns for WordPress plugin development with PSR-12 compliance
---
# Trigger (When to activate)
- Creating new PHP class files
- Refactoring procedural code
- Implementing plugin features
- Code review requests

# Context Required
- `.antigravity/rules.md`
- WordPress Codex API reference
- PSR-12 standard specification

# Execution Steps
1. **Namespace Declaration**: `namespace BatchImageResizer\{Module}` at file top
2. **Class Structure**:
   ```php
   declare(strict_types=1);
   
   namespace BatchImageResizer\Controllers;
   
   use BatchImageResizer\Interfaces\ControllerInterface;
   
   final class ImageController implements ControllerInterface
   {
       private const ALLOWED_FORMATS = ['jpg', 'png', 'webp'];
       
       public function __construct(
           private readonly ImageProcessor $processor,
           private readonly SecurityValidator $validator
       ) {}
   }
   ```
3. **Dependency Injection**: Use constructor injection, NO direct instantiation
4. **Action/Filter Registration**: Centralize in `Hooks\HookManager` class
5. **File Organization**:
   - `/src/Controllers/` - MVC controllers
   - `/src/Models/` - Data models
   - `/src/Services/` - Business logic
   - `/src/Hooks/` - WordPress hooks
   - `/src/Api/` - REST endpoints
6. **PHPStan Integration**: `phpstan analyse --level=8 src/`

# Validation Criteria
- Zero procedural code outside bootstrap file
- All classes follow single responsibility principle
- 100% type declarations (params + returns)
- PHPStan level 8 passes without errors