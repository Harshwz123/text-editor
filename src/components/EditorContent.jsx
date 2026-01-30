const EditorContent = ({ editorRef, handleInput, handleKeyDown }) => {
    return (
        <div className="min-h-[500px] border border-gray-300 rounded-lg shadow-sm bg-white overflow-hidden">
            <div
                ref={editorRef}
                className="w-full h-full min-h-[500px] p-8 outline-none prose prose-lg max-w-none"
                contentEditable
                onInput={handleInput}
                onKeyDown={handleKeyDown}
                spellCheck="true"
                data-placeholder="Start creating your content here..."
            />
        </div>
    );
};

export default EditorContent;
