"use client";

import { useState, useEffect } from "react";
import { explainSQL } from "../src/lib/api";

export default function Home() {
  const [sql, setSql] = useState("");
  const [dialect, setDialect] = useState("PostgreSQL");
  const [persona, setPersona] = useState("Interview");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [debugLogs, setDebugLogs] = useState<string[]>([]);
  const [showDebug, setShowDebug] = useState(false);

  // Debug logger that shows on screen
  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    const logMessage = `[${timestamp}] ${message}`;
    console.log(logMessage);
    setDebugLogs(prev => [...prev, logMessage]);
  };

  // Global error handlers for mobile debugging
  useEffect(() => {
    addLog(`📱 App loaded on ${navigator.userAgent.includes('Mobile') ? 'MOBILE' : 'DESKTOP'}`);
    addLog(`🌐 Online: ${navigator.onLine}`);
    
    const handleError = (e: ErrorEvent) => {
      addLog(`🔴 GLOBAL ERROR: ${e.message} at ${e.filename}:${e.lineno}`);
    };
    
    const handleUnhandled = (e: PromiseRejectionEvent) => {
      addLog(`🔴 UNHANDLED PROMISE: ${e.reason}`);
    };

    const handleOnline = () => addLog("🌐 Connection: ONLINE");
    const handleOffline = () => addLog("🌐 Connection: OFFLINE");

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandled);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandled);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  async function handleExplain() {
    addLog("=== 🚀 EXPLAIN SQL STARTED ===");
    
    if (!sql.trim()) {
      setError("Please paste a SQL query.");
      addLog("⚠️ Empty SQL query");
      return;
    }

    addLog(`📝 SQL length: ${sql.length} chars`);
    addLog(`⚙️ Dialect: ${dialect}, Persona: ${persona}`);
    addLog(`🌐 Network status: ${navigator.onLine ? 'ONLINE' : 'OFFLINE'}`);

    setLoading(true);
    setError("");
    setResult("");
    setShowDebug(true); // Auto-show debug on mobile when loading

    try {
      addLog("📞 Calling explainSQL API...");
      const data = await explainSQL({ sql, dialect, persona });
      addLog("✅ SUCCESS - Response received");
      addLog(`📊 Response size: ${JSON.stringify(data).length} chars`);
      setResult(data.explanation);
    } catch (err: any) {
      addLog(`❌ ERROR: ${err.name} - ${err.message}`);
      if (err.stack) {
        addLog(`Stack: ${err.stack.substring(0, 150)}...`);
      }
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
      addLog("=== 🏁 EXPLAIN SQL FINISHED ===");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-4xl bg-white rounded-xl shadow-md p-6 space-y-6">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">SQL Explainer</h1>
          <p className="text-gray-600 mt-1">
            Explain SQL queries the way interviewers expect.
          </p>
        </div>

        {/* SQL Input */}
        <div>
          <label className="block text-sm font-medium mb-1">
            SQL Query
          </label>
          <textarea
            className="w-full border rounded-lg p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-black"
            rows={6}
            placeholder="SELECT city, COUNT(*) FROM orders GROUP BY city;"
            value={sql}
            onChange={(e) => setSql(e.target.value)}
          />
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">
              SQL Dialect
            </label>
            <select
              className="w-full border rounded-lg p-2"
              value={dialect}
              onChange={(e) => setDialect(e.target.value)}
            >
              <option>PostgreSQL</option>
              <option>MySQL</option>
              <option>SQL Server</option>
              <option>BigQuery</option>
              <option>Snowflake</option>
            </select>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">
              Explanation Style
            </label>
            <select
              className="w-full border rounded-lg p-2"
              value={persona}
              onChange={(e) => setPersona(e.target.value)}
            >
              <option>Student</option>
              <option>Data Analyst</option>
              <option>Manager</option>
              <option>Interview</option>
            </select>
          </div>
        </div>

        {/* Button */}
        <button
          onClick={handleExplain}
          disabled={loading}
          className="w-full bg-black text-white py-3 rounded-lg font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {loading ? "Explaining SQL..." : "Explain SQL"}
        </button>

        {/* Debug Toggle Button */}
        <button
          onClick={() => setShowDebug(!showDebug)}
          className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
        >
          {showDebug ? "🔽 Hide Debug Logs" : "🔼 Show Debug Logs"} ({debugLogs.length})
        </button>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm">
            <strong>❌ Error:</strong> {error}
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="bg-gray-100 rounded-lg p-4">
            <h2 className="text-lg font-semibold mb-2">Explanation</h2>
            <pre className="whitespace-pre-wrap text-sm text-gray-800">
              {result}
            </pre>
          </div>
        )}

        {/* Debug Console */}
        {showDebug && debugLogs.length > 0 && (
          <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4 max-h-96 overflow-y-auto">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold text-yellow-900">🐛 Debug Console</h3>
              <button 
                onClick={() => {
                  setDebugLogs([]);
                  addLog("Debug logs cleared");
                }}
                className="text-xs bg-yellow-200 hover:bg-yellow-300 px-3 py-1 rounded font-medium transition-colors"
              >
                Clear
              </button>
            </div>
            <div className="text-xs font-mono space-y-1 bg-white p-3 rounded border border-yellow-200">
              {debugLogs.map((log, i) => (
                <div key={i} className="text-gray-800 break-all">
                  {log}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}