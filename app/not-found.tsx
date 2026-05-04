import Link from "next/link"
import { FileQuestion, ArrowLeft } from "lucide-react"

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="text-center space-y-5 max-w-sm">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-2">
          <FileQuestion className="h-8 w-8 text-muted-foreground" />
        </div>
        <div>
          <h1 className="text-4xl font-bold text-foreground">404</h1>
          <p className="text-lg font-medium text-foreground mt-1">Page not found</p>
          <p className="text-sm text-muted-foreground mt-2">
            The page you&apos;re looking for does not exist or has been moved.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  )
}
