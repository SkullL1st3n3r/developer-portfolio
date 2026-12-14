import Terminal from "@/components/Terminal";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12 sm:px-8">
      <title>Konrads Portfolio</title>
      <div className="mb-8 w-full max-w-4xl">
        <p className="text-xs tracking-widest text-[#536e5b]">
          PERSONAL.DEV // PORTFOLIO
        </p>
      </div>

      <Terminal />

      <footer className="mt-8 text-xs text-[#536e5b]">
        © 2026 - Built with curiosity and brain.
      </footer>

    </main>
  );
}