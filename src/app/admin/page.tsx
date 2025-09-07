"use client"

import { useState, useEffect } from "react"
import Link from "next/link"

interface Form {
  id: string
  title: string
  description: string | null
  uuid: string
  createdAt: string
  _count: {
    submissions: number
  }
}

export default function AdminDashboard() {
  const [forms, setForms] = useState<Form[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchForms()
  }, [])

  const fetchForms = async () => {
    try {
      const response = await fetch("/api/admin/forms")
      if (response.ok) {
        const data = await response.json()
        setForms(data.forms)
      }
    } catch (error) {
      console.error("Error fetching forms:", error)
    } finally {
      setLoading(false)
    }
  }

  const deleteForm = async (formId: string) => {
    if (!confirm("Are you sure you want to delete this form?")) {
      return
    }

    try {
      const response = await fetch(`/api/admin/forms/${formId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setForms(forms.filter((form) => form.id !== formId))
      } else {
        alert("Failed to delete form")
      }
    } catch (error) {
      console.error("Error deleting form:", error)
      alert("Failed to delete form")
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">Loading...</div>
    )
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Forms Dashboard</h1>
        <Link
          href="/admin/forms/new"
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
        >
          Create New Form
        </Link>
      </div>

      {forms.length === 0 ? (
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No forms yet
          </h3>
          <p className="text-gray-500 mb-4">
            Get started by creating your first form.
          </p>
          <Link
            href="/admin/forms/new"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
          >
            Create Your First Form
          </Link>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {forms.map((form) => (
              <li key={form.id}>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900">
                        {form.title}
                      </h3>
                      {form.description && (
                        <p className="text-sm text-gray-500 mt-1">
                          {form.description}
                        </p>
                      )}
                      <div className="mt-2 flex items-center text-sm text-gray-500">
                        <span>
                          Created:{" "}
                          {new Date(form.createdAt).toLocaleDateString()}
                        </span>
                        <span className="mx-2">•</span>
                        <span>{form._count.submissions} submissions</span>
                      </div>
                      <div className="mt-2">
                        <span className="text-sm text-gray-500">
                          Public URL:{" "}
                        </span>
                        <a
                          href={`/form/${form.uuid}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-indigo-600 hover:text-indigo-500"
                        >
                          /form/{form.uuid}
                        </a>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Link
                        href={`/admin/forms/${form.id}/submissions`}
                        className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1 rounded text-sm"
                      >
                        View Submissions ({form._count.submissions})
                      </Link>
                      <Link
                        href={`/admin/forms/${form.id}/edit`}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => deleteForm(form.id)}
                        className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
