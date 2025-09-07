"use client"

import { useState } from "react"

interface Field {
  id: string
  label: string
  type: string
  required: boolean
  placeholder: string | null
  order: number
}

interface Section {
  id: string
  title: string
  order: number
  fields: Field[]
}

interface FormData {
  id: string
  title: string
  description: string | null
  sections: Section[]
}

interface PublicFormProps {
  form: FormData
  onSubmit: (responses: Record<string, string>) => Promise<boolean>
}

export default function PublicForm({ form, onSubmit }: PublicFormProps) {
  const [responses, setResponses] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")

  const handleFieldChange = (fieldId: string, value: string) => {
    setResponses((prev) => ({
      ...prev,
      [fieldId]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const success = await onSubmit(responses)
      if (success) {
        setSubmitted(true)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit form")
    } finally {
      setLoading(false)
    }
  }

  const renderField = (field: Field) => {
    const commonProps = {
      id: field.id,
      required: field.required,
      placeholder: field.placeholder || undefined,
      value: responses[field.id] || "",
      onChange: (
        e: React.ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
      ) => handleFieldChange(field.id, e.target.value),
      className:
        "mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm",
    }

    switch (field.type) {
      case "TEXT":
        return <input type="text" {...commonProps} />
      case "EMAIL":
        return <input type="email" {...commonProps} />
      case "NUMBER":
        return <input type="number" {...commonProps} />
      case "PHONE":
        return <input type="tel" {...commonProps} />
      case "DATE":
        return <input type="date" {...commonProps} />
      case "URL":
        return <input type="url" {...commonProps} />
      case "TEXTAREA":
        return <textarea rows={4} {...commonProps} />
      case "SELECT":
        return (
          <select {...commonProps}>
            <option value="">Select an option</option>
            <option value="option1">Option 1</option>
            <option value="option2">Option 2</option>
            <option value="option3">Option 3</option>
          </select>
        )
      case "CHECKBOX":
        return (
          <div className="flex items-center">
            <input
              type="checkbox"
              id={field.id}
              checked={responses[field.id] === "true"}
              onChange={(e) =>
                handleFieldChange(field.id, e.target.checked.toString())
              }
              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <label
              htmlFor={field.id}
              className="ml-2 block text-sm text-gray-700"
            >
              {field.label}
            </label>
          </div>
        )
      case "RADIO":
        return (
          <div className="space-y-2">
            {["option1", "option2", "option3"].map((option, index) => (
              <div key={option} className="flex items-center">
                <input
                  type="radio"
                  id={`${field.id}-${option}`}
                  name={field.id}
                  value={option}
                  checked={responses[field.id] === option}
                  onChange={(e) => handleFieldChange(field.id, e.target.value)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                />
                <label
                  htmlFor={`${field.id}-${option}`}
                  className="ml-2 block text-sm text-gray-700"
                >
                  Option {index + 1}
                </label>
              </div>
            ))}
          </div>
        )
      default:
        return <input type="text" {...commonProps} />
    }
  }

  if (submitted) {
    return (
      <div className="bg-white shadow rounded-lg p-8 text-center">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
          <svg
            className="h-6 w-6 text-green-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h2>
        <p className="text-gray-600">
          Your form has been submitted successfully.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{form.title}</h1>
        {form.description && (
          <p className="text-gray-600 mb-8">{form.description}</p>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {form.sections
            .sort((a, b) => a.order - b.order)
            .map((section) => (
              <div key={section.id} className="border-t border-gray-200 pt-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                  {section.title}
                </h2>

                <div className="space-y-6">
                  {section.fields
                    .sort((a, b) => a.order - b.order)
                    .map((field) => (
                      <div key={field.id}>
                        {field.type !== "CHECKBOX" && (
                          <label
                            htmlFor={field.id}
                            className="block text-sm font-medium text-gray-700"
                          >
                            {field.label}
                            {field.required && (
                              <span className="text-red-500 ml-1">*</span>
                            )}
                          </label>
                        )}
                        {renderField(field)}
                      </div>
                    ))}
                </div>
              </div>
            ))}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 py-2 px-6 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Submit Form"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
