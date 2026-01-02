"use client";

import { useState } from "react";
import { explainSQL } from "../src/lib/api";

export default function Home() {
  const [sql, setSql] = useState("");
  const [dialect, setDialect] = useState("PostgreSQL");
  const [persona, setPersona] = useState("Interview");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleExplain() {
    if (!sql.trim()) {
      setError("Please paste a SQL query.");
      return;
    }

    setLoading(true);
    setError("");
    setResult("");

    try {
      const data = await explainSQL({ sql, dialect, persona });
      setResult(data.explanation);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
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
          className="w-full bg-black text-white py-3 rounded-lg font-medium hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Explaining SQL..." : "Explain SQL"}
        </button>

        {/* Error */}
        {error && (
          <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">
            {error}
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
      </div>
    </div>
  );
}
