import React, { useState } from "react";
import { X, Cloud, Shield, Server, Upload } from "lucide-react";
import "./ConnectionModal.css";

/**
 * Parse a Redis connection URL into its components
 * Supports formats:
 * - redis://host:port
 * - redis://password@host:port
 * - redis://username:password@host:port
 * - redis://:password@host:port
 */
function parseRedisUrl(url) {
  let host = "127.0.0.1";
  let port = "6379";
  let username = "";
  let password = "";

  try {
    // Remove the redis:// or rediss:// prefix
    let cleanUrl = url.replace(/^rediss?:\/\//, "");

    // Check if there's authentication (@ symbol present)
    if (cleanUrl.includes("@")) {
      const atIndex = cleanUrl.lastIndexOf("@");
      const authPart = cleanUrl.substring(0, atIndex);
      const addressPart = cleanUrl.substring(atIndex + 1);

      // Parse auth part - could be "password", ":password", "username:password"
      if (authPart.includes(":")) {
        const colonIndex = authPart.indexOf(":");
        username = authPart.substring(0, colonIndex);
        password = authPart.substring(colonIndex + 1);
      } else {
        // Single value without colon - treat as username (like "default")
        username = authPart;
      }

      cleanUrl = addressPart;
    }

    // Parse host:port from the remaining address
    // Handle IPv6 addresses like [::1]:6379
    if (cleanUrl.startsWith("[")) {
      const bracketEnd = cleanUrl.indexOf("]");
      if (bracketEnd !== -1) {
        host = cleanUrl.substring(1, bracketEnd);
        const afterBracket = cleanUrl.substring(bracketEnd + 1);
        if (afterBracket.startsWith(":")) {
          port = afterBracket.substring(1);
        }
      }
    } else if (cleanUrl.includes(":")) {
      const lastColonIndex = cleanUrl.lastIndexOf(":");
      host = cleanUrl.substring(0, lastColonIndex);
      port = cleanUrl.substring(lastColonIndex + 1);
    } else {
      host = cleanUrl || "127.0.0.1";
    }

    // Remove any path/query from port
    port = port.split("/")[0].split("?")[0] || "6379";
  } catch (e) {
    console.error("Error parsing Redis URL:", e);
  }

  return { host, port, username, password };
}

const ConnectionModal = ({ isOpen, onClose, onConnect, onSettingsClick, onTestConnection }) => {
  const [url, setUrl] = useState("redis://127.0.0.1:6379");
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    setIsLoading(true);
    setIsVerifying(true);

    const parsed = parseRedisUrl(url);

    // First verify the connection works
    try {
      const testResult = await onTestConnection(parsed, true); // silent mode

      if (!testResult.success) {
        setIsLoading(false);
        setIsVerifying(false);
        return; // Toast will be shown by the parent
      }
    } catch (e) {
      setIsLoading(false);
      setIsVerifying(false);
      return;
    }

    setIsVerifying(false);

    // Connection verified, now save
    await onConnect({
      name: `${parsed.host}:${parsed.port}`,
      host: parsed.host,
      port: parsed.port,
      username: parsed.username || null,
      password: parsed.password || null,
    });
    setIsLoading(false);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Add Database</h2>
          <button onClick={onClose} className="close-btn">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="url-input-section">
            <label>Connection URL ⓘ</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="url-input"
              placeholder="redis://user:password@host:port"
            />
          </div>

          <div className="form-actions">
            <button
              className="test-connection"
              onClick={() => {
                const parsed = parseRedisUrl(url);
                onTestConnection(parsed);
              }}
            >
              Test Connection
            </button>
            <div className="action-buttons">
              <button
                className="btn-secondary"
                onClick={() => {
                  const parsed = parseRedisUrl(url);
                  onSettingsClick(parsed);
                }}
              >
                Connection Settings
              </button>
              <button className="btn-primary" onClick={handleSubmit} disabled={isLoading}>
                {isLoading ? (isVerifying ? "Verifying..." : "Adding...") : "Add Database"}
              </button>
            </div>
          </div>

          <div className="separator">Or</div>

          <div className="cloud-section">
            <h3>Get started with Redis Cloud account</h3>
            <div className="option-cards">
              <div className="option-card">
                <Cloud size={24} />
                <span>Add databases</span>
              </div>
              <div className="option-card">
                <Cloud size={24} />
                <span>New database</span>
              </div>
            </div>
          </div>

          <div className="more-options">
            <h3>More connectivity options</h3>
            <div className="option-cards">
              <div className="option-card">
                <Shield size={20} />
                <span>Redis Sentinel</span>
              </div>
              <div className="option-card">
                <Server size={20} />
                <span>Redis Software</span>
              </div>
              <div className="option-card">
                <Upload size={20} />
                <span>Import from file</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConnectionModal;
