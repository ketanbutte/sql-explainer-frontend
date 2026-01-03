export async function explainSQL(payload: {
  sql: string;
  dialect: string;
  persona: string;
}) {
  console.log("=== explainSQL FUNCTION CALLED ===");
  console.log("Payload:", payload);
  console.log("Navigator online:", navigator.onLine);
  console.log("User Agent:", navigator.userAgent);
  
  // ✅ FIXED: Using Railway backend URL instead of localhost
  const apiUrl = "https://sql-explainer-backend-production.up.railway.app/explain";
  console.log("API URL:", apiUrl);
  
  try {
    console.log("Creating fetch request...");
    
    // Add timeout to handle Railway cold starts
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      console.log("⏱️ TIMEOUT - Aborting request after 30s");
      controller.abort();
    }, 30000);
    
    console.log("📤 Sending POST request...");
    const startTime = Date.now();
    
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    const duration = Date.now() - startTime;
    
    console.log(`✅ Response received in ${duration}ms`);
    console.log("Response status:", res.status);
    console.log("Response statusText:", res.statusText);
    console.log("Response headers:", Object.fromEntries(res.headers.entries()));
    
    if (!res.ok) {
      console.error("❌ Response not OK - status:", res.status);
      let err;
      try {
        err = await res.json();
        console.error("Error response body:", err);
      } catch (parseError) {
        console.error("Could not parse error response");
        err = { detail: `HTTP ${res.status}: ${res.statusText}` };
      }
      throw new Error(err.detail || `Request failed with status ${res.status}`);
    }
    
    console.log("Parsing successful response...");
    const data = await res.json();
    console.log("✅ Response parsed successfully");
    console.log("Data keys:", Object.keys(data));
    console.log("=== explainSQL SUCCESS ===");
    
    return data;
    
  } catch (err: any) {
    console.error("=== explainSQL ERROR ===");
    console.error("Error type:", err.constructor.name);
    console.error("Error name:", err.name);
    console.error("Error message:", err.message);
    console.error("Error stack:", err.stack);
    
    // Provide specific error messages based on error type
    if (err.name === 'AbortError') {
      throw new Error("⏱️ Request timed out after 30 seconds. Railway backend might be waking up (cold start). Please try again.");
    } else if (err.message === 'Failed to fetch') {
      throw new Error("🌐 Network error: Could not connect to server. Check your internet connection.");
    } else if (err.message.includes('NetworkError')) {
      throw new Error("🌐 Network error: Unable to reach the server.");
    } else if (err.message.includes('CORS')) {
      throw new Error("🔒 CORS error: Server configuration issue.");
    } else {
      throw err;
    }
  }
}