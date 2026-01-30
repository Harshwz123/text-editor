import RichTextEditor from "./components/RichTextEditor";
import { useState } from "react";

function App() {
  const [htmlData, setHtmlData] = useState("");
  const hideTools = [];
  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-white">
      <RichTextEditor htmlData={htmlData} setHtmlData={setHtmlData} hideTools={hideTools} />
    </div>
  );
}

export default App;
