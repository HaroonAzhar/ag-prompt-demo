import { VertexAI } from "@google-cloud/vertexai";
import { prisma } from "@/lib/prisma";

// Initialize Vertex AI (Server Side Only)
const vertexAI = new VertexAI({
    project: process.env.GOOGLE_PROJECT_ID || 'agentic-lms',
    location: 'us-central1',
});

const model = vertexAI.getGenerativeModel({
    model: "gemini-1.5-pro-preview-0409",
});

export async function gradeSubmission(submissionId: string) {
    try {
        const submission = await prisma.submission.findUnique({
            where: { id: submissionId },
            include: { activity: { include: { class: { include: { resources: { include: { topics: { include: { keyConcepts: true } } } } } } } } }
        });

        if (!submission) return;

        console.log(`Knowledge Keeper Grading Submission: ${submission.id}`);

        // 1. Gather Context (Key Concepts from the Class Resources)
        // This is the "RAG" part - simplified for Hackathon (fetching all concepts for the class)
        const relevantConcepts = submission.activity.class.resources.flatMap(r =>
            r.topics.flatMap(t => t.keyConcepts.map(k => `${k.description}`))
        ).join("\n");

        // 2. Prepare Prompt
        const studentAnswers = submission.answers as any[]; // [{ questionText, answer }]

        // We'll grade all questions in one go for efficiency
        const prompt = `
            You are the 'Knowledge Keeper', an expert AI teaching assistant.
            
            CONTEXT (Key Concepts taught in class):
            ${relevantConcepts}

            TASK:
            Grade the following student submission. 
            For each question:
            1. Compare the answer to the context.
            2. Assign a score (0-10).
            3. Provide feedback.
            4. Identify any "Weak Topics" if the score is low.

            STUDENT SUBMISSION:
            ${JSON.stringify(studentAnswers, null, 2)}

            OUTPUT JSON in this format:
            {
                "overallScore": number, // Average of all scores
                "feedback": "Overall summary feedback",
                "questionDetails": [
                    { "questionId": number, "score": number, "feedback": "string" }
                ],
                "weakTopics": ["string"]
            }
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.candidates?.[0].content.parts[0].text;

        if (!text) throw new Error("No response from Gemini");

        const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const gradeData = JSON.parse(cleanJson);

        // 3. Save Grade Report
        await prisma.gradeReport.create({
            data: {
                submissionId: submission.id,
                score: gradeData.overallScore,
                feedback: gradeData.feedback, // Storing summary feedback
                status: 'GRADED',
            }
        });

        // Update submission status
        await prisma.submission.update({
            where: { id: submission.id },
            data: { status: 'GRADED' }
        });

        console.log("Grading Complete", gradeData);

    } catch (e) {
        console.error("Grading Agent Error:", e);
    }
}
