import { BrowserRouter, Route, Routes } from "react-router";
import { Header } from "@/components/layout/Header";
import { HomePage } from "@/pages/HomePage";
import { AdminPage } from "@/pages/AdminPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

export function App() {
  return (
    <BrowserRouter>
      <div className="flex h-full flex-col">
        <Header />
        <main className="min-h-0 flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/assemblees/:slug" element={<HomePage />} />
            <Route path="/admin/*" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
