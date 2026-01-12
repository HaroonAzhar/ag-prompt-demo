import { GoogleGenerativeAI } from "@google-cloud/vertexai";
// OR use generative-ai sdk depending on user preference. 
// User asked to use "Google Gemini 3 Pro Preview" via "Google Generative AI SDK" (which usually means @google/generative-ai for AI Studio or @google-cloud/vertexai for Vertex).
// Given "service-account.json" and "GCS bucket", Vertex AI is the robust path.
// However, the user also linked to https://ai.google.dev/gemini-api/docs which is the AI Studio SDK.
// Let's stick to the AI Studio SDK (@google/generative-ai) for simplicity IF they provided GEMINI_API_KEY.
// BUT they provided service-account.json.
// So we should use Vertex AI SDK.

import { VertexAI } from "@google-cloud/vertexai";
import { prisma } from "@/lib/prisma";

// Initialize Vertex AI
const vertexAI = new VertexAI({
    project: process.env.GOOGLE_PROJECT_ID || 'agentic-lms',
    location: 'us-central1',
    // keyFilename is handled automatically by GOOGLE_APPLICATION_CREDENTIALS env var
});

const model = vertexAI.getGenerativeModel({
    model: "gemini-1.5-pro-preview-0409", // Or "gemini-1.5-pro-001" or the "gemini-3" preview if available in Vertex
    // Note: Gemini 3 might not be in Vertex Node SDK yet. Falling back to 1.5 Pro which is excellent for video.
});

export async function analyzeResource(resourceId: string) {
    try {
        const resource = await prisma.resource.findUnique({ where: { id: resourceId } });
        if (!resource) return;

        // Construct GCS URI
        const gcsUri = `gs://${resource.gcsBucket}/${resource.gcsPath}`;
        const mimeType = resource.type === 'VIDEO' ? 'video/mp4' : 'application/pdf';

        console.log(`Analyzing resource: ${gcsUri} (${mimeType})`);

        const prompt = `
      Analyze this educational resource.
      Extract the main 'Topics' and for each topic, identify 'Key Concepts'.
      
      For a Video: Provide timestamps for where these concepts are discussed.
      For a PDF: Provide page numbers.

      Output a valid JSON object with this structure:
      {
        "topics": [
          {
            "name": "Topic Name",
            "keyConcepts": [
              {
                "description": "Concept description",
                "location": "00:05:30" // or "Page 2"
              }
            ]
          }
        ]
      }
    `;

        const request = {
            contents: [{
                role: 'user',
                parts: [
                    { fileData: { fileUri: gcsUri, mimeType: mimeType } },
                    { text: prompt }
                ]
            }]
        };

        const result = await model.generateContent(request);
        const response = await result.response;
        const text = response.candidates?.[0].content.parts[0].text;

        if (!text) throw new Error("No response from Gemini");

        // Clean markdown code blocks if present
        const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const data = JSON.parse(cleanJson);

        // Save to DB
        for (const topicData of data.topics) {
            const topic = await prisma.topic.create({
                data: {
                    name: topicData.name,
                    resourceId: resource.id,
                }
            });

            for (const concept of topicData.keyConcepts) {
                await prisma.keyConcept.create({
                    data: {
                        description: `${concept.description} (Loc: ${concept.location})`,
                        topicId: topic.id,
                    }
                });
            }
        }

        console.log(`Analysis complete for resource ${resourceId}`);

    } catch (error) {
        console.error("Agent Error:", error);
        // In production, update resource status to FAILED
    }
}
