"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"

interface Response {
  id: string
  value: string
  field: {
    id: string
    label: string
    type: string
  }
}

interface Submission {
  id: string
  createdAt: string
  formVersion: number
  responses: Response[]
}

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

interface Form {
  id: string
  title: string
  description: string | null
  version: number
  sections: Section[]
}

export default function FormSubmissionsPage() {
  const [form, setForm] = useState<Form | null>(null)
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [currentVersion, setCurrentVersion] = useState<number>(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const router = useRouter()
  const params = useParams()

  useEffect(() => {
    if (params.id) {
      fetchData(params.id as string)
    }
  }, [params.id])

  const fetchData = async (formId: string) => {
    try {
      const response = await fetch(`/api/admin/forms/${formId}/submissions`)

      if (response.ok) {
        const data = await response.json()
        setForm(data.currentForm)
        setSubmissions(data.submissions)
        setCurrentVersion(data.currentVersion)
      } else {
        setError("Failed to load data")
      }
    } catch {
      setError("Failed to load data")
    } finally {
      setLoading(false)
    }
  }

  // Helper function to check if a field has changed
  const isFieldChanged = (submission: Submission) => {
    return submission.formVersion < currentVersion
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading submissions...</p>
        </div>
      </div>
    )
  }

  if (error || !form) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Error</h1>
        <p className="text-gray-600">{error || "Form not found"}</p>
        <button
          onClick={() => router.push("/admin")}
          className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md"
        >
          Back to Admin
        </button>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Form Submissions
            </h1>
            <p className="mt-1 text-sm text-gray-600">{form.title}</p>
            {form.description && (
              <p className="mt-1 text-sm text-gray-500">{form.description}</p>
            )}
          </div>
          <Link
            href="/admin"
            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium"
          >
            Back
          </Link>
        </div>
      </div>

      {submissions.length === 0 ? (
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No submissions yet
          </h3>
          <p className="text-gray-500">
            This form hasn&apos;t received any submissions yet.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">
                {submissions.length} Submission
                {submissions.length !== 1 ? "s" : ""}
              </h2>
            </div>
            <div className="divide-y divide-gray-200">
              {submissions.map((submission, index) => (
                <div key={submission.id} className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-md font-medium text-gray-900">
                        Submission #{submissions.length - index}
                      </h3>
                      {submission.formVersion < currentVersion && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                          Form Changed (v{submission.formVersion} → v
                          {currentVersion})
                        </span>
                      )}
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(submission.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {submission.responses.map((response) => {
                      const isChanged = isFieldChanged(submission)
                      return (
                        <div
                          key={response.id}
                          className={`border rounded-lg p-4 ${
                            isChanged
                              ? "border-orange-300 bg-orange-50"
                              : "border-gray-200"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-sm font-medium text-gray-700">
                              {response.field.label}
                            </h4>
                            {isChanged && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-orange-200 text-orange-800">
                                Changed
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-gray-900">
                            {response.field.type === "CHECKBOX"
                              ? response.value === "true"
                                ? "Yes"
                                : "No"
                              : response.value || (
                                  <span className="text-gray-400 italic">
                                    No response
                                  </span>
                                )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
