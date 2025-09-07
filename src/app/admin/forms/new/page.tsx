"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import FormBuilder from "@/components/FormBuilder"

export default function NewFormPage() {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSave = async (formData: {
    title: string
    description: string
    sections: Array<{
      id: string
      title: string
      fields: Array<{
        id: string
        label: string
        type: string
        required: boolean
        placeholder?: string
      }>
    }>
  }) => {
    setLoading(true)
    try {
      const response = await fetch("/api/admin/forms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        router.push("/admin")
      } else {
        const error = await response.json()
        alert(error.error || "Failed to create form")
      }
    } catch (error) {
      console.error("Error creating form:", error)
      alert("Failed to create form")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Create New Form</h1>
        <p className="mt-1 text-sm text-gray-600">
          Build your custom form with sections and fields
        </p>
      </div>

      <FormBuilder onSave={handleSave} loading={loading} />
    </div>
  )
}
