import { useRef, useState, useEffect, useCallback } from "react";

import Toolbar from "./Toolbar";
import EditorContent from "./EditorContent";

const RichTextEditor = ({ htmlData, setHtmlData }) => {
  const editorRef = useRef(null);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isRecording, setIsRecording] = useState(true);
  const [isCodeView, setIsCodeView] = useState(false);

  const fileInputRef = useRef(null);

  // Initialize editor with empty content or provided htmlData
  const selectionRange = useRef(null);

  const isFirstLoad = useRef(true);

  useEffect(() => {
    if (!editorRef.current) return;
    if (isFirstLoad.current) {
      editorRef.current.innerHTML = htmlData || "<p><br></p>";
      setHistory([editorRef.current.innerHTML]);
      setHistoryIndex(0);
      isFirstLoad.current = false;
    }
  }, []);

  useEffect(() => {
    if (!isCodeView && editorRef.current) {
      if (editorRef.current.innerHTML !== htmlData) {
        editorRef.current.innerHTML = htmlData;
      }
    }
  }, [isCodeView, htmlData]);

  useEffect(() => {
    // if (editorRef.current) {
    //   if (htmlData && !editorRef.current.innerHTML) {
    //     editorRef.current.innerHTML = htmlData;
    //   } else if (!editorRef.current.innerHTML) {
    //     editorRef.current.innerHTML = "<p><br></p>";
    //   }
   
    //   setHistory([editorRef.current.innerHTML]);
    //   setHistoryIndex(0);
    // }

    const checkSelection = () => {
      const selection = window.getSelection();
      if (
        selection.rangeCount > 0 &&
        editorRef.current &&
        editorRef.current.contains(selection.anchorNode)
      ) {
        // Clone the range so it doesn't get mutated/invalidated easily
        selectionRange.current = selection.getRangeAt(0).cloneRange();
      }
    };

    const editorElement = editorRef.current;
    if (editorElement) {
      editorElement.addEventListener("mouseup", checkSelection);
      editorElement.addEventListener("keyup", checkSelection);
      editorElement.addEventListener("input", checkSelection);
    }

    document.addEventListener("selectionchange", checkSelection);

    return () => {
      if (editorElement) {
        editorElement.removeEventListener("mouseup", checkSelection);
        editorElement.removeEventListener("keyup", checkSelection);
        editorElement.removeEventListener("input", checkSelection);
      }
      document.removeEventListener("selectionchange", checkSelection);
    };
  }, []);

  // Save to history for undo/redo
  const saveToHistory = useCallback(
    (content) => {
      if (!isRecording) return;

      setHistory((prev) => {
        const newHistory = prev.slice(0, historyIndex + 1);
        newHistory.push(content);
        // Limit history to 50 items
        if (newHistory.length > 50) {
          newHistory.shift();
          return newHistory;
        }
        return newHistory;
      });

      setHistoryIndex((prev) => {
        const newIndex = Math.min(prev + 1, 49);
        return newIndex;
      });
    },
    [historyIndex, isRecording],
  );

  // Handle input changes
  const handleInput = useCallback(() => {
    if (!editorRef.current) return;
    const content = editorRef.current.innerHTML;

    // Update parent state if function is provided
    if (setHtmlData) {
      setHtmlData(content);
    }

    // Debounce history saving
    clearTimeout(window.editorHistoryTimeout);
    window.editorHistoryTimeout = setTimeout(() => {
      saveToHistory(content);
    }, 500);
  }, [saveToHistory, setHtmlData]);

  // Undo functionality
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      setIsRecording(false);
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      if (editorRef.current) {
        editorRef.current.innerHTML = history[newIndex];
        if (setHtmlData) setHtmlData(history[newIndex]);
      }
      setTimeout(() => setIsRecording(true), 100);
    }
  }, [historyIndex, history, setHtmlData]);

  // Redo functionality
  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setIsRecording(false);
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      if (editorRef.current) {
        editorRef.current.innerHTML = history[newIndex];
        if (setHtmlData) setHtmlData(history[newIndex]);
      }
      setTimeout(() => setIsRecording(true), 100);
    }
  }, [historyIndex, history, setHtmlData]);

  // Execute command helper
  const executeCommand = useCallback(
    (command, value = null) => {
      if (editorRef.current) {
        editorRef.current.focus();

        if (selectionRange.current) {
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(selectionRange.current);
        }
      }
      if (command === "fontSize") {
        document.execCommand("fontSize", false, 7);
        const editor = editorRef.current;
        const fonts = editor.querySelectorAll('font[size="7"]');
        fonts.forEach((font) => {
          const span = document.createElement("span");
          span.style.fontSize = value + "px";
          span.innerHTML = font.innerHTML;
          font.replaceWith(span);
        });
      } else {
        document.execCommand(command, false, value);
      }
      handleInput();
    },
    [handleInput],
  );

  // Format text wrapper
  const formatText = useCallback(
    (command, value = null) => {
      console.log(command, value);
      executeCommand(command, value);
    },
    [executeCommand],
  );

  // Create link
  const createLink = useCallback(() => {
    const url = prompt("Enter URL:");
    if (url) {
      executeCommand("createLink", url);
    }
  }, [executeCommand]);

  // Insert horizontal rule
  const insertHorizontalRule = useCallback(() => {
    executeCommand("insertHorizontalRule");
  }, [executeCommand]);

  // Handle Unlink
  const handleUnlink = useCallback(() => {
    executeCommand("unlink");
  }, [executeCommand]);

  // Toggle Code View
  const toggleCodeView = useCallback(() => {
    setIsCodeView((prev) => !prev);
  }, []);

  // Insert image from file
  const insertImageFromFile = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  // Handle file selection
  const handleFileSelect = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (file && file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = document.createElement("img");
          img.src = event.target.result;
          img.style.maxWidth = "100%";
          img.style.height = "auto";
          img.style.borderRadius = "8px";
          img.style.margin = "10px 0";

          // Use saved selection range to insert at cursor position
          if (selectionRange.current) {
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(selectionRange.current);
            const range = selection.getRangeAt(0);
            range.deleteContents();
            range.insertNode(img);
            range.setStartAfter(img);
            range.setEndAfter(img);
            selection.removeAllRanges();
            selection.addRange(range);
          } else {
            // Fallback if no saved range
            editorRef.current.appendChild(img);
          }
          handleInput();
        };
        reader.readAsDataURL(file);
      }
      e.target.value = "";
    },
    [handleInput],
  );

  // Insert image from URL
  const insertImageFromUrl = useCallback(() => {
    const url = prompt("Enter image URL:");
    if (url) {
      const img = document.createElement("img");
      img.src = url;
      img.style.maxWidth = "100%";
      img.style.height = "auto";
      img.style.borderRadius = "8px";
      img.style.margin = "10px 0";

      // Use saved selection range to insert at cursor position
      if (selectionRange.current) {
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(selectionRange.current);
        const range = selection.getRangeAt(0);
        range.deleteContents();
        range.insertNode(img);
        range.setStartAfter(img);
        range.setEndAfter(img);
        selection.removeAllRanges();
        selection.addRange(range);
      } else {
        // Fallback if no saved range
        editorRef.current.appendChild(img);
      }
      handleInput();
    }
  }, [handleInput]);

  // Insert video from URL
  const insertVideo = useCallback(() => {
    const url = prompt("Enter video URL (YouTube, Vimeo):");
    if (url) {
      let embedUrl = url;
      if (url.includes("youtube.com") || url.includes("youtu.be")) {
        const videoId = url.includes("youtu.be")
          ? url.split("/").pop()
          : new URL(url).searchParams.get("v");
        embedUrl = `https://www.youtube.com/embed/${videoId}`;
      } else if (url.includes("vimeo.com")) {
        const videoId = url.split("/").pop();
        embedUrl = `https://player.vimeo.com/video/${videoId}`;
      }

      const iframe = document.createElement("iframe");
      iframe.src = embedUrl;
      iframe.style.width = "100%";
      iframe.style.height = "315px"; // standard height
      iframe.style.border = "none";
      iframe.setAttribute("allowfullscreen", "");

      const container = document.createElement("div");
      container.className =
        "video-container my-4 relative pb-[56.25%] h-0 overflow-hidden rounded-lg";
      iframe.className = "absolute top-0 left-0 w-full h-full";
      container.appendChild(iframe);

      // Use saved selection range to insert at cursor position
      if (selectionRange.current) {
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(selectionRange.current);
        const range = selection.getRangeAt(0);
        range.deleteContents();
        range.insertNode(container);
        range.setStartAfter(container);
        range.setEndAfter(container);
        selection.removeAllRanges();
        selection.addRange(range);
      } else {
        // Fallback if no saved range
        editorRef.current.appendChild(container);
      }

      handleInput();
    }
  }, [handleInput]);

  // Get HTML output
  const getHTML = useCallback(() => {
    return editorRef.current ? editorRef.current.innerHTML : "";
  }, []);

  // Handle keyboard shortcuts
  const handleKeyDown = useCallback(
    (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === "z" && !e.shiftKey) {
          e.preventDefault();
          handleUndo();
        } else if ((e.key === "z" && e.shiftKey) || e.key === "y") {
          e.preventDefault();
          handleRedo();
        } else if (e.key === "b") {
          e.preventDefault();
          formatText("bold");
        } else if (e.key === "i") {
          e.preventDefault();
          formatText("italic");
        } else if (e.key === "u") {
          e.preventDefault();
          formatText("underline");
        }
      }
    },
    [handleUndo, handleRedo, formatText],
  );

  return (
    <div className="w-full max-w-6xl mx-auto">
      <Toolbar
        formatText={formatText}
        createLink={createLink}
        insertImageFromFile={insertImageFromFile}
        insertImageFromUrl={insertImageFromUrl}
        insertVideo={insertVideo}
        handleUndo={handleUndo}
        handleRedo={handleRedo}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        toggleCodeView={toggleCodeView}
        isCodeView={isCodeView}
        handleUnlink={handleUnlink}
        insertHorizontalRule={insertHorizontalRule}
      />

      {isCodeView ? (
        <textarea
          className="w-full h-full min-h-[500px] p-8 outline-none border border-gray-300 rounded-lg shadow-sm bg-gray-50 font-mono text-sm resize-y"
          value={htmlData}
          onChange={(e) => setHtmlData(e.target.value)}
        />
      ) : (
        <EditorContent
          editorRef={editorRef}
          handleInput={handleInput}
          handleKeyDown={handleKeyDown}
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleFileSelect}
      />

      <div className="flex justify-center mt-6 animate-fade-in-up">
        {/* ... return code from getHTML logic is fine ... */}
        <button
          className="flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0 rounded-lg text-base font-semibold cursor-pointer transition-all shadow-md relative overflow-hidden hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0"
          onClick={() => {
            const html = getHTML();
            console.log("HTML Output:", html);
            navigator.clipboard.writeText(html);
            alert("HTML copied to clipboard!");
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
          Copy HTML
        </button>
      </div>
    </div>
  );
};

export default RichTextEditor;
