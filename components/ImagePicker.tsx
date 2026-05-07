"use client";

import { useRef, useState, DragEvent } from "react";
import { getToken } from "@/lib/api-client";

interface Props {
  images: string[];
  onChange: (images: string[]) => void;
  max?: number;
}

export default function ImagePicker({ images, onChange, max = 12 }: Props) {
  const [draft, setDraft] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showUrl, setShowUrl] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const remove = (idx: number) => {
    const next = images.slice();
    next.splice(idx, 1);
    onChange(next);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const next = images.slice();
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  const setCover = (idx: number) => {
    if (idx === 0) return;
    const next = images.slice();
    const [picked] = next.splice(idx, 1);
    next.unshift(picked);
    onChange(next);
  };

  const addUrl = () => {
    const url = draft.trim();
    if (!url) return;
    if (!/^(https?|data):/.test(url)) {
      setError("URL phải bắt đầu bằng http(s):// hoặc data:");
      return;
    }
    if (images.length >= max) {
      setError(`Tối đa ${max} ảnh.`);
      return;
    }
    onChange([...images, url]);
    setDraft("");
    setError(null);
  };

  const uploadFiles = async (fileList: FileList | File[]) => {
    setError(null);
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (!files.length) {
      setError("Vui lòng chọn file ảnh (jpg, png, webp, gif, avif).");
      return;
    }
    if (images.length + files.length > max) {
      setError(`Tối đa ${max} ảnh — đã có ${images.length}, đang thêm ${files.length}.`);
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      const formData = new FormData();
      files.forEach((f) => formData.append("files", f));

      const token = getToken();

      const xhr = new XMLHttpRequest();
      const result = await new Promise<{ urls: string[] }>((resolve, reject) => {
        xhr.open("POST", "/api/upload");
        if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);

        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) {
            setProgress(Math.round((ev.loaded / ev.total) * 100));
          }
        };

        xhr.onload = () => {
          try {
            const json = JSON.parse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300 && json.ok) {
              resolve(json.data);
            } else {
              reject(new Error(json?.error?.message || `HTTP ${xhr.status}`));
            }
          } catch {
            reject(new Error("Phản hồi không hợp lệ từ máy chủ."));
          }
        };
        xhr.onerror = () => reject(new Error("Lỗi mạng khi upload."));
        xhr.send(formData);
      });

      onChange([...images, ...result.urls]);
      setProgress(100);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload thất bại.");
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 600);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (uploading) return;
    if (e.dataTransfer.files?.length) {
      uploadFiles(e.dataTransfer.files);
    }
  };

  const remaining = Math.max(0, max - images.length);

  return (
    <div style={{ display: "grid", gap: 14 }}>
      {/* === Image grid === */}
      {images.length > 0 && (
        <div className="imgpicker">
          {images.map((src, i) => (
            <div key={i} className="imgpicker-cell">
              <img src={src} alt={`Ảnh ${i + 1}`} />
              <button
                type="button"
                className="remove"
                aria-label="Xoá"
                onClick={() => remove(i)}
                title="Xoá ảnh này"
              >
                ✕
              </button>
              {i === 0 ? (
                <span className="imgpicker-cover-badge">Ảnh bìa</span>
              ) : (
                <button
                  type="button"
                  onClick={() => setCover(i)}
                  className="imgpicker-set-cover"
                  title="Đặt làm ảnh bìa"
                >
                  ★ Bìa
                </button>
              )}
              <div className="imgpicker-arrows">
                <button
                  type="button"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  aria-label="Di chuyển trái"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === images.length - 1}
                  aria-label="Di chuyển phải"
                >
                  ›
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* === Drop zone === */}
      <div
        className={`imgpicker-drop${isDragging ? " is-dragging" : ""}${
          uploading ? " is-uploading" : ""
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          if (!uploading) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => !uploading && fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !uploading) {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          style={{ display: "none" }}
          onChange={(e) => e.target.files && uploadFiles(e.target.files)}
          disabled={uploading || remaining === 0}
        />

        {uploading ? (
          <div className="imgpicker-drop-inner">
            <div className="imgpicker-spinner" />
            <strong>Đang tải lên... {progress}%</strong>
            <div className="imgpicker-progress">
              <div className="imgpicker-progress-bar" style={{ width: `${progress}%` }} />
            </div>
          </div>
        ) : remaining === 0 ? (
          <div className="imgpicker-drop-inner imgpicker-drop-disabled">
            <strong>Đã đạt giới hạn {max} ảnh</strong>
            <span>Xoá bớt ảnh để thêm ảnh mới.</span>
          </div>
        ) : (
          <div className="imgpicker-drop-inner">
            <div className="imgpicker-drop-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
              </svg>
            </div>
            <strong>Kéo &amp; thả ảnh vào đây hoặc bấm để chọn</strong>
            <span>JPG, PNG, WEBP, GIF · tối đa 5 MB / ảnh · {remaining} ảnh còn lại</span>
          </div>
        )}
      </div>

      {/* === Or paste URL === */}
      <button
        type="button"
        className="imgpicker-toggle-url"
        onClick={() => setShowUrl((v) => !v)}
      >
        {showUrl ? "Ẩn" : "Hoặc dán URL ảnh từ web"}
        <span style={{ transition: "transform .2s", transform: showUrl ? "rotate(180deg)" : "rotate(0)" }}>▾</span>
      </button>

      {showUrl && (
        <div style={{ display: "flex", gap: 8 }}>
          <input
            type="url"
            placeholder="https://images.unsplash.com/..."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addUrl();
              }
            }}
            disabled={images.length >= max}
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={addUrl}
            disabled={images.length >= max}
          >
            + Thêm
          </button>
        </div>
      )}

      {error && <div className="imgpicker-error">⚠ {error}</div>}

      <small style={{ color: "var(--text-soft)", lineHeight: 1.6 }}>
        Tối đa <strong>{max}</strong> ảnh. <strong>Ảnh đầu tiên</strong> sẽ là ảnh bìa
        — bạn có thể bấm <em>★ Bìa</em> trên ảnh khác để đổi.
      </small>
    </div>
  );
}
