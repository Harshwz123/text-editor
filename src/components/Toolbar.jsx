import { useRef, useState } from "react";

const Toolbar = ({
  formatText,
  createLink,
  insertImageFromFile,
  insertImageFromUrl,
  insertVideo,
  handleUndo,
  handleRedo,
  canUndo,
  canRedo,
  handleUnlink,
  insertHorizontalRule,
  toggleCodeView,
  isCodeView,
  hideTools,
}) => {
  const [currentFontSize, setCurrentFontSize] = useState("");
  const textColorInputRef = useRef(null);
  const bgColorInputRef = useRef(null);

  const fontFamilies = [
    { value: "Arial", label: "Arial" },
    { value: "Georgia", label: "Georgia" },
    { value: "Times New Roman", label: "Times New Roman" },
    { value: "Courier New", label: "Courier New" },
    { value: "Verdana", label: "Verdana" },
    { value: "Impact", label: "Impact" },
    { value: "Comic Sans MS", label: "Comic Sans MS" },
  ];

  const ToolbarButton = ({ onClick, icon, title, active, disabled }) => (
    <button
      className={`w-9 h-9 flex items-center justify-center border border-gray-200 rounded text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all ${
        active ? "bg-blue-50 text-blue-600 border-blue-200" : ""
      } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      onClick={onClick}
      title={title}
      disabled={disabled}
    >
      {icon}
    </button>
  );
  const fontSizePixels = [8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72];

  return (
    <div className="flex flex-wrap items-center gap-2 p-4 mb-6 border border-gray-200 rounded-xl bg-white shadow-sm z-50 relative">
      <div className="flex items-center gap-1 relative">
        {!hideTools.includes("undo") && (
          <ToolbarButton
            onClick={handleUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
                />
              </svg>
            }
          />
        )}
        {!hideTools.includes("redo") && (
          <ToolbarButton
            onClick={handleRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Y)"
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 10H11a8 8 0 00-8 8v2m18-10l-6 6m6-6l-6-6"
                />
              </svg>
            }
          />
        )}
      </div>

      <div className="w-px h-6 bg-gray-200 mx-2 hidden sm:block"></div>

      <div className="flex items-center gap-1 relative">
        {!hideTools.includes("format") && (
          <select
            className="px-3 py-2 bg-white border border-gray-200 rounded text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all min-w-[120px]"
            onChange={(e) => formatText("formatBlock", e.target.value)}
            defaultValue=""
          >
            <option value="">Paragraph</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
            <option value="h4">Heading 4</option>
            <option value="h5">Heading 5</option>
            <option value="h6">Heading 6</option>
            <option value="blockquote">Quote</option>
            <option value="pre">Code Block</option>
          </select>
        )}

        {!hideTools.includes("font") && (
          <select
            className="px-3 py-2 bg-white border border-gray-200 rounded text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all min-w-[120px]"
            onChange={(e) => formatText("fontName", e.target.value)}
            defaultValue=""
          >
            <option value="">Font Family</option>
            {fontFamilies.map((font) => (
              <option key={font.value} value={font.value}>
                {font.label}
              </option>
            ))}
          </select>
        )}

        {!hideTools.includes("fontSize") && (
          <select
            className="px-3 py-2 bg-white border border-gray-200 rounded text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all min-w-[100px]"
            onChange={(e) => {
              const size = e.target.value;
              setCurrentFontSize(size);
              formatText("fontSize", size);
            }}
            value={currentFontSize}
          >
            <option value="" disabled>
              Size
            </option>
            {fontSizePixels.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="w-px h-6 bg-gray-200 mx-2 hidden sm:block"></div>

      <div className="flex items-center gap-1 relative">
        {!hideTools.includes("bold") && (
          <ToolbarButton
            onClick={() => formatText("bold")}
            title="Bold (Ctrl+B)"
            icon={<strong>B</strong>}
          />
        )}
        {!hideTools.includes("italic") && (
          <ToolbarButton
            onClick={() => formatText("italic")}
            title="Italic (Ctrl+I)"
            icon={<em>I</em>}
          />
        )}
        {!hideTools.includes("underline") && (
          <ToolbarButton
            onClick={() => formatText("underline")}
            title="Underline (Ctrl+U)"
            icon={<u>U</u>}
          />
        )}
        {!hideTools.includes("strikeThrough") && (
          <ToolbarButton
            onClick={() => formatText("strikeThrough")}
            title="Strikethrough"
            icon={<s>S</s>}
          />
        )}

        {!hideTools.includes("textColor") && (
          <div className="relative">
            <button
              className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all font-semibold"
              title="Text Color"
              onClick={() => textColorInputRef.current.click()}
            >
              <span className="font-bold">A</span>
            </button>

            <input
              ref={textColorInputRef}
              type="color"
              className="absolute opacity-0 pointer-events-none"
              onChange={(e) => {
                formatText("foreColor", e.target.value);
              }}
            />
          </div>
        )}
        {!hideTools.includes("backgroundColor") && (
          <div className="relative">
            <button
              className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all font-semibold"
              onClick={() => bgColorInputRef.current.click()}
              title="Background Color"
            >
              <div className="w-4 h-4 bg-yellow-200 border border-gray-300"></div>
            </button>
            <input
              ref={bgColorInputRef}
              type="color"
              className="absolute opacity-0 pointer-events-none"
              onChange={(e) => {
                formatText("hiliteColor", e.target.value);
              }}
            />
          </div>
        )}
      </div>

      <div className="w-px h-6 bg-gray-200 mx-2 hidden sm:block"></div>

      {!hideTools.includes("align") && (
        <>
          <div className="flex items-center gap-1 relative">
            <ToolbarButton
              onClick={() => formatText("justifyLeft")}
              title="Align Left"
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h10M4 18h16"
                  />
                </svg>
              }
            />
            <ToolbarButton
              onClick={() => formatText("justifyCenter")}
              title="Align Center"
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M7 12h10M4 18h16"
                  />
                </svg>
              }
            />
            <ToolbarButton
              onClick={() => formatText("justifyRight")}
              title="Align Right"
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M10 12h10M4 18h16"
                  />
                </svg>
              }
            />
            <ToolbarButton
              onClick={() => formatText("justifyFull")}
              title="Justify"
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              }
            />
          </div>
          <div className="w-px h-6 bg-gray-200 mx-2 hidden sm:block"></div>
        </>
      )}

      <div className="flex items-center gap-1 relative">
        {!hideTools.includes("unorderedList") && (
          <ToolbarButton
            onClick={() => formatText("insertUnorderedList")}
            title="Bullet List"
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
                <circle cx="4" cy="6" r="1" fill="currentColor" />
                <circle cx="4" cy="12" r="1" fill="currentColor" />
                <circle cx="4" cy="18" r="1" fill="currentColor" />
              </svg>
            }
          />
        )}
        {!hideTools.includes("orderedList") && (
          <ToolbarButton
            onClick={() => formatText("insertOrderedList")}
            title="Numbered List"
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
                />
              </svg>
            }
          />
        )}
        {!hideTools.includes("horizontalRule") && (
          <ToolbarButton
            onClick={insertHorizontalRule}
            title="Horizontal Rule"
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <line x1="5" y1="12" x2="19" y2="12" strokeWidth="2" strokeLinecap="round" />
              </svg>
            }
          />
        )}
      </div>

      <div className="w-px h-6 bg-gray-200 mx-2 hidden sm:block"></div>

      <div className="flex items-center gap-1 relative">
        {!hideTools.includes("link") && (
          <ToolbarButton
            onClick={createLink}
            title="Insert Link"
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                />
              </svg>
            }
          />
        )}
        {!hideTools.includes("unlink") && (
          <ToolbarButton
            onClick={handleUnlink}
            title="Unlink"
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a4 4 0 01-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                />
              </svg>
            }
          />
        )}
        {!hideTools.includes("image") && (
          <ToolbarButton
            onClick={insertImageFromFile}
            title="Upload Image"
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            }
          />
        )}
        {!hideTools.includes("webimage") && (
          <ToolbarButton
            onClick={insertImageFromUrl}
            title="Insert Image from URL"
            icon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="lucide lucide-globe-icon lucide-globe"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path>
                <path d="M2 12h20"></path>
              </svg>
            }
          />
        )}
        {!hideTools.includes("video") && (
          <ToolbarButton
            onClick={insertVideo}
            title="Insert Video"
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            }
          />
        )}
      </div>
      <div className="w-px h-6 bg-gray-200 mx-2 hidden sm:block"></div>
      {!hideTools.includes("code") && (
        <div className="flex items-center gap-1 relative">
          <ToolbarButton
            onClick={toggleCodeView}
            active={isCodeView}
            title="Code View"
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <polyline
                  points="16 18 22 12 16 6"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polyline
                  points="8 6 2 12 8 18"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            }
          />
        </div>
      )}
    </div>
  );
};

export default Toolbar;
