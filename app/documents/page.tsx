'use client';

import { useState, useEffect } from 'react';
import { FileText, Upload, Trash2, Download, RefreshCw, Zap, Database, User } from 'lucide-react';

interface DocumentData {
  id: string;
  userId: string;
  originalFilename: string;
  storageKey: string;
  mimeType: string;
  size: number;
  createdAt: string;
  user?: { name: string; email: string };
}

interface UserOption {
  id: string;
  name: string;
  email: string;
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentData[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [source, setSource] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [uploading, setUploading] = useState<boolean>(false);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users');
      const json = await res.json();
      if (res.ok && json.data) {
        setUsers(json.data);
        if (json.data.length > 0 && !selectedUserId) {
          setSelectedUserId(json.data[0].id);
        }
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const url = selectedUserId ? `/api/documents?userId=${selectedUserId}` : '/api/documents';
      const res = await fetch(url);
      const json = await res.json();
      if (res.ok) {
        setDocuments(json.data || []);
        setSource(json.source || 'db');
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to fetch documents' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Error loading documents' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [selectedUserId]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || !file) {
      setMessage({ type: 'error', text: 'Please select a user and choose a file to upload.' });
      return;
    }

    setUploading(true);
    setMessage(null);

    const formData = new FormData();
    formData.append('userId', selectedUserId);
    formData.append('file', file);

    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (res.ok) {
        setMessage({ type: 'success', text: 'File uploaded successfully to MinIO S3!' });
        setFile(null);
        // Reset file input element
        const fileInput = document.getElementById('file-upload') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        fetchDocuments();
      } else {
        setMessage({ type: 'error', text: json.error || 'Upload failed' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Error uploading file' });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      const res = await fetch(`/api/documents/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setMessage({ type: 'success', text: 'Document deleted from MinIO S3 & Postgres.' });
        fetchDocuments();
      } else {
        const json = await res.json();
        setMessage({ type: 'error', text: json.error || 'Delete failed' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Error deleting document' });
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Document Management</h1>
          <p className="text-slate-400 text-sm">Upload files to MinIO Object Storage & track metadata in PostgreSQL.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 flex items-center gap-2">
            {source === 'redis-cache' ? (
              <>
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                Data: <strong className="text-amber-400">Redis Cache</strong>
              </>
            ) : (
              <>
                <Database className="w-3.5 h-3.5 text-sky-400" />
                Data: <strong className="text-sky-400">PostgreSQL DB</strong>
              </>
            )}
          </span>
          <button
            onClick={fetchDocuments}
            disabled={loading}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all disabled:opacity-50"
            title="Refresh List"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`p-4 rounded-lg text-sm border ${
            message.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
              : 'bg-rose-950/40 border-rose-800 text-rose-300'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Form */}
        <div className="glass-panel p-6 space-y-4 h-fit">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Upload className="w-5 h-5 text-emerald-400" /> Upload Document
          </h2>
          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Select User</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-sky-500 transition-colors"
                >
                  <option value="">-- Select User --</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
                </select>
              </div>
              {users.length === 0 && (
                <p className="text-[11px] text-amber-400 mt-1">No users found. Create a user first in the Users page.</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Select File</label>
              <input
                id="file-upload"
                type="file"
                onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-300 file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-sky-500/20 file:text-sky-400 hover:file:bg-sky-500/30"
              />
            </div>

            <button
              type="submit"
              disabled={uploading || !file || !selectedUserId}
              className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 font-semibold text-white transition-all text-sm shadow-lg shadow-emerald-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {uploading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {uploading ? 'Uploading to MinIO...' : 'Upload File'}
            </button>
          </form>
        </div>

        {/* Documents List */}
        <div className="lg:col-span-2 glass-panel p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Documents ({documents.length})</h2>
            <div className="text-xs text-slate-400">
              Filter: {selectedUserId ? users.find((u) => u.id === selectedUserId)?.name || 'Selected User' : 'All Users'}
            </div>
          </div>

          {loading && documents.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm animate-pulse">
              Loading documents from storage...
            </div>
          ) : documents.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              No documents found for this user. Upload a file to start.
            </div>
          ) : (
            <div className="divide-y divide-slate-800/60">
              {documents.map((doc) => (
                <div key={doc.id} className="py-3.5 flex items-center justify-between hover:bg-slate-900/40 px-2 rounded-lg transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-sky-400 shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-slate-200 text-sm truncate" title={doc.originalFilename}>
                        {doc.originalFilename}
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-3 mt-0.5">
                        <span>{formatSize(doc.size)}</span>
                        <span>&bull;</span>
                        <span>{doc.user ? doc.user.name : doc.userId}</span>
                        <span>&bull;</span>
                        <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`/api/documents/${doc.id}/download`}
                      download
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all text-xs flex items-center gap-1.5"
                      title="Download File"
                    >
                      <Download className="w-3.5 h-3.5 text-sky-400" />
                      <span className="hidden sm:inline">Download</span>
                    </a>
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="p-2 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800/50 transition-all text-xs flex items-center gap-1.5"
                      title="Delete File"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
