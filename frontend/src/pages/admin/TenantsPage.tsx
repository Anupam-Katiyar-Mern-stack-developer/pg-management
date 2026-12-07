// src/pages/admin/TenantsPage.tsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    fetchMyTenantsThunk,
    fetchTenantPropertiesThunk,
    createTenantThunk,
    toggleBlockTenantThunk,
    deleteTenantThunk,
    clearTenantMessages,
} from '../../store/slices/pgAdmin/pgAdminTenantSlice';
import type { RootState, AppDispatch } from '../../store';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const getInitialForm = () => ({
    name: '',
    phone: '',
    email: '',
    propertyId: '',
    roomId: '',
    bedLabel: '',
    rent: '',
    securityDeposit: '',
    joiningDate: new Date().toISOString().split('T')[0],
    aadharNumber: '',
    emergencyContact: '',
    permanentAddress: '',
});

const TenantsPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const {
        tenants,
        properties,
        loading,
        submitting,
        actionLoadingId,
        error,
        successMessage,
    } = useSelector((state: RootState) => state.pgAdminTenant);

    const [search, setSearch] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [formData, setFormData] = useState(getInitialForm);
    const [aadharFile, setAadharFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [fileError, setFileError] = useState<string | null>(null);

    useEffect(() => {
        dispatch(fetchMyTenantsThunk());
        dispatch(fetchTenantPropertiesThunk());
    }, [dispatch]);

    const filteredTenants = tenants.filter(
        (t) =>
            t.name?.toLowerCase().includes(search.toLowerCase()) ||
            t.loginId?.toLowerCase().includes(search.toLowerCase()) ||
            t.phone?.includes(search)
    );

    const selectedProperty = properties.find(
        (p) => String(p.id) === String(formData.propertyId)
    );
    const availableRooms = (selectedProperty?.rooms || []).filter(
        (r) => r.isAvailable && r.availableBeds > 0
    );

    const handlePropertyChange = (propertyId: string) => {
        setFormData((prev) => ({
            ...prev,
            propertyId,
            roomId: '',
        }));
    };

    const handleRoomChange = (roomId: string) => {
        const chosenRoom = availableRooms.find((r) => String(r.id) === String(roomId));
        setFormData((prev) => ({
            ...prev,
            roomId,
            rent: chosenRoom ? String(chosenRoom.rentAmount) : prev.rent,
            securityDeposit: chosenRoom
                ? String(chosenRoom.securityDeposit)
                : prev.securityDeposit,
        }));
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        setFileError(null);
        if (!file) return;

        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
            setFileError('Sirf JPG, PNG ya WebP image hi allowed hai.');
            e.target.value = '';
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setFileError('Image size 5MB se kam honi chahiye.');
            e.target.value = '';
            return;
        }

        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setAadharFile(file);
        setPreviewUrl(URL.createObjectURL(file));
        e.target.value = '';
    };

    const removeDocument = () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setAadharFile(null);
        setPreviewUrl(null);
        setFileError(null);
    };

    const openModal = () => {
        dispatch(clearTenantMessages());
        setShowAddModal(true);
    };

    const closeModal = () => {
        setShowAddModal(false);
        setFormData(getInitialForm());
        removeDocument();
    };

    const handleAddTenant = async (e: React.FormEvent) => {
        e.preventDefault();

        const resultAction = await dispatch(
            createTenantThunk({
                name: formData.name.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim(),
                propertyId: formData.propertyId || undefined,
                roomId: formData.roomId || undefined,
                bedLabel: formData.bedLabel.trim() || undefined,
                monthlyRent: formData.rent ? Number(formData.rent) : 0,
                securityDeposit: formData.securityDeposit
                    ? Number(formData.securityDeposit)
                    : 0,
                joiningDate: formData.joiningDate || undefined,
                aadharNumber: formData.aadharNumber.trim() || undefined,
                emergencyContact: formData.emergencyContact.trim() || undefined,
                permanentAddress: formData.permanentAddress.trim() || undefined,
                aadharImage: aadharFile,
            })
        );

        if (createTenantThunk.fulfilled.match(resultAction)) {
            closeModal();
        }
    };

    const handleToggleBlock = (tenantId: string, currentlyBlocked: boolean, name: string) => {
        const actionLabel = currentlyBlocked ? 'unblock' : 'block';
        if (window.confirm(`Kya aap ${name} ko ${actionLabel} karna chahte hain?`)) {
            dispatch(toggleBlockTenantThunk({ tenantId }));
        }
    };

    const handleDelete = (tenantId: string, name: string) => {
        if (
            window.confirm(
                `Kya aap ${name} ko permanently delete karna chahte hain? Unka room bed free ho jayega.`
            )
        ) {
            dispatch(deleteTenantThunk(tenantId));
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
                    onClick={openModal}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                    + Add Tenant
                </button>
            </div>

            {/* Alerts */}
            {successMessage && (
                <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm flex justify-between items-center">
                    <span>{successMessage}</span>
                    <button
                        onClick={() => dispatch(clearTenantMessages())}
                        className="text-xs underline ml-4"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {error && !showAddModal && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                    {error}
                </div>
            )}

            {/* Search */}
            <div className="mb-5">
                <input
                    type="text"
                    placeholder="Search by Name, Login ID (TNT-...), or Phone..."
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
                            {filteredTenants.map((tenant) => {
                                const isBusy = actionLoadingId === tenant.id;
                                return (
                                    <tr key={tenant.id} className="hover:bg-gray-50 border-b text-sm">
                                        <td className="p-3 font-mono font-medium text-blue-600">
                                            {tenant.loginId}
                                        </td>
                                        <td className="p-3">
                                            <div className="font-semibold text-gray-800">
                                                {tenant.name}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                {tenant.email}
                                            </div>
                                        </td>
                                        <td className="p-3 text-gray-600">{tenant.phone || '-'}</td>
                                        <td className="p-3 text-gray-600">
                                            {tenant.pgName || '-'}{' '}
                                            {tenant.roomNumber ? `(Room ${tenant.roomNumber})` : ''}
                                            {tenant.bedLabel ? ` • ${tenant.bedLabel}` : ''}
                                        </td>
                                        <td className="p-3 font-medium">₹{tenant.monthlyRent || 0}</td>
                                        <td className="p-3 text-gray-600">
                                            {tenant.aadharDocUrl ? (
                                                <a
                                                    href={tenant.aadharDocUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="text-blue-600 hover:underline text-xs font-medium"
                                                >
                                                    View ID
                                                </a>
                                            ) : (
                                                <span className="text-xs text-gray-400">0</span>
                                            )}
                                        </td>
                                        <td className="p-3">
                                            <span
                                                className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                    tenant.status === 'ACTIVE'
                                                        ? 'bg-green-100 text-green-700'
                                                        : 'bg-red-100 text-red-700'
                                                }`}
                                            >
                                                {tenant.status}
                                            </span>
                                        </td>
                                        <td className="p-3 text-right space-x-3 whitespace-nowrap">
                                            <button
                                                onClick={() =>
                                                    navigate(`/admin/tenants/${tenant.id}`)
                                                }
                                                className="text-blue-600 hover:underline font-medium"
                                            >
                                                View Details
                                            </button>
                                            <button
                                                disabled={isBusy}
                                                onClick={() =>
                                                    handleToggleBlock(
                                                        tenant.id,
                                                        tenant.isBlocked,
                                                        tenant.name
                                                    )
                                                }
                                                className={`hover:underline font-medium disabled:opacity-50 ${
                                                    tenant.isBlocked
                                                        ? 'text-emerald-600'
                                                        : 'text-amber-600'
                                                }`}
                                            >
                                                {isBusy
                                                    ? '...'
                                                    : tenant.isBlocked
                                                    ? 'Unblock'
                                                    : 'Block'}
                                            </button>
                                            <button
                                                disabled={isBusy}
                                                onClick={() =>
                                                    handleDelete(tenant.id, tenant.name)
                                                }
                                                className="text-red-600 hover:underline font-medium disabled:opacity-50"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Add Tenant Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">Add New Tenant</h2>
                                <p className="text-xs text-gray-500">
                                    Tenant register hone ke baad Login ID aur password email par jayega
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="text-gray-400 hover:text-gray-600 text-lg font-bold px-2"
                            >
                                ✕
                            </button>
                        </div>

                        {error && (
                            <div className="mb-3 p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleAddTenant} className="space-y-3 text-sm">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Full Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Rahul Sharma"
                                    required
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData({ ...formData, name: e.target.value })
                                    }
                                    className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Phone Number <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="tel"
                                        placeholder="9876543210"
                                        required
                                        value={formData.phone}
                                        onChange={(e) =>
                                            setFormData({ ...formData, phone: e.target.value })
                                        }
                                        className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Email <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        placeholder="rahul@example.com"
                                        required
                                        value={formData.email}
                                        onChange={(e) =>
                                            setFormData({ ...formData, email: e.target.value })
                                        }
                                        className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Select PG
                                    </label>
                                    <select
                                        value={formData.propertyId}
                                        onChange={(e) => handlePropertyChange(e.target.value)}
                                        className="w-full p-2 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">-- Select PG --</option>
                                        {properties.map((pg) => (
                                            <option key={pg.id} value={pg.id}>
                                                {pg.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Select Room
                                    </label>
                                    <select
                                        value={formData.roomId}
                                        onChange={(e) => handleRoomChange(e.target.value)}
                                        disabled={!formData.propertyId}
                                        className="w-full p-2 border rounded-lg bg-white disabled:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">
                                            {!formData.propertyId
                                                ? 'Select PG first'
                                                : availableRooms.length === 0
                                                ? 'No beds available'
                                                : '-- Select Room --'}
                                        </option>
                                        {availableRooms.map((room) => (
                                            <option key={room.id} value={room.id}>
                                                Room {room.roomNumber} ({room.availableBeds} bed left)
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Bed Label
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Bed-A"
                                        value={formData.bedLabel}
                                        onChange={(e) =>
                                            setFormData({ ...formData, bedLabel: e.target.value })
                                        }
                                        className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Joining Date
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.joiningDate}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                joiningDate: e.target.value,
                                            })
                                        }
                                        className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Monthly Rent (₹) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="8000"
                                        required
                                        min="0"
                                        value={formData.rent}
                                        onChange={(e) =>
                                            setFormData({ ...formData, rent: e.target.value })
                                        }
                                        className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Security Deposit (₹)
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="16000"
                                        min="0"
                                        value={formData.securityDeposit}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                securityDeposit: e.target.value,
                                            })
                                        }
                                        className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Aadhaar Number
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter Aadhaar Number"
                                        value={formData.aadharNumber}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                aadharNumber: e.target.value,
                                            })
                                        }
                                        className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Emergency Contact
                                    </label>
                                    <input
                                        type="tel"
                                        placeholder="Guardian Phone"
                                        value={formData.emergencyContact}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                emergencyContact: e.target.value,
                                            })
                                        }
                                        className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Permanent Address
                                </label>
                                <textarea
                                    rows={2}
                                    placeholder="House/Street, City, State, PIN"
                                    value={formData.permanentAddress}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            permanentAddress: e.target.value,
                                        })
                                    }
                                    className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="border-t pt-3">
                                <label className="block text-xs font-semibold text-gray-600 uppercase mb-2">
                                    Upload Aadhaar / ID Photo (JPG, PNG, WebP)
                                </label>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/jpg"
                                    onChange={handleFileUpload}
                                    className="w-full text-sm text-gray-600 file:mr-2 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                />
                                {fileError && (
                                    <p className="text-xs text-red-600 mt-1">{fileError}</p>
                                )}

                                {aadharFile && previewUrl && (
                                    <div className="flex justify-between items-center bg-gray-50 px-3 py-2 rounded-lg text-xs border mt-2">
                                        <div className="flex items-center gap-2 truncate">
                                            <img
                                                src={previewUrl}
                                                alt="ID Preview"
                                                className="w-10 h-8 object-cover rounded border"
                                            />
                                            <span className="truncate">{aadharFile.name}</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={removeDocument}
                                            className="text-red-500 hover:underline ml-2"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={submitting}
                                    className="px-4 py-2 border rounded-lg hover:bg-gray-100 disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {submitting ? 'Saving...' : 'Save Tenant'}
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