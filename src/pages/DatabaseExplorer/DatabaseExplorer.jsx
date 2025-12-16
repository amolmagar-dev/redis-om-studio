import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Database,
  Cloud,
  Bell,
  HelpCircle,
  Settings,
  Github,
  RefreshCw,
  Search,
  ChevronRight,
  ChevronDown,
  Folder,
  Hash,
  Terminal,
  BookOpen,
  Activity,
  Plus,
  X,
  Filter,
  ChevronLeft,
  List,
  Braces,
  Table2,
  Edit2,
  Copy,
  Clipboard,
  Trash2,
  Check,
  Circle,
  Download,
  BarChart3,
  Info,
  AlertCircle,
} from "lucide-react";
import * as redisService from "../../services/redisService";
import { useConnectionContext } from "../../context/ConnectionContext";
import DataModal from "../../components/DataModal/DataModal";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import Toast from "../../components/Toast";
import "./DatabaseExplorer.css";

const DatabaseExplorer = () => {
  const { connectionId } = useParams();
  const navigate = useNavigate();
  const { connections } = useConnectionContext();

  // Get connection info
  const connection = connections.find((c) => c.id === connectionId) || {
    name: "Redis Database",
    host: "127.0.0.1",
    port: 6379,
  };

  // Data State
  const [keyGroups, setKeyGroups] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [totalKeys, setTotalKeys] = useState(0);
  const [stats, setStats] = useState({ keyCount: 0, usedMemory: "N/A" });
  const [schema, setSchema] = useState(null);
  const [indexes, setIndexes] = useState([]);
  const [loadingIndexes, setLoadingIndexes] = useState(false);

  // UI State
  const [selectedKey, setSelectedKey] = useState(null);
  const [activeTab, setActiveTab] = useState("documents");
  const [expandedDocs, setExpandedDocs] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [filterQuery, setFilterQuery] = useState("{}");
  const [activeFilter, setActiveFilter] = useState(null); // The currently applied filter
  const [filterError, setFilterError] = useState(null);
  const [isFiltered, setIsFiltered] = useState(false);
  const [viewMode, setViewMode] = useState("list");
  const [keysPanelWidth, setKeysPanelWidth] = useState(280);
  const [isResizing, setIsResizing] = useState(false);

  // Query tabs state - each tab represents an open collection
  // Load from localStorage on init
  const [queryTabs, setQueryTabs] = useState(() => {
    try {
      const saved = localStorage.getItem(`redis-tabs-${connectionId}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeQueryTab, setActiveQueryTab] = useState(() => {
    try {
      const saved = localStorage.getItem(`redis-active-tab-${connectionId}`);
      return saved || null;
    } catch {
      return null;
    }
  });

  // Saved queries state
  const [savedQueries, setSavedQueries] = useState(() => {
    try {
      const saved = localStorage.getItem(`redis-saved-queries-${connectionId}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showSaveQueryModal, setShowSaveQueryModal] = useState(false);
  const [pendingCloseTab, setPendingCloseTab] = useState(null);
  const [saveQueryName, setSaveQueryName] = useState("");

  // Loading & Error State
  const [loadingKeys, setLoadingKeys] = useState(true);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [loadingSchema, setLoadingSchema] = useState(false);
  const [error, setError] = useState(null);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalDocs, setTotalDocs] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 20;

  // CLI State
  const [cliOpen, setCliOpen] = useState(false);
  const [cliInput, setCliInput] = useState("");
  const [cliHistory, setCliHistory] = useState([
    {
      type: "info",
      text: "Try Workbench, our advanced CLI. Check out our Quick Guides to learn more about Redis capabilities.",
    },
    { type: "status", text: "Connecting..." },
  ]);

  // Modal State
  const [dataModalOpen, setDataModalOpen] = useState(false);
  const [dataModalMode, setDataModalMode] = useState("add"); // 'add' | 'edit' | 'clone'
  const [editingDoc, setEditingDoc] = useState(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null); // { key: string } | { keys: string[] }
  const [toast, setToast] = useState(null);

  // Selection state for bulk operations
  const [selectedDocs, setSelectedDocs] = useState(new Set());

  // Persist tabs to localStorage
  useEffect(() => {
    localStorage.setItem(`redis-tabs-${connectionId}`, JSON.stringify(queryTabs));
  }, [queryTabs, connectionId]);

  useEffect(() => {
    if (activeQueryTab) {
      localStorage.setItem(`redis-active-tab-${connectionId}`, activeQueryTab);
    } else {
      localStorage.removeItem(`redis-active-tab-${connectionId}`);
    }
  }, [activeQueryTab, connectionId]);

  useEffect(() => {
    localStorage.setItem(`redis-saved-queries-${connectionId}`, JSON.stringify(savedQueries));
  }, [savedQueries, connectionId]);

  // Restore selectedKey from active tab on mount
  useEffect(() => {
    if (activeQueryTab && queryTabs.length > 0) {
      const tab = queryTabs.find((t) => t.id === activeQueryTab);
      if (tab) {
        setSelectedKey(tab.key);
        if (tab.filter) {
          setFilterQuery(JSON.stringify(tab.filter));
          setActiveFilter(tab.filter);
        }
      }
    }
  }, []); // Only on mount

  // Fetch keys on mount
  useEffect(() => {
    fetchKeys();
    fetchStats();
  }, [connectionId]);

  // Fetch documents when key is selected or filter changes
  useEffect(() => {
    if (selectedKey && activeQueryTab) {
      fetchDocuments(selectedKey, activeFilter);
    } else {
      // Clear documents when no tab is selected
      setDocuments([]);
      setTotalDocs(0);
      setTotalPages(1);
    }
  }, [selectedKey, page, activeFilter, activeQueryTab]);

  // Update CLI on connection
  useEffect(() => {
    if (!loadingKeys && keyGroups.length > 0) {
      setCliHistory((prev) => [
        ...prev.slice(0, 2),
        { type: "success", text: `Pinging Redis server on ${connection.host}:${connection.port}` },
        { type: "success", text: "Connected." },
        { type: "success", text: "Ready to execute commands." },
      ]);
    }
  }, [loadingKeys, keyGroups.length]);

  const fetchKeys = async () => {
    setLoadingKeys(true);
    setError(null);
    try {
      const data = await redisService.getKeys(connectionId);
      setKeyGroups(data.groups || []);
      setTotalKeys(data.total || 0);

      // Auto-select first key if none selected
      if (data.groups && data.groups.length > 0 && !selectedKey) {
        setSelectedKey(data.groups[0].name);
      }
    } catch (err) {
      console.error("Failed to fetch keys:", err);
      setError(err.message);
    } finally {
      setLoadingKeys(false);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await redisService.getStats(connectionId);
      setStats(data);
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    }
  };

  const fetchDocuments = async (prefix, filter = null) => {
    setLoadingDocs(true);
    try {
      const data = await redisService.getDocuments(connectionId, prefix, page, limit, filter);
      setDocuments(data.documents || []);
      setTotalDocs(data.total || 0);
      setTotalPages(data.totalPages || 1);
      setIsFiltered(data.filtered || false);
    } catch (err) {
      console.error("Failed to fetch documents:", err);
      setDocuments([]);
      setTotalDocs(0);
    } finally {
      setLoadingDocs(false);
    }
  };

  const fetchSchema = async (prefix) => {
    setLoadingSchema(true);
    try {
      const data = await redisService.getSchema(connectionId, prefix);
      setSchema(data);
    } catch (err) {
      console.error("Failed to fetch schema:", err);
      setSchema(null);
    } finally {
      setLoadingSchema(false);
    }
  };

  const fetchIndexes = async () => {
    setLoadingIndexes(true);
    try {
      const data = await redisService.getIndexes(connectionId);
      setIndexes(data);
    } catch (err) {
      console.error("Failed to fetch indexes:", err);
      setIndexes([]);
    } finally {
      setLoadingIndexes(false);
    }
  };

  // Fetch schema when schema tab is selected
  useEffect(() => {
    if (activeTab === "schema" && selectedKey) {
      fetchSchema(selectedKey);
    }
  }, [activeTab, selectedKey]);

  // Fetch indexes when indexes tab is selected
  useEffect(() => {
    if (activeTab === "indexes") {
      fetchIndexes();
    }
  }, [activeTab]);

  // Handle panel resize
  const handleMouseDown = (e) => {
    setIsResizing(true);
    e.preventDefault();
  };

  const handleMouseMove = (e) => {
    if (!isResizing) return;
    const newWidth = e.clientX - 56;
    if (newWidth >= 200 && newWidth <= 500) {
      setKeysPanelWidth(newWidth);
    }
  };

  const handleMouseUp = () => {
    setIsResizing(false);
  };

  useEffect(() => {
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    } else {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing]);

  const toggleDocExpand = (docId) => {
    setExpandedDocs((prev) => ({
      ...prev,
      [docId]: !prev[docId],
    }));
  };

  const formatValue = (value) => {
    if (value === null || value === undefined) return "null";
    if (Array.isArray(value)) return `Array (${value.length})`;
    if (typeof value === "object") return JSON.stringify(value);
    if (typeof value === "boolean") return value.toString();
    return String(value);
  };

  const getValueType = (value) => {
    if (value === null || value === undefined) return "null";
    if (Array.isArray(value)) return "array";
    if (typeof value === "boolean") return "boolean";
    if (typeof value === "number") return "number";
    if (typeof value === "string") {
      if (/^\d{4}-\d{2}-\d{2}/.test(value)) return "date";
      if (/^[0-9a-fA-F]{24}$/.test(value)) return "objectId";
    }
    return "string";
  };

  const filteredKeys = keyGroups.filter((key) => key.name.toLowerCase().includes(searchQuery.toLowerCase()));

  // Filter indexes based on selected key
  const filteredIndexes = selectedKey
    ? indexes.filter((idx) => {
        const prefix = idx.prefix?.toLowerCase() || "";
        const selected = selectedKey.toLowerCase();
        return (
          prefix.includes(selected) ||
          prefix.replace(":", "").includes(selected) ||
          idx.name.toLowerCase().includes(selected)
        );
      })
    : indexes;

  const handleKeySelect = (keyName) => {
    // Check if this key is already open in a tab
    const existingTab = queryTabs.find((tab) => tab.key === keyName);

    if (existingTab) {
      // Switch to existing tab
      setActiveQueryTab(existingTab.id);
      setSelectedKey(keyName);
    } else {
      // Create new tab
      const newTab = {
        id: `tab-${Date.now()}`,
        key: keyName,
        label: keyName,
      };
      setQueryTabs((prev) => [...prev, newTab]);
      setActiveQueryTab(newTab.id);
      setSelectedKey(keyName);
    }
    setPage(1); // Reset pagination
  };

  const handleCloseTab = (tabId, e) => {
    e.stopPropagation(); // Prevent tab activation when clicking close

    // Check if this tab has an active filter
    const tabToClose = queryTabs.find((t) => t.id === tabId);
    if (tabToClose && tabToClose.filter && Object.keys(tabToClose.filter).length > 0) {
      // Ask if user wants to save the query
      setPendingCloseTab(tabId);
      setSaveQueryName(`${tabToClose.key} - ${new Date().toLocaleDateString()}`);
      setShowSaveQueryModal(true);
      return;
    }

    // Also check current activeFilter if this is the active tab
    if (tabId === activeQueryTab && activeFilter && Object.keys(activeFilter).length > 0) {
      setPendingCloseTab(tabId);
      setSaveQueryName(`${selectedKey} - ${new Date().toLocaleDateString()}`);
      setShowSaveQueryModal(true);
      return;
    }

    // Close directly if no filter
    closeTabDirectly(tabId);
  };

  const closeTabDirectly = (tabId) => {
    setQueryTabs((prev) => {
      const newTabs = prev.filter((tab) => tab.id !== tabId);

      // If we're closing the active tab, switch to another
      if (activeQueryTab === tabId) {
        if (newTabs.length > 0) {
          // Switch to the last tab
          const lastTab = newTabs[newTabs.length - 1];
          setActiveQueryTab(lastTab.id);
          setSelectedKey(lastTab.key);
          // Reset filter for new tab
          setFilterQuery("{}");
          setActiveFilter(null);
        } else {
          // No tabs left, go back to My Queries
          setActiveQueryTab(null);
          setSelectedKey(null);
          setFilterQuery("{}");
          setActiveFilter(null);
        }
      }

      return newTabs;
    });
  };

  const handleSaveQuery = () => {
    if (!saveQueryName.trim()) return;

    const tabToClose = queryTabs.find((t) => t.id === pendingCloseTab);
    const filter = tabToClose?.filter || activeFilter;
    const collection = tabToClose?.key || selectedKey;

    const newQuery = {
      id: `query-${Date.now()}`,
      name: saveQueryName.trim(),
      collection,
      filter,
      createdAt: new Date().toISOString(),
    };

    setSavedQueries((prev) => [...prev, newQuery]);
    setShowSaveQueryModal(false);
    setSaveQueryName("");

    // Now close the tab
    if (pendingCloseTab) {
      closeTabDirectly(pendingCloseTab);
      setPendingCloseTab(null);
    }

    setToast({ type: "success", message: "Query saved!" });
  };

  const handleDiscardQuery = () => {
    setShowSaveQueryModal(false);
    setSaveQueryName("");
    if (pendingCloseTab) {
      closeTabDirectly(pendingCloseTab);
      setPendingCloseTab(null);
    }
  };

  const handleLoadSavedQuery = (query) => {
    // Open the collection in a new tab with the saved filter
    const existingTab = queryTabs.find((tab) => tab.key === query.collection);

    if (existingTab) {
      // Update existing tab with the filter
      setQueryTabs((prev) => prev.map((tab) => (tab.id === existingTab.id ? { ...tab, filter: query.filter } : tab)));
      setActiveQueryTab(existingTab.id);
      setSelectedKey(query.collection);
    } else {
      // Create new tab with filter
      const newTab = {
        id: `tab-${Date.now()}`,
        key: query.collection,
        label: query.collection,
        filter: query.filter,
      };
      setQueryTabs((prev) => [...prev, newTab]);
      setActiveQueryTab(newTab.id);
      setSelectedKey(query.collection);
    }

    setFilterQuery(JSON.stringify(query.filter));
    setActiveFilter(query.filter);
    setPage(1);
  };

  const handleDeleteSavedQuery = (queryId, e) => {
    e.stopPropagation();
    setSavedQueries((prev) => prev.filter((q) => q.id !== queryId));
    setToast({ type: "success", message: "Query deleted" });
  };

  const handleTabClick = (tab) => {
    setActiveQueryTab(tab.id);
    setSelectedKey(tab.key);
    // Restore filter if tab has one
    if (tab.filter) {
      setFilterQuery(JSON.stringify(tab.filter));
      setActiveFilter(tab.filter);
    } else {
      setFilterQuery("{}");
      setActiveFilter(null);
    }
    setPage(1);
  };

  const handleRefresh = () => {
    fetchKeys();
    if (selectedKey) {
      fetchDocuments(selectedKey, activeFilter);
    }
  };

  // Parse and validate filter query
  const parseFilterQuery = (query) => {
    const trimmed = query.trim();

    // Empty or just braces means no filter
    if (!trimmed || trimmed === "{}" || trimmed === "{ }") {
      return { valid: true, filter: null };
    }

    try {
      const parsed = JSON.parse(trimmed);

      // Must be an object
      if (typeof parsed !== "object" || Array.isArray(parsed) || parsed === null) {
        return { valid: false, error: "Filter must be a JSON object" };
      }

      return { valid: true, filter: parsed };
    } catch (e) {
      return { valid: false, error: `Invalid JSON: ${e.message}` };
    }
  };

  // Apply filter
  const handleApplyFilter = () => {
    const { valid, filter, error } = parseFilterQuery(filterQuery);

    if (!valid) {
      setFilterError(error);
      return;
    }

    setFilterError(null);
    setActiveFilter(filter);
    setPage(1); // Reset to first page when filter changes

    // Store filter in current tab
    if (activeQueryTab) {
      setQueryTabs((prev) => prev.map((tab) => (tab.id === activeQueryTab ? { ...tab, filter } : tab)));
    }
  };

  // Reset filter
  const handleResetFilter = () => {
    setFilterQuery("{}");
    setFilterError(null);
    setActiveFilter(null);
    setPage(1);
  };

  // Handle filter input change
  const handleFilterChange = (e) => {
    setFilterQuery(e.target.value);
    // Clear error when typing
    if (filterError) {
      setFilterError(null);
    }
  };

  // Handle Enter key in filter input
  const handleFilterKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleApplyFilter();
    }
  };

  // ============================================
  // CRUD OPERATIONS
  // ============================================

  // Open add data modal
  const handleAddData = () => {
    setDataModalMode("add");
    setEditingDoc(null);
    setDataModalOpen(true);
  };

  // Open edit modal for a document
  const handleEditDoc = (doc) => {
    setDataModalMode("edit");
    setEditingDoc(doc);
    setDataModalOpen(true);
  };

  // Open clone modal for a document
  const handleCloneDoc = (doc) => {
    setDataModalMode("clone");
    setEditingDoc(doc);
    setDataModalOpen(true);
  };

  // Copy document value to clipboard
  const handleCopyDoc = async (doc) => {
    try {
      const jsonString = JSON.stringify(doc.value, null, 2);
      await navigator.clipboard.writeText(jsonString);
      setToast({ type: "success", message: "Copied to clipboard" });
    } catch (err) {
      setToast({ type: "error", message: "Failed to copy to clipboard" });
    }
  };

  // Open delete confirmation for a single document
  const handleDeleteDoc = (doc) => {
    setDeleteTarget({ key: doc.key });
    setConfirmModalOpen(true);
  };

  // Open delete confirmation for selected documents or all filtered/current page items
  const handleDeleteSelected = () => {
    if (documents.length === 0) return;
    
    // Priority: selected items > all filtered results > all current page items
    if (selectedDocs.size > 0) {
      // Delete only selected items
      setDeleteTarget({ keys: Array.from(selectedDocs) });
    } else if (isFiltered && totalDocs > 0) {
      // Delete all filtered results
      setDeleteTarget({ 
        keys: 'ALL_FILTERED', 
        isAllFiltered: true, 
        filter: activeFilter, 
        collection: selectedKey,
        totalCount: totalDocs 
      });
    } else {
      // Delete all items on current page
      setDeleteTarget({ keys: documents.map(d => d.key) });
    }
    
    setConfirmModalOpen(true);
  };

  // Save document (create or update)
  const handleSaveDoc = async (keyName, value) => {
    try {
      if (dataModalMode === "add" || dataModalMode === "clone") {
        await redisService.createKey(connectionId, keyName, value);
        setToast({ type: "success", message: `Created ${keyName}` });
      } else {
        await redisService.updateKey(connectionId, keyName, value);
        setToast({ type: "success", message: `Updated ${keyName}` });
      }
      // Refresh documents
      fetchDocuments(selectedKey, activeFilter);
      fetchKeys(); // Refresh keys to update counts
    } catch (err) {
      setToast({ type: "error", message: err.message });
      throw err; // Re-throw to keep modal open
    }
  };

  // Confirm delete
  const handleConfirmDelete = async () => {
    try {
      if (deleteTarget.key) {
        await redisService.deleteKey(connectionId, deleteTarget.key);
        setToast({ type: "success", message: `Deleted ${deleteTarget.key}` });
      } else if (deleteTarget.isAllFiltered) {
        // Delete all filtered results
        setToast({ type: "info", message: "Deleting all filtered results..." });
        await redisService.deleteFilteredKeys(connectionId, deleteTarget.collection, deleteTarget.filter);
        setToast({ type: "success", message: `Deleted ${deleteTarget.totalCount} filtered documents` });
        setSelectedDocs(new Set());
      } else if (deleteTarget.keys) {
        await redisService.deleteKeys(connectionId, deleteTarget.keys);
        setToast({ type: "success", message: `Deleted ${deleteTarget.keys.length} documents` });
        setSelectedDocs(new Set());
      }
      setConfirmModalOpen(false);
      setDeleteTarget(null);
      // Refresh
      fetchDocuments(selectedKey, activeFilter);
      fetchKeys();
    } catch (err) {
      setToast({ type: "error", message: err.message });
    }
  };

  // Toggle document selection
  const toggleDocSelection = (docKey) => {
    const newSelected = new Set(selectedDocs);
    if (newSelected.has(docKey)) {
      newSelected.delete(docKey);
    } else {
      newSelected.add(docKey);
    }
    setSelectedDocs(newSelected);
  };

  // Select/deselect all documents on current page
  const toggleSelectAll = () => {
    if (selectedDocs.size === documents.length) {
      setSelectedDocs(new Set());
    } else {
      setSelectedDocs(new Set(documents.map((d) => d.key)));
    }
  };

  // Export documents as JSON
  const handleExportData = async () => {
    let dataToExport;
    let exportCount;
    
    // Priority: selected items > all filtered results > all current page items
    if (selectedDocs.size > 0) {
      // Export only selected items
      dataToExport = documents.filter((d) => selectedDocs.has(d.key));
      exportCount = dataToExport.length;
    } else if (isFiltered && totalDocs > 0) {
      // Export all filtered results - fetch all pages
      setToast({ type: "info", message: "Exporting all filtered results..." });
      try {
        const allData = await redisService.getDocuments(connectionId, selectedKey, 1, totalDocs, activeFilter);
        dataToExport = allData.documents || [];
        exportCount = dataToExport.length;
      } catch (err) {
        setToast({ type: "error", message: "Failed to export all results" });
        return;
      }
    } else {
      // Export all items on current page
      dataToExport = documents;
      exportCount = dataToExport.length;
    }

    const exportData = dataToExport.map((d) => ({
      key: d.key,
      type: d.type,
      value: d.value,
    }));

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedKey || "redis-export"}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setToast({ type: "success", message: `Exported ${exportCount} documents` });
  };

  // Render a JSON value recursively
  const renderJsonValue = (value, depth = 0) => {
    if (value === null || value === undefined) {
      return <span className="document-field-value null">null</span>;
    }

    if (Array.isArray(value)) {
      if (value.length === 0) return <span className="document-field-value array">[]</span>;
      return (
        <span className="document-field-value array">
          [...]
          <span className="array-length">({value.length} items)</span>
        </span>
      );
    }

    if (typeof value === "object") {
      const entries = Object.entries(value);
      if (entries.length === 0) return <span className="document-field-value object">{"{}"}</span>;
      return <span className="document-field-value object">{"{...}"}</span>;
    }

    if (typeof value === "boolean") {
      return <span className="document-field-value boolean">{value.toString()}</span>;
    }

    if (typeof value === "number") {
      return <span className="document-field-value number">{value}</span>;
    }

    // String
    const strValue = String(value);
    // Truncate long strings
    const displayValue = strValue.length > 100 ? strValue.substring(0, 100) + "..." : strValue;
    return <span className="document-field-value string">"{displayValue}"</span>;
  };

  // Render table cell value (simplified for table view)
  const renderTableCell = (value) => {
    if (value === null || value === undefined) {
      return <span className="table-cell-null">null</span>;
    }
    if (Array.isArray(value)) {
      return <span className="table-cell-array">[{value.length}]</span>;
    }
    if (typeof value === "object") {
      return <span className="table-cell-object">{"{...}"}</span>;
    }
    if (typeof value === "boolean") {
      return <span className={`table-cell-boolean ${value ? "true" : "false"}`}>{value.toString()}</span>;
    }
    if (typeof value === "number") {
      return <span className="table-cell-number">{value}</span>;
    }
    const strValue = String(value);
    const displayValue = strValue.length > 50 ? strValue.substring(0, 50) + "..." : strValue;
    return <span className="table-cell-string">{displayValue}</span>;
  };

  // Render document value (handles nested objects)
  const renderDocValue = (doc) => {
    // Handle hash type with object value
    if (doc.type === "hash" && typeof doc.value === "object" && doc.value !== null) {
      return Object.entries(doc.value).map(([key, value]) => {
        const valueType = getValueType(value);
        return (
          <div key={key} className="document-field">
            <span className="document-field-name">"{key}"</span>
            <span className="document-field-colon">:</span>
            {renderJsonValue(value)}
          </div>
        );
      });
    }

    // Handle ReJSON-RL (RedisJSON) type
    if (doc.type === "ReJSON-RL" && typeof doc.value === "object" && doc.value !== null) {
      return (
        <>
          <div className="document-json-wrapper">
            {Object.entries(doc.value).map(([key, value]) => (
              <div key={key} className="document-field">
                <span className="document-field-name">"{key}"</span>
                <span className="document-field-colon">:</span>
                {renderJsonValue(value)}
              </div>
            ))}
          </div>
        </>
      );
    }

    // For string type that contains parsed JSON
    if (doc.type === "string" && typeof doc.value === "object" && doc.value !== null) {
      return Object.entries(doc.value).map(([key, value]) => (
        <div key={key} className="document-field">
          <span className="document-field-name">"{key}"</span>
          <span className="document-field-colon">:</span>
          {renderJsonValue(value)}
        </div>
      ));
    }

    // For other types, show key, type, and value
    return (
      <>
        <div className="document-field">
          <span className="document-field-name">"key"</span>
          <span className="document-field-colon">:</span>
          <span className="document-field-value string">"{doc.key}"</span>
        </div>
        <div className="document-field">
          <span className="document-field-name">"type"</span>
          <span className="document-field-colon">:</span>
          <span className="document-field-value string">"{doc.type}"</span>
        </div>
        <div className="document-field">
          <span className="document-field-name">"value"</span>
          <span className="document-field-colon">:</span>
          {renderJsonValue(doc.value)}
        </div>
      </>
    );
  };

  return (
    <div className="database-explorer" style={{ gridTemplateColumns: `56px ${keysPanelWidth}px 1fr` }}>
      {/* Sidebar */}
      <div className="explorer-sidebar">
        <div className="sidebar-icon active" title="Databases">
          <Database size={22} />
        </div>
        <div className="sidebar-icon" title="Cloud">
          <Cloud size={22} />
        </div>
        <div className="sidebar-spacer" />
        <div className="sidebar-icon" title="Notifications">
          <Bell size={20} />
        </div>
        <div className="sidebar-icon" title="Help">
          <HelpCircle size={20} />
        </div>
        <div className="sidebar-icon" title="Settings">
          <Settings size={20} />
        </div>
        <div className="sidebar-icon" title="GitHub">
          <Github size={20} />
        </div>
      </div>

      {/* Header */}
      <header className="explorer-header">
        <div className="header-breadcrumb">
          <span className="breadcrumb-item clickable" onClick={() => navigate("/")}>
            Databases
          </span>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-item clickable">
            {connection.name}
            <ChevronDown size={14} />
          </span>
          <Info size={14} style={{ marginLeft: 4, color: "var(--text-tertiary)" }} />
        </div>
        <div className="header-status">
          <div className="memory-indicator">
            <BarChart3 size={14} />
            <span>{stats.usedMemory}</span>
          </div>
        </div>
      </header>

      {/* Keys Panel */}
      <aside className="keys-panel">
        <div className="keys-toolbar">
          <button className="btn-icon" title="Refresh" onClick={handleRefresh} disabled={loadingKeys}>
            <RefreshCw size={16} className={loadingKeys ? "spinning" : ""} />
          </button>
          <button className="btn-icon" title="Scan">
            <Database size={16} />
          </button>
          <div className="key-type-filter">
            <select defaultValue="all">
              <option value="all">All Key Types</option>
              <option value="hash">Hash</option>
              <option value="string">String</option>
              <option value="list">List</option>
              <option value="set">Set</option>
              <option value="zset">Sorted Set</option>
              <option value="json">JSON</option>
            </select>
          </div>
          <div className="keys-search">
            <input
              type="text"
              placeholder="Filter by Key Name or Pattern"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="keys-stats">
          <div className="keys-stats-left">
            <span>
              Results: <strong>{totalKeys}</strong>
            </span>
            <span style={{ color: "var(--text-tertiary)" }}>{keyGroups.length} groups</span>
          </div>
          <div className="keys-stats-right">
            <RefreshCw size={12} />
            <span style={{ marginLeft: 8 }}>Columns</span>
            <List size={12} />
          </div>
        </div>

        <div className="keys-list">
          {loadingKeys ? (
            <div className="keys-loading">
              <RefreshCw size={20} className="spinning" />
              <span>Loading keys...</span>
            </div>
          ) : error ? (
            <div className="keys-error">
              <AlertCircle size={20} />
              <span>{error}</span>
              <button onClick={fetchKeys}>Retry</button>
            </div>
          ) : filteredKeys.length === 0 ? (
            <div className="keys-empty">
              <Database size={32} />
              <span>No keys found</span>
            </div>
          ) : (
            filteredKeys.map((keyItem) => (
              <div
                key={keyItem.name}
                className={`key-item ${selectedKey === keyItem.name && activeQueryTab ? "selected" : ""}`}
                onClick={() => handleKeySelect(keyItem.name)}
              >
                <div className={`key-type-icon ${keyItem.type}`}>
                  <Folder size={14} />
                </div>
                <span className="key-item-name">{keyItem.name}</span>
                <div className="key-item-stats">
                  <span className="key-item-percentage">
                    {keyItem.percentage > 0 ? `${keyItem.percentage}%` : "<1%"}
                  </span>
                  <span className="key-item-count">{keyItem.count}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Resize Handle */}
      <div
        className={`resize-handle ${isResizing ? "active" : ""}`}
        style={{ left: 56 + keysPanelWidth - 3 }}
        onMouseDown={handleMouseDown}
      />

      {/* Content Panel */}
      <main className="content-panel">
        {/* Query Tabs */}
        <div className="query-tabs">
          <div
            className={`query-tab ${activeQueryTab === null ? "active" : ""}`}
            onClick={() => {
              setActiveQueryTab(null);
              setSelectedKey(null);
            }}
          >
            <Folder size={14} />
            <span>My Queries</span>
          </div>
          {queryTabs.map((tab) => (
            <div
              key={tab.id}
              className={`query-tab ${activeQueryTab === tab.id ? "active" : ""}`}
              onClick={() => handleTabClick(tab)}
              title={tab.label}
            >
              <Hash size={14} />
              <span>{tab.label}</span>
              <span className="query-tab-close" onClick={(e) => handleCloseTab(tab.id, e)}>
                <X size={12} />
              </span>
            </div>
          ))}
          <div className="query-tab-add" title="Open a collection from the left panel">
            <Plus size={16} />
          </div>
        </div>

        {/* Content Tabs */}
        <div className="content-tabs">
          <div
            className={`content-tab ${activeTab === "documents" ? "active" : ""}`}
            onClick={() => setActiveTab("documents")}
          >
            Documents
            <span className="content-tab-badge">{totalDocs}</span>
          </div>
          <div
            className={`content-tab ${activeTab === "aggregations" ? "active" : ""}`}
            onClick={() => setActiveTab("aggregations")}
          >
            Aggregations
          </div>
          <div
            className={`content-tab ${activeTab === "schema" ? "active" : ""}`}
            onClick={() => setActiveTab("schema")}
          >
            Schema
          </div>
          <div
            className={`content-tab ${activeTab === "indexes" ? "active" : ""}`}
            onClick={() => setActiveTab("indexes")}
          >
            Indexes
            <span className="content-tab-badge">{filteredIndexes.length}</span>
          </div>
          <div
            className={`content-tab ${activeTab === "validation" ? "active" : ""}`}
            onClick={() => setActiveTab("validation")}
          >
            Validation
          </div>
        </div>

        {/* Query Bar - Only show when a collection tab is active */}
        {activeTab === "documents" && activeQueryTab && (
          <>
            <div className="query-bar">
              <div className={`query-filter ${filterError ? "error" : ""} ${activeFilter ? "active" : ""}`}>
                <Filter size={14} className="query-filter-icon" />
                <input
                  type="text"
                  className="query-filter-input"
                  value={filterQuery}
                  onChange={handleFilterChange}
                  onKeyDown={handleFilterKeyDown}
                  placeholder='{ "field": "value" }'
                />
              </div>
              <div className="query-actions">
                {filterError && (
                  <span className="filter-error" title={filterError}>
                    <AlertCircle size={14} />
                    Invalid filter
                  </span>
                )}
                {isFiltered && !filterError && (
                  <span className="filter-active">
                    <Check size={14} />
                    Filtered
                  </span>
                )}
                <button
                  className="query-btn query-btn-secondary"
                  onClick={handleResetFilter}
                  disabled={!activeFilter && filterQuery === "{}"}
                >
                  Reset
                </button>
                <button className="query-btn query-btn-primary" onClick={handleApplyFilter}>
                  Find
                </button>
                <button className="query-btn query-btn-secondary">Options ▾</button>
              </div>
            </div>

            {/* Action Bar */}
            <div className="action-bar">
              <button className="action-btn action-btn-add" onClick={handleAddData}>
                <Plus size={14} />
                ADD DATA
              </button>
              <button
                className="action-btn action-btn-default"
                onClick={handleExportData}
                disabled={documents.length === 0}
              >
                <Download size={14} />
                EXPORT {selectedDocs.size > 0 ? `(${selectedDocs.size})` : isFiltered ? `(${totalDocs})` : `(${documents.length})`}
              </button>
              <button
                className="action-btn action-btn-default"
                disabled={selectedDocs.size !== 1}
                onClick={() => {
                  const doc = documents.find((d) => selectedDocs.has(d.key));
                  if (doc) handleEditDoc(doc);
                }}
              >
                <Edit2 size={14} />
                UPDATE
              </button>
              <button
                className="action-btn action-btn-danger"
                disabled={documents.length === 0}
                onClick={handleDeleteSelected}
              >
                <Trash2 size={14} />
                DELETE {selectedDocs.size > 0 ? `(${selectedDocs.size})` : isFiltered ? `(${totalDocs})` : `(${documents.length})`}
              </button>

              <div className="action-spacer" />

              <div className="action-pagination">
                <span>
                  {totalDocs > 0
                    ? `${(page - 1) * limit + 1} - ${Math.min(page * limit, totalDocs)} of ${totalDocs}`
                    : "0 results"}
                </span>
                <div className="action-pagination-nav">
                  <button onClick={handleRefresh} title="Refresh">
                    <RefreshCw size={14} className={loadingDocs ? "spinning" : ""} />
                  </button>
                  <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                    <ChevronLeft size={14} />
                  </button>
                  <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>

              <div className="action-view-toggle">
                <button
                  className={`action-view-btn ${viewMode === "list" ? "active" : ""}`}
                  onClick={() => setViewMode("list")}
                  title="List view"
                >
                  <List size={16} />
                </button>
                <button
                  className={`action-view-btn ${viewMode === "json" ? "active" : ""}`}
                  onClick={() => setViewMode("json")}
                  title="JSON view"
                >
                  <Braces size={16} />
                </button>
                <button
                  className={`action-view-btn ${viewMode === "table" ? "active" : ""}`}
                  onClick={() => setViewMode("table")}
                  title="Table view"
                >
                  <Table2 size={16} />
                </button>
              </div>
            </div>

            {/* Data View */}
            <div className={`data-view ${viewMode}-view`}>
              {loadingDocs ? (
                <div className="data-loading">
                  <RefreshCw size={24} className="spinning" />
                  <span>Loading documents...</span>
                </div>
              ) : documents.length === 0 ? (
                <div className="data-empty">
                  <Database size={48} />
                  <h3>No documents found</h3>
                  <p>This collection is empty. Add a new document to get started.</p>
                  <button className="btn-add-first" onClick={handleAddData}>
                    <Plus size={16} />
                    Add Document
                  </button>
                </div>
              ) : viewMode === "json" ? (
                /* JSON View - Raw JSON display */
                <div className="json-view-container">
                  <pre className="json-view-content">
                    {JSON.stringify(documents.map(d => ({ key: d.key, value: d.value })), null, 2)}
                  </pre>
                </div>
              ) : viewMode === "table" ? (
                /* Table View */
                <div className="table-view-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th className="table-checkbox-col">
                          <input
                            type="checkbox"
                            checked={selectedDocs.size === documents.length && documents.length > 0}
                            onChange={toggleSelectAll}
                          />
                        </th>
                        <th>Key</th>
                        {/* Dynamic columns based on first document's fields */}
                        {documents.length > 0 && documents[0].value && typeof documents[0].value === 'object' && 
                          Object.keys(documents[0].value).slice(0, 6).map((field) => (
                            <th key={field}>{field}</th>
                          ))
                        }
                        <th className="table-actions-col">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {documents.map((doc, index) => (
                        <tr 
                          key={doc.key || index}
                          className={selectedDocs.has(doc.key) ? "selected" : ""}
                        >
                          <td className="table-checkbox-col">
                            <input
                              type="checkbox"
                              checked={selectedDocs.has(doc.key)}
                              onChange={() => toggleDocSelection(doc.key)}
                            />
                          </td>
                          <td className="table-key-col">
                            <code>{doc.key?.split(':').pop() || doc.key}</code>
                          </td>
                          {doc.value && typeof doc.value === 'object' ? (
                            Object.keys(documents[0].value).slice(0, 6).map((field) => (
                              <td key={field} className="table-value-col">
                                {renderTableCell(doc.value[field])}
                              </td>
                            ))
                          ) : (
                            <td colSpan={6}>{String(doc.value)}</td>
                          )}
                          <td className="table-actions-col">
                            <div className="table-actions">
                              <button onClick={() => handleEditDoc(doc)} title="Edit">
                                <Edit2 size={14} />
                              </button>
                              <button onClick={() => handleCopyDoc(doc)} title="Copy">
                                <Clipboard size={14} />
                              </button>
                              <button onClick={() => handleDeleteDoc(doc)} title="Delete" className="danger">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                /* List View - Default card display */
                documents.map((doc, index) => (
                  <div
                    key={doc.key || index}
                    className={`document-card ${selectedDocs.has(doc.key) ? "selected" : ""}`}
                  >
                    <div className="document-card-header">
                      <input
                        type="checkbox"
                        className="document-checkbox"
                        checked={selectedDocs.has(doc.key)}
                        onChange={() => toggleDocSelection(doc.key)}
                      />
                      <div
                        className={`document-expand-btn ${expandedDocs[doc.key] ? "expanded" : ""}`}
                        onClick={() => toggleDocExpand(doc.key)}
                      >
                        <ChevronRight size={14} />
                      </div>
                      <div className="document-card-actions">
                        <button className="document-action-btn" title="Edit" onClick={() => handleEditDoc(doc)}>
                          <Edit2 size={14} />
                        </button>
                        <button className="document-action-btn" title="Clone" onClick={() => handleCloneDoc(doc)}>
                          <Copy size={14} />
                        </button>
                        <button className="document-action-btn" title="Copy JSON" onClick={() => handleCopyDoc(doc)}>
                          <Clipboard size={14} />
                        </button>
                        <button
                          className="document-action-btn danger"
                          title="Delete"
                          onClick={() => handleDeleteDoc(doc)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="document-card-content">{renderDocValue(doc)}</div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* Welcome state when Documents tab is active but no collection is selected */}
        {activeTab === "documents" && !activeQueryTab && (
          <div className="data-view">
            {savedQueries.length > 0 ? (
              <div className="my-queries-view">
                <div className="my-queries-header">
                  <h2>My Queries</h2>
                  <p>Select a collection from the left panel to explore data, or load a saved query</p>
                </div>
                <div className="saved-queries-list">
                  <h3>Saved Queries</h3>
                  {savedQueries.map((query) => (
                    <div key={query.id} className="saved-query-item" onClick={() => handleLoadSavedQuery(query)}>
                      <div className="saved-query-info">
                        <span className="saved-query-name">{query.name}</span>
                        <span className="saved-query-collection">
                          <Hash size={12} />
                          {query.collection}
                        </span>
                        <code className="saved-query-filter">{JSON.stringify(query.filter)}</code>
                      </div>
                      <button
                        className="saved-query-delete"
                        onClick={(e) => handleDeleteSavedQuery(query.id, e)}
                        title="Delete query"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="data-empty welcome-state">
                <Database size={48} />
                <h3>Welcome to Redis OM Studio</h3>
                <p>Select a collection from the left panel to view documents</p>
              </div>
            )}
          </div>
        )}

        {/* Schema Tab */}
        {activeTab === "schema" && (
          <div className="schema-view">
            {loadingSchema ? (
              <div className="data-loading">
                <RefreshCw size={24} className="spinning" />
                <span>Analyzing schema...</span>
              </div>
            ) : !schema || !schema.fields || schema.fields.length === 0 ? (
              <div className="data-empty">
                <Database size={48} />
                <h3>No schema detected</h3>
                <p>Select a key group with documents to analyze</p>
              </div>
            ) : (
              <>
                <div className="schema-header">
                  <h2 className="schema-title">Schema: {selectedKey || "Select a key"}</h2>
                  <p className="schema-subtitle">
                    {schema.analyzedCount} documents analyzed
                    {schema.totalCount > schema.analyzedCount && (
                      <span style={{ color: "var(--text-tertiary)" }}> (of {schema.totalCount} total)</span>
                    )}
                  </p>
                </div>

                <table className="schema-table">
                  <thead>
                    <tr>
                      <th>Field Name</th>
                      <th>Type</th>
                      <th>Presence</th>
                      <th>Sample Values</th>
                    </tr>
                  </thead>
                  <tbody>
                    {schema.fields.map((field) => (
                      <tr key={field.name}>
                        <td>
                          <span className="schema-field-name">{field.name}</span>
                        </td>
                        <td>
                          <span className={`schema-type-badge ${field.type}`}>{field.type}</span>
                        </td>
                        <td>
                          <div className="schema-required">
                            {field.required ? (
                              <>
                                <Check size={14} className="schema-required-icon" />
                                <span>Required</span>
                              </>
                            ) : (
                              <>
                                <Circle size={14} className="schema-optional-icon" />
                                <span style={{ color: "var(--text-tertiary)" }}>{field.percentage}%</span>
                              </>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className="schema-samples">
                            {field.samples
                              .map((s) => (typeof s === "object" ? JSON.stringify(s) : String(s)))
                              .join(", ")}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        )}

        {/* Indexes Tab */}
        {activeTab === "indexes" && (
          <div className="indexes-view">
            {loadingIndexes ? (
              <div className="data-loading">
                <RefreshCw size={24} className="spinning" />
                <span>Loading indexes...</span>
              </div>
            ) : filteredIndexes.length === 0 ? (
              <div className="data-empty">
                <Database size={48} />
                <h3>No indexes found</h3>
                <p>
                  {selectedKey
                    ? `No indexes found for "${selectedKey}"`
                    : "RediSearch module may not be installed or no indexes have been created"}
                </p>
              </div>
            ) : (
              filteredIndexes.map((index) => (
                <div key={index.name} className="index-card">
                  <div className="index-card-header">
                    <span className="index-name">{index.name}</span>
                    <span className="index-stats">{index.documents} documents</span>
                  </div>
                  {index.prefix && (
                    <div className="index-prefix">
                      <span style={{ color: "var(--text-secondary)", marginRight: 8 }}>Prefix:</span>
                      <code>{index.prefix}</code>
                    </div>
                  )}
                  <div className="index-fields">
                    <span style={{ color: "var(--text-secondary)", marginRight: 8 }}>Fields:</span>
                    {index.fields && index.fields.length > 0 ? (
                      index.fields.map((field, idx) => (
                        <span key={idx} className="index-field-badge">
                          {typeof field === "object" ? `${field.name} (${field.type})` : field}
                        </span>
                      ))
                    ) : (
                      <span style={{ color: "var(--text-tertiary)" }}>No fields</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Aggregations Tab - Empty State */}
        {activeTab === "aggregations" && (
          <div className="empty-state">
            <Activity size={48} className="empty-state-icon" />
            <h3 className="empty-state-title">Aggregations</h3>
            <p className="empty-state-text">Aggregation pipeline builder coming soon</p>
          </div>
        )}

        {/* Validation Tab - Empty State */}
        {activeTab === "validation" && (
          <div className="empty-state">
            <Check size={48} className="empty-state-icon" />
            <h3 className="empty-state-title">Validation</h3>
            <p className="empty-state-text">Schema validation rules coming soon</p>
          </div>
        )}
      </main>

      {/* CLI Panel */}
      {cliOpen && (
        <div className="cli-panel">
          <div className="cli-header">
            <div className="cli-title">
              <Terminal size={14} />
              <span>CLI</span>
            </div>
            <div className="cli-header-actions">
              <button className="cli-header-btn" title="Minimize">
                −
              </button>
              <button className="cli-header-btn" onClick={() => setCliOpen(false)} title="Close">
                ×
              </button>
            </div>
          </div>
          <div className="cli-content">
            {cliHistory.map((item, idx) => (
              <div key={idx} className={`cli-line cli-${item.type}`}>
                {item.text}
              </div>
            ))}
            <div className="cli-input-line">
              <span className="cli-prompt">&gt;</span>
              <input
                type="text"
                className="cli-input"
                value={cliInput}
                onChange={(e) => setCliInput(e.target.value)}
                placeholder=""
                autoFocus
              />
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="explorer-footer">
        <div className={`footer-btn ${cliOpen ? "active" : ""}`} onClick={() => setCliOpen(!cliOpen)}>
          <Terminal size={14} />
          CLI
        </div>
        <div className="footer-btn">
          <BookOpen size={14} />
          Command Helper
        </div>
        <div className="footer-btn">
          <Activity size={14} />
          Profiler
        </div>
      </footer>

      {/* Data Modal (Add/Edit/Clone) */}
      <DataModal
        isOpen={dataModalOpen}
        onClose={() => {
          setDataModalOpen(false);
          setEditingDoc(null);
        }}
        onSave={handleSaveDoc}
        mode={dataModalMode}
        initialKey={editingDoc?.key || ""}
        initialValue={editingDoc?.value || null}
        prefix={selectedKey || ""}
      />

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={confirmModalOpen}
        onClose={() => {
          setConfirmModalOpen(false);
          setDeleteTarget(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Document(s)"
        message={
          deleteTarget?.isAllFiltered
            ? `Are you sure you want to delete ${deleteTarget.totalCount} filtered document(s)? This action cannot be undone.`
            : deleteTarget?.keys
            ? `Are you sure you want to delete ${deleteTarget.keys.length} document(s)? This action cannot be undone.`
            : `Are you sure you want to delete "${deleteTarget?.key}"? This action cannot be undone.`
        }
        confirmText="Delete"
        type="danger"
      />

      {/* Toast notifications */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Save Query Modal */}
      {showSaveQueryModal && (
        <div className="save-query-modal-overlay">
          <div className="save-query-modal">
            <h3>Save Query?</h3>
            <p>Do you want to save this filter query before closing?</p>
            <input
              type="text"
              value={saveQueryName}
              onChange={(e) => setSaveQueryName(e.target.value)}
              placeholder="Query name"
              className="save-query-input"
              autoFocus
            />
            <div className="save-query-actions">
              <button className="save-query-btn discard" onClick={handleDiscardQuery}>
                Don't Save
              </button>
              <button
                className="save-query-btn cancel"
                onClick={() => {
                  setShowSaveQueryModal(false);
                  setPendingCloseTab(null);
                  setSaveQueryName("");
                }}
              >
                Cancel
              </button>
              <button className="save-query-btn save" onClick={handleSaveQuery}>
                Save Query
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spinning {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default DatabaseExplorer;
