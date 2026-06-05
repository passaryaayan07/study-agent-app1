import Link from "next/link";

export function Navigation() {
  return (
    <nav className="border-b border-gray-700 bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Study Agent</h1>
          <div className="flex gap-8">
            <Link
              href="/"
              className="text-gray-300 transition hover:text-white"
            >
              Chat
            </Link>
            <Link
              href="/dashboard"
              className="text-gray-300 transition hover:text-white"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
