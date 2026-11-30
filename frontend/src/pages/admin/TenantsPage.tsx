// src/pages/admin/TenantsPage.tsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    fetchAdminDashboardThunk,
    deleteAdminTenant,
    addAdminTenant,
} from '../../store/slices/adminSlice';
import type { RootState, AppDispatch } from '../../store';

type DocType = 'AADHAAR' | 'PAN' | 'VOTER_ID' | 'OTHER';

interface TenantDoc {
    id: string;
    docType: DocType;
    fileName: string;
    fileUrl: string;
    fileType: string;
}

const initialForm = {
    name: '',
    phone: '',
    email: '',
    pgName: '',
    roomNumber: '',
    rent: '',
    status: 'ACTIVE',
};

const TenantsPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const { tenants, loading } = useSelector((state: RootState) => state.admin);

    const [search, setSearch] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [formData, setFormData] = useState(initialForm);
    const [docType, setDocType] = useState<DocType>('AADHAAR');
    const [documents, setDocuments] = useState<TenantDoc[]>([]);

    useEffect(() => {
        if (tenants.length === 0) {
            dispatch(fetchAdminDashboardThunk());
        }
    }, [dispatch, tenants.length]);

    const filteredTenants = tenants.filter(
        (t: any) =>
            t.name?.toLowerCase().includes(search.toLowerCase()) ||
            t.loginId?.toLowerCase().includes(search.toLowerCase()) ||
            t.phone?.includes(search)
    );

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setDocuments((prev) => [
            ...prev,
            {
                id: `doc-${Date.now()}`,
                docType,
                fileName: file.name,
                fileUrl: URL.createObjectURL(file),
                fileType: file.type,
            },
        ]);
        e.target.value = '';
    };

    const removeDocument = (docId: string) => {
        setDocuments((prev) => prev.filter((d) => d.id !== docId));
    };

    const handleAddTenant = (e: React.FormEvent) => {
        e.preventDefault();
        dispatch(
            addAdminTenant({
                ...formData,
                rent: Number(formData.rent),
                documents,
            } as any)
        );
        setFormData(initialForm);
        setDocuments([]);
        setShowAddModal(false);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Kya aap is tenant ko delete karna chahte hain?')) {
            dispatch(deleteAdminTenant(id));
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">My Tenants</h1>
                    <p className="text-sm text-gray-500">Total Tenants: {tenants.length}</p>
                </div>

                <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                    + Add Tenant
                </button>
            </div>

            {/* Search */}
            <div className="mb-5">
                <input
                    type="text"
                    placeholder="Search by Name, Login ID (SF-TEN-...), or Phone..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full sm:w-96 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {/* Table */}
            {loading ? (
                <p className="text-gray-500">Loading tenants...</p>
            ) : filteredTenants.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg border">
                    <p className="text-gray-500">Koi tenant nahi mila.</p>
                </div>
            ) : (
                <div className="overflow-x-auto bg-white rounded-lg shadow border">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-100 text-gray-700 text-sm">
                                <th className="p-3 border-b">Login ID</th>
                                <th className="p-3 border-b">Name</th>
                                <th className="p-3 border-b">Phone</th>
                                <th className="p-3 border-b">PG / Room</th>
                                <th className="p-3 border-b">Rent</th>
                                <th className="p-3 border-b">Docs</th>
                                <th className="p-3 border-b">Status</th>
                                <th className="p-3 border-b text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTenants.map((tenant: any) => (
                                <tr key={tenant.id} className="hover:bg-gray-50 border-b text-sm">
                                    <td className="p-3 font-mono font-medium text-blue-600">
                                        {tenant.loginId}
                                    </td>
                                    <td className="p-3 font-semibold text-gray-800">{tenant.name}</td>
                                    <td className="p-3 text-gray-600">{tenant.phone || '-'}</td>
                                    <td className="p-3 text-gray-600">
                                        {tenant.pgName || '-'}{' '}
                                        {tenant.roomNumber ? `(Room ${tenant.roomNumber})` : ''}
                                    </td>
                                    <td className="p-3 font-medium">₹{tenant.rent || 0}</td>
                                    <td className="p-3 text-gray-600">
                                        {tenant.documents?.length || 0}
                                    </td>
                                    <td className="p-3">
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                tenant.status === 'ACTIVE'
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-red-100 text-red-700'
                                            }`}
                                        >
                                            {tenant.status || 'ACTIVE'}
                                        </span>
                                    </td>
                                    <td className="p-3 text-right space-x-2">
                                        <button
                                            onClick={() => navigate(`/admin/tenants/${tenant.id}`)}
                                            className="text-blue-600 hover:underline font-medium"
                                        >
                                            View Details
                                        </button>
                                        <button
                                            onClick={() => handleDelete(tenant.id)}
                                            className="text-red-600 hover:underline font-medium"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Add Tenant Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4">Add New Tenant</h2>
                        <form onSubmit={handleAddTenant} className="space-y-3">
                            <input
                                type="text"
                                placeholder="Full Name"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full p-2 border rounded"
                            />
                            <input
                                type="tel"
                                placeholder="Phone Number"
                                required
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                className="w-full p-2 border rounded"
                            />
                            <input
                                type="email"
                                placeholder="Email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="w-full p-2 border rounded"
                            />
                            <div className="grid grid-cols-2 gap-2">
                                <input
                                    type="text"
                                    placeholder="PG Name"
                                    value={formData.pgName}
                                    onChange={(e) =>
                                        setFormData({ ...formData, pgName: e.target.value })
                                    }
                                    className="w-full p-2 border rounded"
                                />
                                <input
                                    type="text"
                                    placeholder="Room No."
                                    value={formData.roomNumber}
                                    onChange={(e) =>
                                        setFormData({ ...formData, roomNumber: e.target.value })
                                    }
                                    className="w-full p-2 border rounded"
                                />
                            </div>
                            <input
                                type="number"
                                placeholder="Monthly Rent (₹)"
                                required
                                value={formData.rent}
                                onChange={(e) => setFormData({ ...formData, rent: e.target.value })}
                                className="w-full p-2 border rounded"
                            />

                            {/* Document Upload */}
                            <div className="border-t pt-3">
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-2">
                                    Upload Documents (Aadhaar, PAN, etc.)
                                </label>
                                <div className="flex gap-2 mb-2">
                                    <select
                                        value={docType}
                                        onChange={(e) => setDocType(e.target.value as DocType)}
                                        className="p-2 border rounded text-sm bg-white"
                                    >
                                        <option value="AADHAAR">Aadhaar</option>
                                        <option value="PAN">PAN</option>
                                        <option value="VOTER_ID">Voter ID</option>
                                        <option value="OTHER">Other</option>
                                    </select>
                                    <input
                                        type="file"
                                        accept="image/*,.pdf"
                                        onChange={handleFileUpload}
                                        className="w-full text-sm text-gray-600 file:mr-2 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-blue-50 file:text-blue-700"
                                    />
                                </div>

                                {documents.length > 0 && (
                                    <ul className="space-y-1 mt-2">
                                        {documents.map((doc) => (
                                            <li
                                                key={doc.id}
                                                className="flex justify-between items-center bg-gray-50 px-3 py-1.5 rounded text-xs border"
                                            >
                                                <span className="truncate">
                                                    <strong className="text-blue-700">
                                                        {doc.docType}:
                                                    </strong>{' '}
                                                    {doc.fileName}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => removeDocument(doc.id)}
                                                    className="text-red-500 hover:underline ml-2"
                                                >
                                                    Remove
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="px-4 py-2 border rounded hover:bg-gray-100"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                >
                                    Save Tenant
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TenantsPage;