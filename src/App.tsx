import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AppHeader } from "@/components/layout/AppHeader";
import Dashboard from "@/pages/Dashboard";
import CaseDetail from "@/pages/CaseDetail";
import Compare from "@/pages/Compare";
import { ToastContainer } from "@/components/ui/ToastContainer";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-800 antialiased">
        <AppHeader />
        <main className="max-w-[1600px] mx-auto px-5 lg:px-8 py-4 lg:py-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/case/:caseId" element={<CaseDetail />} />
            <Route path="/compare" element={<Compare />} />
            <Route
              path="*"
              element={
                <div className="text-center py-32">
                  <h2 className="text-2xl font-semibold text-slate-800 mb-2">404</h2>
                  <p className="text-slate-500 text-sm">页面未找到，请返回首页。</p>
                </div>
              }
            />
          </Routes>
        </main>
        <ToastContainer />
      </div>
    </Router>
  );
}
