import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export async function detectSubject(base64Image: string) {
    if (!genAI) return null;

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = "Identify the main subject in this image. Return ONLY the bounding box coordinates in the format [ymin, xmin, ymax, xmax] where values are 0-1000. Do not include any other text.";

        const imagePart = {
            inlineData: {
                data: base64Image.split(",")[1],
                mimeType: "image/jpeg",
            },
        };

        const result = await model.generateContent([prompt, imagePart]);
        const text = result.response.text().trim();

        // Parse [ymin, xmin, ymax, xmax]
        const match = text.match(/\[(\d+),\s*(\d+),\s*(\d+),\s*(\d+)\]/);
        if (match) {
            return {
                ymin: parseInt(match[1]),
                xmin: parseInt(match[2]),
                ymax: parseInt(match[3]),
                xmax: parseInt(match[4]),
            };
        }
    } catch (error) {
        console.error("Gemini subject detection failed:", error);
    }
    return null;
}
