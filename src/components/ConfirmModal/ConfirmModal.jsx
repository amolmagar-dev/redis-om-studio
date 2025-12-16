import React from "react";
import { AlertTriangle, X } from "lucide-react";
import "./ConfirmModal.css";

/**
 * Confirmation modal for dangerous actions
 */
const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "danger", // 'danger' | 'warning' | 'info'
  isLoading = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="confirm-modal-overlay">
      <div className="confirm-modal-content">
        <div className="confirm-modal-header">
          <div className={`confirm-modal-icon ${type}`}>
            <AlertTriangle size={24} />
          </div>
          <button onClick={onClose} className="confirm-modal-close" disabled={isLoading}>
            <X size={20} />
          </button>
        </div>

        <div className="confirm-modal-body">
          <h3 className="confirm-modal-title">{title}</h3>
          <p className="confirm-modal-message">{message}</p>
        </div>

        <div className="confirm-modal-footer">
          <button onClick={onClose} className="confirm-modal-btn secondary" disabled={isLoading}>
            {cancelText}
          </button>
          <button onClick={onConfirm} className={`confirm-modal-btn ${type}`} disabled={isLoading}>
            {isLoading ? "Processing..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;

