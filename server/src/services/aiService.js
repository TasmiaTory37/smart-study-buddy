import { GoogleGenAI } from "@google/genai";
import env from "../config/env.js";

function getGeminiClient() {
  if (!env.geminiApiKey || !env.geminiApiKey.trim()) {
    return null;
  }
  return new GoogleGenAI({ apiKey: env.geminiApiKey.trim() });
}

const FALLBACK_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-flash-latest",
  "gemini-3-flash-preview",
  "gemini-flash-lite-latest",
];

async function generateWithGemini(client, { contents, config }) {
  const candidates = [
    env.geminiModel,
    ...FALLBACK_MODELS.filter((m) => m !== env.geminiModel),
  ].filter(Boolean);

  let lastError = null;
  for (const model of candidates) {
    try {
      return await client.models.generateContent({
        model,
        contents,
        ...(config ? { config } : {}),
      });
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("All Gemini models failed");
}

function safeJsonParse(rawText) {
  if (!rawText) return null;
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

function extractSentences(text = "", limit = 6) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
  return sentences.slice(0, limit);
}

function buildFallbackSummary({ title, description, content, studyMode }) {
  const sentences = extractSentences(content, 5);
  const topic = title || "this topic";

  const modeIntro =
    studyMode === "exam"
      ? `Exam-focused breakdown for "${topic}". Prioritize definitions, core mechanisms, and likely test distinctions.`
      : studyMode === "viva"
        ? `Viva preparation guide for "${topic}". Focus on concise oral explanations and follow-up questions.`
        : `Clear study summary for "${topic}" to help you grasp the core ideas quickly.`;

  const overview =
    sentences.length > 0
      ? `${modeIntro} ${sentences.slice(0, 2).join(" ")}`
      : `${modeIntro} ${description ? `Context: ${description}.` : ""}`;

  const keyPoints =
    sentences.length > 0
      ? sentences
      : [
          `Core objective of ${topic}: understand the foundational definitions and terminology.`,
          `Identify how the main concepts in ${topic} connect to practical problems.`,
          `Review common edge cases, advantages, and limitations before testing yourself.`,
        ];

  const qaList =
    studyMode === "viva" || studyMode === "exam"
      ? [
          {
            question: `What is the core concept behind ${topic}?`,
            answer:
              sentences[0] ||
              `${topic} focuses on organizing and applying key principles from your study notes clearly and systematically.`,
          },
          {
            question: `Why is ${topic} important in practice?`,
            answer:
              sentences[1] ||
              `It provides structured problem-solving techniques and foundational knowledge tested in exams and interviews.`,
          },
          {
            question: `How would you summarize ${topic} in 30 seconds?`,
            answer:
              sentences[2] ||
              `Start with the definition, highlight its primary workflow or components, and give one concrete example.`,
          },
        ]
      : [
          {
            question: `What should I focus on first in ${topic}?`,
            answer:
              sentences[0] ||
              `Begin with the main definitions and trace through one worked example step by step.`,
          },
        ];

  const studyTips =
    studyMode === "exam"
      ? [
          "Write out key definitions and formulas from memory without looking at your notes.",
          "Practice comparing closely related concepts to avoid MCQ distractors.",
        ]
      : studyMode === "viva"
        ? [
            "Practice explaining each concept out loud in 2-3 clear sentences.",
            "Prepare one real-world example for every major definition.",
          ]
        : [
            "Read the key points once, then generate a short quiz to test recall.",
            "Use the AI Tutor to ask follow-up questions on anything unclear.",
          ];

  return {
    mode: studyMode || "normal",
    overview,
    keyPoints,
    qaList,
    studyTips,
    source: "fallback",
    generatedAt: new Date(),
  };
}

/**
 * Generate a mode-based summary, key points, and Q&A for a study material.
 */
export async function generateStudySummary({
  title,
  description,
  content,
  studyMode = "normal",
}) {
  const client = getGeminiClient();
  if (!client) {
    return buildFallbackSummary({ title, description, content, studyMode });
  }

  const modeDirective =
    studyMode === "exam"
      ? "Exam Mode: emphasize exam-relevant definitions, comparisons, formulas/rules, and common pitfalls."
      : studyMode === "viva"
        ? "Viva Mode: emphasize crisp verbal explanations and likely oral/viva questions with concise model answers."
        : "Normal Study Mode: provide a clear, beginner-friendly conceptual overview and practical takeaways.";

  const materialBody = (content || "").slice(0, 16000);
  const prompt = `You are Smart Study Buddy, an expert academic tutor.
Generate structured study notes in valid JSON only (no markdown fences).
Mode: ${modeDirective}
Title: ${title}
Description: ${description || "N/A"}
Material Content:
${materialBody || "(No extracted text provided; base notes on the title and description.)"}

Return JSON with this exact shape:
{
  "overview": "2-4 sentence summary",
  "keyPoints": ["point 1", "point 2", "point 3", "point 4"],
  "qaList": [
    { "question": "...", "answer": "..." }
  ],
  "studyTips": ["tip 1", "tip 2"]
}`;

  try {
    const response = await generateWithGemini(client, {
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = safeJsonParse(response.text);
    if (!parsed || typeof parsed.overview !== "string") {
      return buildFallbackSummary({ title, description, content, studyMode });
    }

    return {
      mode: studyMode,
      overview: parsed.overview,
      keyPoints: Array.isArray(parsed.keyPoints)
        ? parsed.keyPoints.slice(0, 8)
        : [],
      qaList: Array.isArray(parsed.qaList)
        ? parsed.qaList.filter((q) => q?.question && q?.answer).slice(0, 6)
        : [],
      studyTips: Array.isArray(parsed.studyTips)
        ? parsed.studyTips.slice(0, 5)
        : [],
      source: "gemini",
      generatedAt: new Date(),
    };
  } catch (error) {
    console.warn("Gemini summary failed, using fallback:", error.message);
    return buildFallbackSummary({ title, description, content, studyMode });
  }
}

function buildFallbackTutorReply({ userMessage, material }) {
  const lower = userMessage.toLowerCase();
  const contextNote = material
    ? `\n\nBased on your material **"${material.title}"** (${material.studyMode} mode):`
    : "";

  if (lower.includes("quiz") || lower.includes("test")) {
    return `Here is a quick practice check${contextNote}

1. **Concept Check:** In your own words, what problem does ${material?.title || "this topic"} solve?
2. **Application:** Where would you apply this concept in a real-world project or exam question?
3. **Edge Case:** What happens if the core assumptions are violated?

*Tip: You can also head to the **Quizzes** page and click **Create Quiz** to generate an interactive graded quiz.*`;
  }

  if (lower.includes("example") || lower.includes("real-world")) {
    return `Here is a practical way to think about it${contextNote}

- **Analogy:** Break the topic into **Input -> Process -> Output**. Identify what enters the system, what transformation occurs, and what result is produced.
- **Concrete Scenario:** Try tracing a small 3-step example on paper before generalizing to larger cases.`;
  }

  const snippet = material?.content
    ? extractSentences(material.content, 2).join(" ")
    : "";

  const keyNote =
    env.geminiApiKey && env.geminiApiKey.trim()
      ? "*(Gemini AI is temporarily busy, showing quick study assistant guidance.)*"
      : "*(Running in offline fallback mode — add `GEMINI_API_KEY` in `server/.env` to enable live Gemini responses.)*";

  return `Great question! Here's a structured breakdown of **"${userMessage}"**${contextNote}

1. **Core Idea:** Start by identifying the key terms in your question and how they relate to one another.
${snippet ? `2. **From Your Notes:** ${snippet}\n3.` : "2."} **Next Step:** Ask me for a real-world analogy, step-by-step walkthrough, or a quick 3-question check!

${keyNote}`;
}

/**
 * Generate an AI tutor reply given chat history and optional study material context.
 */
export async function generateTutorReply({
  userMessage,
  history = [],
  material = null,
}) {
  const client = getGeminiClient();
  if (!client) {
    return {
      content: buildFallbackTutorReply({ userMessage, material }),
      source: "fallback",
    };
  }

  const materialContext = material
    ? `\nAttached Study Material:\nTitle: ${material.title}\nMode: ${material.studyMode}\nDescription: ${material.description}\nContent Excerpt:\n${(material.content || "").slice(0, 8000)}\n`
    : "";

  const recentHistory = history
    .slice(-10)
    .map((m) => `${m.role === "user" ? "Student" : "Tutor"}: ${m.content}`)
    .join("\n");

  const prompt = `You are Smart Study Buddy, a friendly, clear, and concise AI study tutor.
Explain concepts clearly using short paragraphs, bullet points, and concrete examples when helpful.
${materialContext}
Conversation History:
${recentHistory}

Student: ${userMessage}
Tutor:`;

  try {
    const response = await generateWithGemini(client, {
      contents: prompt,
    });

    const text = (response.text || "").trim();
    if (!text) {
      return {
        content: buildFallbackTutorReply({ userMessage, material }),
        source: "fallback",
      };
    }

    return { content: text, source: "gemini" };
  } catch (error) {
    console.warn("Gemini tutor failed, using fallback:", error.message);
    return {
      content: buildFallbackTutorReply({ userMessage, material }),
      source: "fallback",
    };
  }
}

function extractKeywords(text = "") {
  const stopWords = new Set([
    "about",
    "above",
    "after",
    "because",
    "before",
    "being",
    "between",
    "could",
    "every",
    "first",
    "from",
    "have",
    "into",
    "other",
    "should",
    "since",
    "their",
    "there",
    "these",
    "thing",
    "think",
    "those",
    "through",
    "under",
    "using",
    "where",
    "which",
    "while",
    "would",
  ]);
  const words = (text.toLowerCase().match(/[a-z0-9]{4,}/g) || []).filter(
    (w) => !stopWords.has(w)
  );
  return [...new Set(words)].slice(0, 6);
}

function buildFallbackQuestions({
  title,
  topic,
  materialContent,
  difficulty,
  numQuestions,
  questionFormat = "mixed",
}) {
  const label = topic || title || "Study Topic";
  const sentences = extractSentences(materialContent, numQuestions);

  const mcqTemplates = [
    {
      question: `Which statement best describes the primary purpose of ${label}?`,
      options: [
        `To structure and solve core problems efficiently within ${label}`,
        `To eliminate the need for foundational concepts altogether`,
        `To replace all practical testing with memorization`,
        `To avoid systematic analysis of requirements`,
      ],
      correctIndex: 0,
      explanation: `${label} provides structured principles and techniques for understanding and solving domain problems.`,
      example: `For instance, when tackling a ${label} problem, breaking it into clear inputs and steps prevents common mistakes.`,
    },
    {
      question: `When studying ${label} at ${difficulty} level, what is the most effective way to verify mastery?`,
      options: [
        "Only re-reading the title without practicing",
        "Applying concepts to unseen problems and explaining why an answer works",
        "Skipping definitions and memorizing option letters",
        "Ignoring edge cases and constraints",
      ],
      correctIndex: 1,
      explanation:
        "Active recall and problem application confirm true conceptual understanding.",
      example: `Example: Explaining ${label} aloud in 2-3 sentences reveals whether you understand the mechanism or only memorized terms.`,
    },
    {
      question: `In ${label}, why is understanding underlying trade-offs important?`,
      options: [
        "Trade-offs never affect real-world outcomes",
        "Different scenarios require balancing correctness, clarity, and efficiency",
        "All approaches behave identically under every condition",
        "Only syntax matters, not design decisions",
      ],
      correctIndex: 1,
      explanation:
        "Evaluating trade-offs helps choose the right technique for a given constraint.",
      example: `Example: Choosing between two methods in ${label} depends on dataset size, constraints, and clarity requirements.`,
    },
  ];

  const shortTemplates = [
    {
      question: `In 1-2 sentences, explain the core idea of ${label} and why it matters.`,
      sampleAnswer: `${label} organizes foundational principles so problems can be analyzed, solved, and verified systematically.`,
      keywords: extractKeywords(`${label} ${sentences[0] || "concept principle problem"}`),
      explanation: `A strong answer defines ${label} clearly and mentions what problem or use-case it addresses.`,
      example: `Example answer: "${label} helps break complex problems into smaller structured steps to improve accuracy and efficiency."`,
    },
    {
      question: `Give one practical example or use-case where ${label} is applied.`,
      sampleAnswer: `${label} is applied when structuring real-world workflows, analyzing trade-offs, and validating edge cases.`,
      keywords: extractKeywords(`${label} ${sentences[1] || "example apply system"}`),
      explanation: `Linking ${label} to a concrete scenario shows conceptual transfer beyond memorization.`,
      example: `Example answer: "In a real project, ${label} can be used to organize inputs, process data reliably, and catch invalid states."`,
    },
  ];

  const questions = [];
  for (let i = 0; i < numQuestions; i += 1) {
    const wantsShort =
      questionFormat === "short_answer" ||
      (questionFormat === "mixed" && i % 3 === 2);

    if (wantsShort) {
      const base = shortTemplates[i % shortTemplates.length];
      const snippet = sentences[i];
      questions.push({
        type: "short_answer",
        question: snippet
          ? `Based on your notes ("${snippet.slice(0, 80)}${snippet.length > 80 ? "..." : ""}"), summarize this concept in your own words.`
          : base.question,
        options: [],
        correctIndex: 0,
        sampleAnswer: snippet || base.sampleAnswer,
        keywords: snippet ? extractKeywords(snippet) : base.keywords,
        explanation: snippet ? `Key note: ${snippet}` : base.explanation,
        example: base.example,
      });
    } else {
      const base = mcqTemplates[i % mcqTemplates.length];
      const snippet = sentences[i];
      questions.push({
        type: "mcq",
        question:
          snippet && i < sentences.length
            ? `Based on your notes ("${snippet.slice(0, 90)}${snippet.length > 90 ? "..." : ""}"), which takeaway is most accurate?`
            : base.question,
        options: base.options,
        correctIndex: base.correctIndex,
        sampleAnswer: "",
        keywords: [],
        explanation: snippet ? `From your material: ${snippet}` : base.explanation,
        example: base.example,
      });
    }
  }

  return questions;
}

/**
 * Generate multiple-choice and/or short-answer quiz questions using Gemini, with fallback.
 */
export async function generateQuizQuestions({
  title,
  topic,
  materialContent = "",
  difficulty = "Medium",
  numQuestions = 5,
  questionFormat = "mixed",
}) {
  const safeCount = Math.min(Math.max(Number(numQuestions) || 5, 3), 20);
  const format = ["mixed", "mcq", "short_answer"].includes(questionFormat)
    ? questionFormat
    : "mixed";
  const client = getGeminiClient();

  if (!client) {
    return buildFallbackQuestions({
      title,
      topic,
      materialContent,
      difficulty,
      numQuestions: safeCount,
      questionFormat: format,
    });
  }

  const formatInstruction =
    format === "mcq"
      ? 'All questions must be type "mcq".'
      : format === "short_answer"
        ? 'All questions must be type "short_answer".'
        : 'Include a mix of "mcq" (~70%) and "short_answer" (~30%, at least 1 short_answer) questions.';

  const prompt = `You are Smart Study Buddy, an academic assessment generator.
Create ${safeCount} quiz questions in valid JSON only (no markdown fences).
${formatInstruction}
Quiz Title: ${title}
Topic/Focus: ${topic || title}
Difficulty: ${difficulty}
Source Material:
${(materialContent || "").slice(0, 14000) || "(Generate high-quality conceptual questions for the topic.)"}

Return a JSON array where each item matches one of these shapes:
For "mcq":
{
  "type": "mcq",
  "question": "Clear question text",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctIndex": 0,
  "explanation": "Why the correct option is right",
  "example": "A concrete example illustrating the concept"
}
For "short_answer":
{
  "type": "short_answer",
  "question": "Concise open-ended question requiring a 1-3 sentence answer",
  "sampleAnswer": "Ideal concise model answer",
  "keywords": ["keyterm1", "keyterm2", "keyterm3"],
  "explanation": "What a complete answer must cover",
  "example": "A concrete example illustrating the concept"
}`;

  try {
    const response = await generateWithGemini(client, {
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = safeJsonParse(response.text);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return buildFallbackQuestions({
        title,
        topic,
        materialContent,
        difficulty,
        numQuestions: safeCount,
        questionFormat: format,
      });
    }

    const sanitized = parsed
      .filter((q) => q && typeof q.question === "string")
      .map((q) => {
        const isShort =
          q.type === "short_answer" ||
          (!Array.isArray(q.options) && typeof q.sampleAnswer === "string");

        if (isShort) {
          return {
            type: "short_answer",
            question: q.question.trim(),
            options: [],
            correctIndex: 0,
            sampleAnswer: String(q.sampleAnswer || "").trim(),
            keywords: Array.isArray(q.keywords)
              ? q.keywords.map((k) => String(k).toLowerCase()).slice(0, 8)
              : extractKeywords(q.sampleAnswer || q.question),
            explanation:
              typeof q.explanation === "string" ? q.explanation.trim() : "",
            example: typeof q.example === "string" ? q.example.trim() : "",
          };
        }

        const opts = Array.isArray(q.options)
          ? q.options.slice(0, 4).map((opt) => String(opt))
          : [];
        if (opts.length < 2) return null;

        return {
          type: "mcq",
          question: q.question.trim(),
          options: opts,
          correctIndex: Math.min(
            Math.max(Math.trunc(Number(q.correctIndex) || 0), 0),
            opts.length - 1
          ),
          sampleAnswer: "",
          keywords: [],
          explanation:
            typeof q.explanation === "string" ? q.explanation.trim() : "",
          example: typeof q.example === "string" ? q.example.trim() : "",
        };
      })
      .filter(Boolean)
      .slice(0, safeCount);

    if (sanitized.length === 0) {
      return buildFallbackQuestions({
        title,
        topic,
        materialContent,
        difficulty,
        numQuestions: safeCount,
        questionFormat: format,
      });
    }

    return sanitized;
  } catch (error) {
    console.warn("Gemini quiz generation failed, using fallback:", error.message);
    return buildFallbackQuestions({
      title,
      topic,
      materialContent,
      difficulty,
      numQuestions: safeCount,
      questionFormat: format,
    });
  }
}

function evaluateShortAnswerFallback(questionDoc, studentText) {
  const answer = String(studentText || "").trim();
  if (!answer || answer.length < 4) {
    return { isCorrect: false, matchedRatio: 0 };
  }

  const lower = answer.toLowerCase();
  const keywords =
    questionDoc.keywords?.length > 0
      ? questionDoc.keywords
      : extractKeywords(questionDoc.sampleAnswer || questionDoc.question);

  if (keywords.length === 0) {
    return { isCorrect: answer.length >= 15, matchedRatio: 1 };
  }

  const hits = keywords.filter((kw) => lower.includes(kw.toLowerCase()));
  const ratio = hits.length / keywords.length;
  return {
    isCorrect: ratio >= 0.35 || hits.length >= 2,
    matchedRatio: ratio,
  };
}

/**
 * Evaluate a short-answer response (Gemini when available, keyword fallback otherwise).
 */
export async function evaluateShortAnswer({ questionDoc, studentAnswer }) {
  const trimmed = String(studentAnswer || "").trim();
  if (!trimmed) {
    return {
      isCorrect: false,
      feedback: "No answer was submitted for this question.",
    };
  }

  const client = getGeminiClient();
  if (!client) {
    const check = evaluateShortAnswerFallback(questionDoc, trimmed);
    return {
      isCorrect: check.isCorrect,
      feedback: check.isCorrect
        ? "Your response captures the core concepts accurately."
        : "Your response missed key concepts from the expected answer.",
    };
  }

  const prompt = `Grade this student's short-answer response in valid JSON only (no markdown fences).
Question: ${questionDoc.question}
Reference Answer: ${questionDoc.sampleAnswer}
Student Answer: ${trimmed}

Return JSON:
{
  "isCorrect": true or false (true if the student demonstrates accurate understanding of the core idea, even if phrased differently),
  "feedback": "1-2 sentence constructive feedback"
}`;

  try {
    const response = await generateWithGemini(client, {
      contents: prompt,
      config: { responseMimeType: "application/json" },
    });
    const parsed = safeJsonParse(response.text);
    if (parsed && typeof parsed.isCorrect === "boolean") {
      return {
        isCorrect: parsed.isCorrect,
        feedback: String(parsed.feedback || "").trim(),
      };
    }
  } catch (error) {
    console.warn("Gemini short-answer grading failed:", error.message);
  }

  const check = evaluateShortAnswerFallback(questionDoc, trimmed);
  return {
    isCorrect: check.isCorrect,
    feedback: check.isCorrect
      ? "Your response captures the core concepts accurately."
      : "Your response missed key concepts from the expected answer.",
  };
}

/**
 * "Explain My Mistake": explain why a wrong answer is incorrect, provide the right answer, and give an example.
 */
export async function explainMistake({
  question,
  type = "mcq",
  studentAnswerText,
  correctAnswerText,
  baseExplanation = "",
  baseExample = "",
}) {
  const fallback = {
    whyWrong: studentAnswerText
      ? `"${studentAnswerText}" does not accurately satisfy what the question asks, or confuses it with a related concept.`
      : "No answer was selected/entered for this question.",
    correctAnswer: correctAnswerText,
    explanation:
      baseExplanation ||
      `The correct answer is "${correctAnswerText}" because it directly addresses the core principle in the question.`,
    example:
      baseExample ||
      `Example: Review how "${correctAnswerText}" applies in a concrete 1-step scenario to see why alternative answers fall short.`,
    source: "fallback",
  };

  const client = getGeminiClient();
  if (!client) {
    return fallback;
  }

  const prompt = `You are Smart Study Buddy's "Explain My Mistake" tutor.
A student answered a ${type === "short_answer" ? "short-answer" : "multiple-choice"} question incorrectly.
Explain clearly in valid JSON only (no markdown fences):
1) Why the student's answer is wrong (specific to their answer).
2) Why the correct answer is right.
3) A concrete, easy-to-understand example.

Question: ${question}
Student's Answer: ${studentAnswerText || "(blank)"}
Correct Answer: ${correctAnswerText}

Return JSON with this exact shape:
{
  "whyWrong": "1-2 sentences explaining why the student's answer is incorrect",
  "explanation": "1-2 sentences explaining why the correct answer is right",
  "example": "A concrete example demonstrating the correct concept"
}`;

  try {
    const response = await generateWithGemini(client, {
      contents: prompt,
      config: { responseMimeType: "application/json" },
    });
    const parsed = safeJsonParse(response.text);
    if (parsed && typeof parsed.whyWrong === "string") {
      return {
        whyWrong: parsed.whyWrong.trim(),
        correctAnswer: correctAnswerText,
        explanation: String(
          parsed.explanation || fallback.explanation
        ).trim(),
        example: String(parsed.example || fallback.example).trim(),
        source: "gemini",
      };
    }
  } catch (error) {
    console.warn("Gemini Explain My Mistake failed:", error.message);
  }

  return fallback;
}
