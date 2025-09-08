"use client"

import { useState } from "react"

interface Field {
  id: string
  label: string
  type: string
  required: boolean
  placeholder?: string
}

interface Section {
  id: string
  title: string
  fields: Field[]
}

interface FormData {
  title: string
  description: string
  sections: Section[]
}

interface FormBuilderProps {
  onSave: (formData: FormData) => void
  loading: boolean
}

const FIELD_TYPES = [
  { value: "TEXT", label: "Text" },
  { value: "EMAIL", label: "Email" },
  { value: "NUMBER", label: "Number" },
  { value: "PHONE", label: "Phone" },
  { value: "DATE", label: "Date" },
  { value: "TEXTAREA", label: "Textarea" },
  { value: "SELECT", label: "Select" },
  { value: "CHECKBOX", label: "Checkbox" },
  { value: "RADIO", label: "Radio" },
  { value: "URL", label: "URL" },
]

export default function FormBuilder({ onSave, loading }: FormBuilderProps) {
  const [formData, setFormData] = useState<FormData>({
    title: "",
    description: "",
    sections: [
      {
        id: "1",
        title: "Section 1",
        fields: [],
      },
    ],
  })
  const [aiPrompt, setAiPrompt] = useState("")
  const [aiLoading, setAiLoading] = useState(false)

  const addSection = () => {
    if (formData.sections.length >= 2) return

    const newSection: Section = {
      id: Date.now().toString(),
      title: `Section ${formData.sections.length + 1}`,
      fields: [],
    }

    setFormData({
      ...formData,
      sections: [...formData.sections, newSection],
    })
  }

  const updateSectionTitle = (sectionId: string, title: string) => {
    setFormData({
      ...formData,
      sections: formData.sections.map((section) =>
        section.id === sectionId ? { ...section, title } : section
      ),
    })
  }

  const addField = (sectionId: string) => {
    const section = formData.sections.find((s) => s.id === sectionId)
    if (!section || section.fields.length >= 3) return

    const newField: Field = {
      id: Date.now().toString(),
      label: "New Field",
      type: "TEXT",
      required: false,
      placeholder: "",
    }

    setFormData({
      ...formData,
      sections: formData.sections.map((section) =>
        section.id === sectionId
          ? { ...section, fields: [...section.fields, newField] }
          : section
      ),
    })
  }

  const updateField = (
    sectionId: string,
    fieldId: string,
    updates: Partial<Field>
  ) => {
    setFormData({
      ...formData,
      sections: formData.sections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              fields: section.fields.map((field) =>
                field.id === fieldId ? { ...field, ...updates } : field
              ),
            }
          : section
      ),
    })
  }

  const removeField = (sectionId: string, fieldId: string) => {
    setFormData({
      ...formData,
      sections: formData.sections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              fields: section.fields.filter((field) => field.id !== fieldId),
            }
          : section
      ),
    })
  }

  const generateWithAI = async () => {
    if (!aiPrompt.trim()) return

    setAiLoading(true)
    try {
      const response = await fetch("/api/admin/forms/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: aiPrompt }),
      })

      const data = await response.json()

      if (response.ok && data.success && data.generated) {
        // Convert AI response to our form structure
        const generatedSections = data.generated.sections.map(
          (
            section: {
              title: string
              fields: Array<{
                label: string
                type: string
                required?: boolean
                placeholder?: string
              }>
            },
            index: number
          ) => ({
            id: Date.now().toString() + index,
            title: section.title,
            fields: section.fields.map(
              (
                field: {
                  label: string
                  type: string
                  required?: boolean
                  placeholder?: string
                },
                fieldIndex: number
              ) => ({
                id: Date.now().toString() + index + fieldIndex,
                label: field.label,
                type: field.type,
                required: field.required || false,
                placeholder: field.placeholder || "",
                order: fieldIndex,
              })
            ),
          })
        )

        setFormData({
          ...formData,
          sections: generatedSections,
        })

        if (!formData.title) {
          setFormData((prev) => ({
            ...prev,
            title: aiPrompt,
            sections: generatedSections,
          }))
        }

        // Clear the prompt after successful generation
        setAiPrompt("")

        // Show success message
        alert(
          "Form generated successfully! You can now modify the sections and fields as needed."
        )
      } else {
        // Handle different types of errors
        if (response.status === 500 && data.error?.includes("API key")) {
          alert(
            "OpenAI API key is not configured. Please contact your administrator."
          )
        } else if (response.status === 429) {
          alert(
            "AI service is temporarily unavailable due to rate limits. Please try again in a few minutes."
          )
        } else if (response.status === 402 || data.error?.includes("quota")) {
          alert(
            "OpenAI account quota exceeded. Please add credits to your OpenAI account to continue using AI generation."
          )
        } else {
          alert(
            data.error || "Failed to generate form with AI. Please try again."
          )
        }
      }
    } catch (error) {
      console.error("Error generating with AI:", error)
      alert("Network error. Please check your connection and try again.")
    } finally {
      setAiLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Form Details</h2>
        <div className="space-y-4">
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-gray-700"
            >
              Form Title
            </label>
            <input
              type="text"
              id="title"
              required
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
            />
          </div>
          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700"
            >
              Description (optional)
            </label>
            <textarea
              id="description"
              rows={3}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </div>

          {/* AI Generation Section */}
          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-md font-medium text-gray-900 mb-3">
              🤖 Generate with AI (Optional)
            </h3>
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="ai-prompt"
                  className="block text-sm font-medium text-gray-700"
                >
                  Describe the form you want to create
                </label>
                <input
                  type="text"
                  id="ai-prompt"
                  placeholder="e.g., A job application form, A contact form, A survey about customer satisfaction"
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                />
              </div>
              <button
                type="button"
                onClick={generateWithAI}
                disabled={aiLoading || !aiPrompt.trim()}
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {aiLoading ? "Generating..." : "Generate with AI"}
              </button>
              <p className="text-xs text-gray-500">
                AI will generate suggested sections and fields based on your
                description. You can then modify them as needed.
              </p>
            </div>
          </div>
        </div>
      </div>

      {formData.sections.map((section, sectionIndex) => (
        <div key={section.id} className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-gray-900">
              Section {sectionIndex + 1}
            </h2>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Section Title
            </label>
            <input
              type="text"
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              value={section.title}
              onChange={(e) => updateSectionTitle(section.id, e.target.value)}
            />
          </div>

          <div className="space-y-4">
            {section.fields.map((field, fieldIndex) => (
              <div
                key={field.id}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-gray-700">
                    Field {fieldIndex + 1}
                  </h3>
                  <button
                    type="button"
                    onClick={() => removeField(section.id, field.id)}
                    className="text-red-600 hover:text-red-500 text-sm"
                  >
                    Remove
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Label
                    </label>
                    <input
                      type="text"
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      value={field.label}
                      onChange={(e) =>
                        updateField(section.id, field.id, {
                          label: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Type
                    </label>
                    <select
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      value={field.type}
                      onChange={(e) =>
                        updateField(section.id, field.id, {
                          type: e.target.value,
                        })
                      }
                    >
                      {FIELD_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Placeholder (optional)
                    </label>
                    <input
                      type="text"
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      value={field.placeholder || ""}
                      onChange={(e) =>
                        updateField(section.id, field.id, {
                          placeholder: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id={`required-${field.id}`}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                      checked={field.required}
                      onChange={(e) =>
                        updateField(section.id, field.id, {
                          required: e.target.checked,
                        })
                      }
                    />
                    <label
                      htmlFor={`required-${field.id}`}
                      className="ml-2 block text-sm text-gray-700"
                    >
                      Required field
                    </label>
                  </div>
                </div>
              </div>
            ))}

            {section.fields.length < 3 && (
              <button
                type="button"
                onClick={() => addField(section.id)}
                className="w-full border-2 border-dashed border-gray-300 rounded-lg p-4 text-sm text-gray-500 hover:border-gray-400 hover:text-gray-600"
              >
                + Add Field (max 3 per section)
              </button>
            )}
          </div>
        </div>
      ))}

      {formData.sections.length < 2 && (
        <button
          type="button"
          onClick={addSection}
          className="w-full border-2 border-dashed border-gray-300 rounded-lg p-4 text-sm text-gray-500 hover:border-gray-400 hover:text-gray-600"
        >
          + Add Section (max 2 sections)
        </button>
      )}

      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading || !formData.title}
          className="bg-indigo-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Form"}
        </button>
      </div>
    </form>
  )
}
