---
name: Frontend Integration
description: Build responsive React UI with tRPC for real-time batch processing feedback
---
# Trigger (When to activate)
- UI component creation
- Frontend-backend integration
- Real-time progress updates
- User interaction handling

# Context Required
- Next.js 15 app structure
- tRPC router configuration
- Component design requirements

# Execution Steps
1. **tRPC Router Setup**:
   ```typescript
   export const imageRouter = router({
     processBatch: protectedProcedure
       .input(z.object({
         images: z.array(z.instanceof(File)),
         format: z.enum(['jpg', 'png', 'webp']),
         maxSize: z.number().min(1024),
         dimensions: z.object({
           width: z.number().positive(),
           height: z.number().positive()
         })
       }))
       .mutation(async ({ input, ctx }) => {
         // WordPress REST API call
         return processImages(input);
       })
   });
   ```
2. **Upload Component**:
   ```typescript
   'use client';
   
   export function BatchUploader() {
     const { mutate, isLoading } = api.image.processBatch.useMutation({
       onSuccess: (data) => toast.success(`Processed ${data.count} images`),
       onError: (err) => toast.error(err.message)
     });
     
     return (
       <DropZone 
         onDrop={(files) => mutate({ files, ...settings })}
         accept={{ 'image/*': ['.jpg', '.png', '.webp'] }}
         maxFiles={50}
       />
     );
   }
   ```
3. **Progress Tracking**: Use SSE or WebSocket for real-time updates
4. **Error Boundaries**: Wrap components for graceful failure
5. **Optimistic Updates**: Show preview while processing

# Validation Criteria
- Zero page reloads during operation
- Real-time progress indicators
- Graceful error handling with retry
- Responsive design (mobile-first)
- Accessible (WCAG 2.1 AA compliant)