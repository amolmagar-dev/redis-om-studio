import React, { useState, useEffect } from "react";
import { X, AlertCircle, Check } from "lucide-react";
import "./DataModal.css";

/**
 * Modal for adding/editing Redis data
 * Supports JSON editing with validation
 */
const DataModal = ({
  isOpen,
  onClose,
  onSave,
  mode = "add", // 'add' | 'edit' | 'clone'
  initialKey = "",
  initialValue = null,
  prefix = "",
  title,
}) => {
  const [keyName, setKeyName] = useState("");
  const [jsonValue, setJsonValue] = useState("{\n  \n}");
  const [jsonError, setJsonError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (mode === "add") {
        setKeyName(prefix ? `${prefix}:` : "");
        setJsonValue("{\n  \n}");
      } else if (mode === "edit") {
        setKeyName(initialKey);
        setJsonValue(formatJson(initialValue));
      } else if (mode === "clone") {
        setKeyName(initialKey ? `${initialKey}_copy` : "");
        setJsonValue(formatJson(initialValue));
      }
      setJsonError(null);
    }
  }, [isOpen, mode, initialKey, initialValue, prefix]);

  const formatJson = (value) => {
    try {
      if (value === null || value === undefined) {
        return "null";
      }
      return JSON.stringify(value, null, 2);
    } catch {
      return String(value);
    }
  };

  const validateJson = (text) => {
    try {
      JSON.parse(text);
      setJsonError(null);
      return true;
    } catch (e) {
      setJsonError(e.message);
      return false;
    }
  };

  const handleJsonChange = (e) => {
    const value = e.target.value;
    setJsonValue(value);
    validateJson(value);
  };

  const handleSubmit = async () => {
    if (!keyName.trim()) {
      setJsonError("Key name is required");
      return;
    }

    if (!validateJson(jsonValue)) {
      return;
    }

    setIsLoading(true);
    try {
      const parsedValue = JSON.parse(jsonValue);
      await onSave(keyName.trim(), parsedValue);
      onClose();
    } catch (err) {
      setJsonError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    // Handle Tab key for indentation
    if (e.key === "Tab") {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const newValue = jsonValue.substring(0, start) + "  " + jsonValue.substring(end);
      setJsonValue(newValue);
      // Set cursor position after the tab
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 2;
      }, 0);
    }
  };

  if (!isOpen) return null;

  const modalTitle = title || (mode === "add" ? "Add Document" : mode === "edit" ? "Edit Document" : "Clone Document");

  return (
    <div className="data-modal-overlay">
      <div className="data-modal-content">
        <div className="data-modal-header">
          <h2>{modalTitle}</h2>
          <button onClick={onClose} className="data-modal-close">
            <X size={20} />
          </button>
        </div>

        <div className="data-modal-body">
          <div className="data-modal-field">
            <label>Key Name*</label>
            <input
              type="text"
              value={keyName}
              onChange={(e) => setKeyName(e.target.value)}
              placeholder="Enter key name (e.g., Users:123)"
              disabled={mode === "edit"}
              className="data-modal-input"
            />
          </div>

          <div className="data-modal-field">
            <label>
              JSON Value*
              {jsonError && (
                <span className="data-modal-error">
                  <AlertCircle size={12} />
                  {jsonError}
                </span>
              )}
              {!jsonError && jsonValue && (
                <span className="data-modal-valid">
                  <Check size={12} />
                  Valid JSON
                </span>
              )}
            </label>
            <textarea
              value={jsonValue}
              onChange={handleJsonChange}
              onKeyDown={handleKeyDown}
              placeholder='{"field": "value"}'
              className={`data-modal-textarea ${jsonError ? "error" : ""}`}
              spellCheck="false"
            />
          </div>
        </div>

        <div className="data-modal-footer">
          <button onClick={onClose} className="data-modal-btn secondary" disabled={isLoading}>
            Cancel
          </button>
          <button onClick={handleSubmit} className="data-modal-btn primary" disabled={isLoading || !!jsonError}>
            {isLoading ? "Saving..." : mode === "add" ? "Add Document" : mode === "clone" ? "Clone Document" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DataModal;

