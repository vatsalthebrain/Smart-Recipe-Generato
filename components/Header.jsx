export default function Header() {
  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Smart Recipe Generator</h1>
        <nav className="text-sm text-gray-600">
          <span className="mr-4">Generate • Filter • Save</span>
        </nav>
      </div>
    </header>
  );
}
