/**
 * Format bytes to human-readable format
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted size string
 */
export function formatBytes(bytes) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

/**
 * Get emoji icon for file type
 * @param {string} filename - Name of the file
 * @returns {string} Emoji icon
 */
export function getFileIcon(filename) {
  const ext = filename.split(".").pop().toLowerCase();
  const icons = {
    // Images
    jpg: "🖼️",
    jpeg: "🖼️",
    png: "🖼️",
    gif: "🖼️",
    webp: "🖼️",
    svg: "🖼️",
    // Documents
    pdf: "📄",
    doc: "📝",
    docx: "📝",
    txt: "📝",
    json: "📋",
    // Video
    mp4: "🎬",
    mkv: "🎬",
    mov: "🎬",
    avi: "🎬",
    // Audio
    mp3: "🎵",
    wav: "🎵",
    m4a: "🎵",
    flac: "🎵",
    // Archives
    zip: "🗜️",
    rar: "🗜️",
    "7z": "🗜️",
    tar: "🗜️",
    // Code
    js: "💻",
    py: "💻",
    jsx: "💻",
    tsx: "💻",
    ts: "💻",
    html: "🌐",
    css: "🎨",
  };
  return icons[ext] || "📁";
}

/**
 * Trigger file download
 * @param {Blob} blob - File blob
 * @param {string} filename - Download filename
 */
export function downloadFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Copy text to clipboard
 * @param {string} text - Text to copy
 * @returns {Promise<void>}
 */
export async function copyToClipboard(text) {
  await navigator.clipboard.writeText(text);
}
