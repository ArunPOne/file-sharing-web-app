"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    fetchFiles();
  }, []);

  async function fetchFiles() {
    const token = localStorage.getItem("token");
    console.log("token (fetchFiles)", token);
    try {
      const res = await fetch("/api/files", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setList(data.files || []);
    } catch (err) {
      console.error("fetchFiles error", err);
    }
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files && e.target.files[0];
    setFile(f || null);
  }

  function onChooseClick() {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    } else {
      const el = document.getElementById(
        "fileInput"
      ) as HTMLInputElement | null;
      if (el) el.click();
      else console.warn("file input not found");
    }
  }

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return alert("Please choose a file first.");
    const token = localStorage.getItem("token");
    if (!token) return alert("No token found. Please login again.");

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert("Uploaded");
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        fetchFiles();
      } else {
        console.error("Upload error:", data);
        alert(data.error || data.message || "Upload failed");
      }
    } catch (err) {
      console.error("Upload exception:", err);
      alert("Upload failed (see console)");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">File Manager</h1>
          <Link 
            href="/" 
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
          >
            Home
          </Link>
        </div>

        {/* Upload Section */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Upload New File</h2>
          
          <form onSubmit={upload}>
            <input
              id="fileInput"
              ref={fileInputRef}
              type="file"
              style={{ display: "none" }}
              onChange={onFileChange}
              name="file"
              accept="*/*"
            />

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <label
                htmlFor="fileInput"
                className="px-6 py-3 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition font-medium"
              >
                Choose File
              </label>

              <div className="flex-1">
                {file ? (
                  <div className="bg-gray-100 p-3 rounded-lg">
                    <p className="text-sm font-medium text-gray-700">{file.name}</p>
                    <p className="text-xs text-gray-500">{Math.round(file.size / 1024)} KB</p>
                  </div>
                ) : (
                  <p className="text-gray-500 italic">No file selected</p>
                )}
              </div>

              <button
                type="submit"
                disabled={!file || loading}
                className={`px-6 py-3 rounded-lg text-white font-medium transition ${
                  !file || loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {loading ? "Uploading..." : "Upload"}
              </button>
            </div>
          </form>
        </div>

        {/* Files List Section */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Files</h2>
          
          {list.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No files uploaded yet</p>
          ) : (
            <div className="space-y-3">
              {list.map((f) => (
                <div 
                  key={f.id} 
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <div>
                    <p className="font-medium text-gray-800">{f.filename}</p>
                    <p className="text-sm text-gray-500">{Math.round(f.size / 1024)} KB</p>
                  </div>
                  
                  <button
                    className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition"
                    onClick={() => {
                      const token = localStorage.getItem("token");
                      window.open(`/api/download/${f.id}?token=${token}`, "_blank");
                    }}
                  >
                    Download
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}