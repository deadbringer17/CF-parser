import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useState } from "react";
import HomePage from "./pages/HomePage";
import ResultsPage from "./pages/ResultsPage";
import ExportPage from "./pages/ExportPage";
import { AppState } from "../shared/types";

export default function App() {
  // Stato globale dell'applicazione
  const [appState, setAppState] = useState<AppState>({
    currentStep: 'upload',
    csvData: null,
    processedData: [],
    config: {
      skipInvalidRows: false
    },
    columnMapping: undefined,
    isProcessing: false
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Router>
        <Routes>
          <Route 
            path="/" 
            element={
              <HomePage 
                appState={appState} 
                setAppState={setAppState} 
              />
            } 
          />
          <Route 
            path="/results" 
            element={
              <ResultsPage 
                appState={appState} 
                setAppState={setAppState} 
              />
            } 
          />
          <Route 
            path="/export" 
            element={
              <ExportPage 
                appState={appState} 
                setAppState={setAppState} 
              />
            } 
          />
          {/* Fallback per route non trovate */}
          <Route 
            path="*" 
            element={
              <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-4xl font-bold text-gray-800 mb-4">404</h1>
                  <p className="text-gray-600 mb-4">Pagina non trovata</p>
                  <a 
                    href="/" 
                    className="text-blue-600 hover:text-blue-800 underline"
                  >
                    Torna alla home
                  </a>
                </div>
              </div>
            } 
          />
        </Routes>
      </Router>
    </div>
  );
}
