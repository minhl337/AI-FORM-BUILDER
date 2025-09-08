/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server"
import OpenAI from "openai"

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

// Valid field types that our form builder supports
const VALID_FIELD_TYPES = [
  "TEXT",
  "EMAIL",
  "NUMBER",
  "PHONE",
  "DATE",
  "TEXTAREA",
  "SELECT",
  "CHECKBOX",
  "RADIO",
  "URL",
]

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json()

    console.log("AI Generation Request:", {
      prompt: prompt?.substring(0, 100) + "...",
    })

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 })
    }

    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY) {
      console.error("OpenAI API key is not configured")
      return NextResponse.json(
        { error: "OpenAI API key is not configured" },
        { status: 500 }
      )
    }

    // Check if API key is the placeholder value
    if (process.env.OPENAI_API_KEY === "your_openai_api_key_here") {
      console.error("OpenAI API key is still set to placeholder value")
      return NextResponse.json(
        { error: "Please configure your OpenAI API key in the .env file" },
        { status: 500 }
      )
    }

    console.log("OpenAI API key is configured, proceeding with generation...")

    // Create the system prompt for the AI
    const systemPrompt = `You are a form builder assistant. Generate form sections and fields based on the user's prompt.

IMPORTANT CONSTRAINTS:
- Maximum 2 sections per form
- Maximum 3 fields per section
- Only use these field types: ${VALID_FIELD_TYPES.join(", ")}
- Make fields relevant and practical for the form purpose
- Include appropriate placeholders for user guidance

Return ONLY a valid JSON structure with this exact format:
{
  "sections": [
    {
      "title": "Section Name",
      "fields": [
        {
          "label": "Field Label",
          "type": "FIELD_TYPE",
          "required": true/false,
          "placeholder": "Helpful placeholder text"
        }
      ]
    }
  ]
}

Make the form practical and user-friendly. Focus on common use cases and standard form patterns.`

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: `Create a form for: ${prompt}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    })

    const aiResponse = completion.choices[0].message.content

    if (!aiResponse) {
      throw new Error("No response from OpenAI")
    }

    // Parse the AI response
    let parsedResponse
    try {
      // Clean the response - remove any markdown formatting
      const cleanedResponse = aiResponse
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim()
      parsedResponse = JSON.parse(cleanedResponse)
    } catch (parseError) {
      console.error("Failed to parse AI response:", aiResponse, parseError)
      throw new Error("Invalid JSON response from AI")
    }

    // Validate the response structure
    if (!parsedResponse.sections || !Array.isArray(parsedResponse.sections)) {
      throw new Error("Invalid response structure: missing sections array")
    }

    // Validate and clean the sections
    const validatedSections = parsedResponse.sections
      .slice(0, 2) // Limit to 2 sections
      .map((section: any) => {
        if (
          !section.title ||
          !section.fields ||
          !Array.isArray(section.fields)
        ) {
          throw new Error("Invalid section structure")
        }

        return {
          title: section.title,
          fields: section.fields
            .slice(0, 3) // Limit to 3 fields per section
            .map((field: any) => {
              // Validate field type
              if (!VALID_FIELD_TYPES.includes(field.type)) {
                field.type = "TEXT" // Default fallback
              }

              return {
                label: field.label || "Untitled Field",
                type: field.type,
                required: Boolean(field.required),
                placeholder: field.placeholder || "",
              }
            }),
        }
      })

    return NextResponse.json({
      success: true,
      generated: {
        sections: validatedSections,
      },
    })
  } catch (error) {
    console.error("Error generating form with AI:", error)
    console.error("Error details:", {
      message: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : undefined,
    })

    // Return a more specific error message
    if (error instanceof Error) {
      if (error.message.includes("API key")) {
        return NextResponse.json(
          { error: "OpenAI API key is invalid or missing" },
          { status: 500 }
        )
      }
      if (
        error.message.includes("rate limit") ||
        error.message.includes("429")
      ) {
        return NextResponse.json(
          { error: "OpenAI API rate limit exceeded. Please try again later." },
          { status: 429 }
        )
      }
      if (
        error.message.includes("quota") ||
        error.message.includes("insufficient_quota")
      ) {
        return NextResponse.json(
          {
            error:
              "OpenAI account quota exceeded. Please add credits to your OpenAI account.",
          },
          { status: 402 }
        )
      }
      if (
        error.message.includes("network") ||
        error.message.includes("fetch")
      ) {
        return NextResponse.json(
          {
            error:
              "Network error connecting to OpenAI. Please check your internet connection.",
          },
          { status: 500 }
        )
      }
    }

    return NextResponse.json(
      { error: "Failed to generate form with AI. Please try again." },
      { status: 500 }
    )
  }
}
