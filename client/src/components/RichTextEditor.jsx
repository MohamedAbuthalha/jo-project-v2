import React, { useMemo, useRef, useState, useCallback } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { api } from "../lib/api";
import { useNotification } from "../contexts/NotificationContext";

export function RichTextEditor({ value, onChange }) {
  const quillRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const { notify } = useNotification();

  const insertImage = useCallback((url) => {
    const editor = quillRef.current?.getEditor();
    if (!editor) return;

    const range = editor.getSelection(true);
    editor.insertEmbed(range.index, "image", url);
    editor.setSelection(range.index + 1);
  }, []);

  const uploadFile = useCallback(async (file) => {
    const formData = new FormData();
    formData.append("image", file);

    const res = await api.post("/uploads/image", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });

    return res.data.url;
  }, []);

  const handleImageUpload = useCallback(() => {
    if (uploading) return;

    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;

      setUploading(true);
      try {
        const url = await uploadFile(file);
        insertImage(url);
        notify("Image uploaded successfully", "success");
      } catch (e) {
        const message = e?.response?.data?.message || "Image upload failed";
        notify(message, "error");
      } finally {
        setUploading(false);
      }
    };

    input.click();
  }, [uploading, uploadFile, insertImage, notify]);

  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, false] }],
          ["bold", "italic", "underline", "strike"],
          [{ list: "ordered" }, { list: "bullet" }],
          ["blockquote", "code-block"],
          ["link", "image"],
          ["clean"]
        ],
        handlers: {
          image: handleImageUpload
        }
      }
    }),
    [handleImageUpload]
  );

  return (
    <div className="rich-editor-wrapper">
      <ReactQuill
        ref={quillRef}
        value={value}
        onChange={onChange}
        theme="snow"
        modules={modules}
        placeholder="Start writing your content..."
      />

      {uploading && (
        <div className="rich-editor-overlay">
          <div className="rich-editor-spinner" />
          <span>Uploading image...</span>
        </div>
      )}
    </div>
  );
}