import Link from "next/link"

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full space-y-8 text-center">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Form Builder
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Create custom forms with sections and fields. Share them with anyone
            via public URLs.
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              href="/forms"
              className="bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-md transition-colors text-center"
            >
              View Available Forms
            </Link>
            <Link
              href="/admin"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-4 rounded-md transition-colors text-center"
            >
              Admin Dashboard
            </Link>
          </div>

          <div className="text-sm text-gray-500 text-center">
            <p className="font-medium mb-2">Admin Demo Credentials:</p>
            <p>
              Username: <strong>admin</strong>
            </p>
            <p>
              Password: <strong>password123</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
