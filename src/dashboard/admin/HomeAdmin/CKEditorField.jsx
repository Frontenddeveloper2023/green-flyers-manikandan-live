// src/dashboard/admin/HomeAdmin/CKEditorField.jsx
import React, { useEffect, useRef, useState } from "react";

/**
 * Custom Base64 Upload Adapter for CKEditor 5
 * Reads chosen or dropped image files as base64 data URLs directly into the content
 */
class Base64UploadAdapter {
  constructor(loader) {
    this.loader = loader;
  }

  upload() {
    return this.loader.file.then(
      (file) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            resolve({ default: reader.result });
          };
          reader.onerror = (error) => reject(error);
          reader.onabort = () => reject();
          reader.readAsDataURL(file);
        })
    );
  }

  abort() {
    // No-op
  }
}

function Base64UploadAdapterPlugin(editor) {
  editor.plugins.get("FileRepository").createUploadAdapter = (loader) => {
    return new Base64UploadAdapter(loader);
  };
}

/**
 * Robust CKEditor 5 React wrapper with intuitive Image Size & Alignment controls.
 */
const CKEditorField = ({ value, onChange, placeholder = "Write your blog content here..." }) => {
  const containerRef = useRef(null);
  const editorInstanceRef = useRef(null);
  const [selectedImageEl, setSelectedImageEl] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const initEditor = async () => {
      try {
        const ClassicEditor = (await import("@ckeditor/ckeditor5-build-classic")).default;
        if (!isMounted || !containerRef.current) return;

        // Destroy previous instance if any
        if (editorInstanceRef.current) {
          try {
            await editorInstanceRef.current.destroy();
          } catch {
            // ignore
          }
          editorInstanceRef.current = null;
        }

        const editor = await ClassicEditor.create(containerRef.current, {
          placeholder,
          extraPlugins: [Base64UploadAdapterPlugin],
          toolbar: [
            "heading",
            "|",
            "bold",
            "italic",
            "link",
            "bulletedList",
            "numberedList",
            "|",
            "outdent",
            "indent",
            "|",
            "imageUpload",
            "blockQuote",
            "insertTable",
            "mediaEmbed",
            "undo",
            "redo",
          ],
          image: {
            toolbar: [
              "imageStyle:inline",
              "imageStyle:block",
              "imageStyle:side",
              "|",
              "imageStyle:wrapText",
              "imageStyle:breakText",
              "|",
              "toggleImageCaption",
              "imageTextAlternative",
            ],
          },
        });

        if (!isMounted) {
          editor.destroy();
          return;
        }

        editorInstanceRef.current = editor;

        if (value && typeof value === "string") {
          editor.setData(value);
        }

        editor.model.document.on("change:data", () => {
          const data = editor.getData();
          if (onChange) {
            onChange(data);
          }
        });

        // Listen for image selection in the editor DOM to show quick resizing bar
        const editableElement = editor.ui.view.editable.element;
        if (editableElement) {
          editableElement.addEventListener("click", (e) => {
            const figure = e.target.closest("figure.image") || e.target.closest("img");
            if (figure) {
              const img = figure.tagName === "IMG" ? figure : figure.querySelector("img");
              setSelectedImageEl(img || figure);
            } else {
              setSelectedImageEl(null);
            }
          });
        }
      } catch (err) {
        console.warn("CKEditor failed to initialize in classic mode, falling back to rich text editor", err);
      }
    };

    initEditor();

    return () => {
      isMounted = false;
      if (editorInstanceRef.current) {
        editorInstanceRef.current.destroy().catch(() => {});
        editorInstanceRef.current = null;
      }
    };
  }, []);

  // Update external data changes if different
  useEffect(() => {
    if (editorInstanceRef.current && value !== undefined) {
      const currentData = editorInstanceRef.current.getData();
      if (value !== currentData) {
        editorInstanceRef.current.setData(value || "");
      }
    }
  }, [value]);

  // Apply custom size (percentage or pixel width) to the selected image
  const handleApplySize = (widthPercent) => {
    if (!editorInstanceRef.current) return;
    const editor = editorInstanceRef.current;
    const modelSelection = editor.model.document.selection;
    const selectedElement = modelSelection.getSelectedElement();

    if (selectedElement && (selectedElement.name === "imageBlock" || selectedElement.name === "imageInline")) {
      editor.model.change((writer) => {
        if (widthPercent === "100%") {
          writer.removeAttribute("style", selectedElement);
          writer.removeAttribute("width", selectedElement);
        } else {
          writer.setAttribute("style", `width: ${widthPercent}; margin: 0 auto; display: block;`, selectedElement);
        }
      });
      if (onChange) {
        onChange(editor.getData());
      }
    } else if (selectedImageEl) {
      selectedImageEl.style.width = widthPercent;
      selectedImageEl.style.height = "auto";
      selectedImageEl.style.margin = "0 auto";
      selectedImageEl.style.display = "block";
      const figure = selectedImageEl.closest("figure");
      if (figure) {
        figure.style.width = widthPercent;
        figure.style.margin = "0 auto";
      }
      if (onChange) {
        onChange(editor.getData());
      }
    }
  };

  return (
    <div className="ckeditor-wrapper">
      {/* Quick Image Resize Toolbar: pops up when an image is clicked */}
      {selectedImageEl && (
        <div className="flex items-center gap-2 mb-2 p-2 bg-emerald-50 border border-emerald-300 rounded-lg text-xs font-semibold text-emerald-900 shadow-xs animate-in fade-in">
          <span>Selected Image Size:</span>
          <button
            type="button"
            onClick={() => handleApplySize("25%")}
            className="px-2 py-1 bg-white hover:bg-emerald-600 hover:text-white border border-emerald-300 rounded-md transition-colors"
          >
            Small (25%)
          </button>
          <button
            type="button"
            onClick={() => handleApplySize("50%")}
            className="px-2 py-1 bg-white hover:bg-emerald-600 hover:text-white border border-emerald-300 rounded-md transition-colors"
          >
            Medium (50%)
          </button>
          <button
            type="button"
            onClick={() => handleApplySize("75%")}
            className="px-2 py-1 bg-white hover:bg-emerald-600 hover:text-white border border-emerald-300 rounded-md transition-colors"
          >
            Large (75%)
          </button>
          <button
            type="button"
            onClick={() => handleApplySize("100%")}
            className="px-2 py-1 bg-white hover:bg-emerald-600 hover:text-white border border-emerald-300 rounded-md transition-colors"
          >
            Full Width (100%)
          </button>
          <button
            type="button"
            onClick={() => setSelectedImageEl(null)}
            className="ml-auto text-gray-400 hover:text-gray-700 font-bold px-1"
            title="Deselect image"
          >
            ✕
          </button>
        </div>
      )}

      <div ref={containerRef} />
      <style>{`
        .ckeditor-wrapper .ck-editor__editable_inline {
          min-height: 280px;
          max-height: 520px;
          border-bottom-left-radius: 8px !important;
          border-bottom-right-radius: 8px !important;
          font-size: 14.5px;
          color: #333333;
          line-height: 1.6;
        }
        .ckeditor-wrapper .ck-editor__editable_inline .image {
          margin: 1em 0;
          clear: both;
        }
        .ckeditor-wrapper .ck-editor__editable_inline .image-style-side {
          float: right;
          margin-left: 1.5em;
          max-width: 50% !important;
        }
        .ckeditor-wrapper .ck-editor__editable_inline .image-style-align-left,
        .ckeditor-wrapper .ck-editor__editable_inline .image-style-block-align-left {
          float: left;
          margin-right: 1.5em;
          max-width: 50% !important;
        }
        .ckeditor-wrapper .ck-editor__editable_inline .image-style-align-right,
        .ckeditor-wrapper .ck-editor__editable_inline .image-style-block-align-right {
          float: right;
          margin-left: 1.5em;
          max-width: 50% !important;
        }
        .ckeditor-wrapper .ck-editor__editable_inline .image-style-block {
          margin-left: auto;
          margin-right: auto;
          text-align: center;
          display: block;
        }
        .ckeditor-wrapper .ck-toolbar {
          border-top-left-radius: 8px !important;
          border-top-right-radius: 8px !important;
          background-color: #f8fafc !important;
          border-color: #e2e8f0 !important;
        }
        .ckeditor-wrapper .ck.ck-editor__main>.ck-editor__editable:focus {
          border-color: #2e7d32 !important;
          box-shadow: 0 0 0 2px rgba(46, 125, 50, 0.2) !important;
        }
      `}</style>
    </div>
  );
};

export default CKEditorField;
