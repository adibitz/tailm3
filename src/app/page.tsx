import ThemeBuilder from "@/components/ThemeBuilder";

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-black selection:bg-purple-100 dark:selection:bg-purple-900/30">
      <main className="py-12 md:py-20">
        <ThemeBuilder />
      </main>
      
      <footer className="py-12 border-t border-zinc-100 dark:border-zinc-900">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-zinc-500 font-medium">
          <p>© 2026 Material 3 Theme Builder. All rights reserved.</p>
          <div className="flex items-center gap-8">
            <a href="#" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">Documentation</a>
            <a href="#" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">Privacy</a>
            <a href="#" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">Github</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
