import { useState } from "react";
import "./App.css";

const baseUrl = import.meta.env.VITE_BACKEND_BASE_URL || "";

function App() {
  const [textToTranslate, setTextToTranslate] = useState("こんにちは");
  const [translatedText, setTranslatedText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchTranslation = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${baseUrl}/translate`, {
        mode: "cors",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToTranslate }),
      });

      if (!response.ok) {
        throw new Error("Translation failed");
      }

      const data = await response.json();
      setTranslatedText(data.translatedText);
    } catch (error) {
      console.error("Error fetching translation:", error);
      setTranslatedText("Error fetching translation");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="App">
      <div className="container">
        <h1>Mini Google Translate</h1>
        <div className="inputarea">
          <p>Enter text to translate:</p>
          <textarea
            placeholder="Enter text here..."
            rows={5}
            cols={50}
            value={textToTranslate}
            onChange={(event) => setTextToTranslate(event.target.value)}
          />
        </div>
        <div className="translatedarea">
          <h2>Translated Text:</h2>
          <textarea
            name="translatedText"
            id="translatedText"
            value={translatedText}
            readOnly
          />
        </div>
        <button
          onClick={fetchTranslation}
          disabled={isLoading}
          className="translate-button"
        >
          {isLoading ? "Translating..." : "Translate"}
        </button>
      </div>
    </div>
  );
}

export default App;
