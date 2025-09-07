"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import PublicForm from "@/components/PublicForm"

interface FormData {
  id: string
  title: string
  description: string | null
  sections: Array<{
    id: string
    title: string
    order: number
    fields: Array<{
      id: string
      label: string
      type: string
      required: boolean
      placeholder: string | null
      order: number
    }>
  }>
}

export default function FormPage() {
  const [form, setForm] = useState<FormData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const params = useParams()

  useEffect(() => {
    if (params.uuid) {
      fetchForm(params.uuid as string)
    }
  }, [params.uuid])

  const fetchForm = async (uuid: string) => {
    try {
      const response = await fetch(`/api/forms/${uuid}`)
      if (response.ok) {
        const data = await response.json()
        setForm(data.form)
      } else {
        setError("Form not found")
      }
    } catch {
      setError("Failed to load form")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (responses: Record<string, string>) => {
    try {
      const response = await fetch(`/api/forms/${params.uuid}/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ responses }),
      })

      if (response.ok) {
        return true
      } else {
        const error = await response.json()
        throw new Error(error.error || "Failed to submit form")
      }
    } catch (err) {
      throw err
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading form...</p>
        </div>
      </div>
    )
  }

  if (error || !form) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Form Not Found
          </h1>
          <p className="text-gray-600">
            {error || "The form you are looking for does not exist."}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <PublicForm form={form} onSubmit={handleSubmit} />
      </div>
    </div>
  )
}
