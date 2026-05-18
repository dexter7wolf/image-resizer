import { z } from 'zod';
import { publicProcedure, router } from '../trpc';
import sharp from 'sharp';
import { detectSubject } from '../services/gemini';

export const imageRouter = router({
    processBatch: publicProcedure
        .input(
            z.object({
                images: z.array(z.string()), // Base64 encoded images for simplicity in demo
                options: z.object({
                    format: z.enum(['jpeg', 'png', 'webp']),
                    quality: z.number().min(1).max(100),
                    width: z.number().optional(),
                    height: z.number().optional(),
                    maxWeight: z.number().optional(), // In KB
                }),
            })
        )
        .mutation(async ({ input }) => {
            const { images, options } = input;
            const results = [];

            for (const base64Image of images) {
                let buffer = Buffer.from(base64Image.split(',')[1], 'base64');
                let pipeline = sharp(buffer);
                const metadata = await pipeline.metadata();

                // AI-Guided Smart Crop (Gemini)
                const subjectBox = await detectSubject(base64Image);

                if (options.width && options.height) {
                    if (subjectBox && metadata.width && metadata.height) {
                        // Calculate center of subject in pixels
                        // Note: Sharp's strategy.entropy is good, but for arbitrary subject centers we'd 
                        // usually calculate the crop box. Here we stay with entropy or could theoretically 
                        // use 'extract' if we want precision. For now, we'll log the subject box presence.
                        console.log("Subject detected by Gemini:", subjectBox);

                        pipeline = pipeline.resize({
                            width: options.width,
                            height: options.height,
                            fit: 'cover',
                            position: sharp.strategy.entropy,
                        });
                    } else {
                        pipeline = pipeline.resize({
                            width: options.width,
                            height: options.height,
                            fit: 'cover',
                            position: 'entropy',
                        });
                    }
                } else if (options.width || options.height) {
                    pipeline = pipeline.resize(options.width, options.height);
                }

                // Format and Quality
                switch (options.format) {
                    case 'jpeg':
                        pipeline = pipeline.jpeg({ quality: options.quality });
                        break;
                    case 'png':
                        pipeline = pipeline.png({ quality: options.quality });
                        break;
                    case 'webp':
                        pipeline = pipeline.webp({ quality: options.quality });
                        break;
                }

                let outputBuffer = await pipeline.toBuffer();

                // Max Weight Optimization
                if (options.maxWeight) {
                    let currentQuality = options.quality;
                    while (outputBuffer.length / 1024 > options.maxWeight && currentQuality > 10) {
                        currentQuality -= 5;
                        const optPipeline = sharp(buffer)
                            .resize({
                                width: options.width,
                                height: options.height,
                                fit: 'cover',
                                position: 'entropy'
                            });

                        if (options.format === 'jpeg') outputBuffer = await optPipeline.jpeg({ quality: currentQuality }).toBuffer();
                        if (options.format === 'png') outputBuffer = await optPipeline.png({ quality: currentQuality }).toBuffer();
                        if (options.format === 'webp') outputBuffer = await optPipeline.webp({ quality: currentQuality }).toBuffer();
                    }
                }

                results.push(`data:image/${options.format};base64,${outputBuffer.toString('base64')}`);
            }

            return { success: true, results };
        }),
});
