// src/pages/admin/MyPropertiesPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import {
    Building2,
    BedDouble,
    Plus,
    Trash2,
    Upload,
    MapPin,
    X,
    DoorOpen,
} from 'lucide-react';
import {
    Badge,
    Button,
    Card,
    Input,
    Modal,
    Select,
    type SelectOption,
} from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    addAdminProperty,
    addRoomToProperty,
    deleteAdminProperty,
    deleteRoomFromProperty,
    fetchAdminDashboardThunk,
} from '../../store/slices/adminSlice';
import type { AdminPGItem, AdminRoomItem } from '../../services/admin.service';

const GENDER_OPTIONS: SelectOption[] = [
    { label: 'Boys', value: 'Boys' },
    { label: 'Girls', value: 'Girls' },
    { label: 'Co-living', value: 'Co-living' },
];

const SHARING_OPTIONS: SelectOption[] = [
    { label: 'Single Sharing (1 Bed)', value: 'Single' },
    { label: 'Double Sharing (2 Beds)', value: 'Double' },
    { label: 'Triple Sharing (3 Beds)', value: 'Triple' },
];

const FALLBACK_IMAGE =
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80';

export const MyPropertiesPage: React.FC = () => {
    const { user } = useAuth();
    const dispatch = useAppDispatch();
    const { properties, loading } = useAppSelector((state) => state.admin);

    const allowedPgCount = user?.permissions?.allowed_pg_count ?? 2;
    const pgLimitReached = properties.length >= allowedPgCount;

    // Add PG Modal State
    const [pgModalOpen, setPgModalOpen] = useState<boolean>(false);
    const [pgImagePreview, setPgImagePreview] = useState<string>('');
    const [pgImageFileName, setPgImageFileName] = useState<string>('');
    const [pgForm, setPgForm] = useState({
        name: '',
        locality: '',
        city: '',
        gender: 'Boys' as AdminPGItem['gender'],
        startingRent: '',
    });

    // Add Room Modal State
    const [roomModalPgId, setRoomModalPgId] = useState<string | null>(null);
    const [roomForm, setRoomForm] = useState({
        roomNumber: '',
        sharingType: 'Double' as AdminRoomItem['sharingType'],
        totalBeds: '2',
        vacantBeds: '2',
        monthlyRent: '',
        depositAmount: '',
    });

    useEffect(() => {
        if (properties.length === 0) {
            dispatch(fetchAdminDashboardThunk());
        }
    }, [dispatch, properties.length]);

    const stats = useMemo(() => {
        const totalRooms = properties.reduce((sum, p) => sum + p.rooms.length, 0);
        const totalVacantBeds = properties.reduce((sum, p) => sum + p.vacantBeds, 0);
        return { totalRooms, totalVacantBeds };
    }, [properties]);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setPgImageFileName(file.name);
        const previewUrl = URL.createObjectURL(file);
        setPgImagePreview(previewUrl);
    };

    const clearUploadedImage = () => {
        setPgImagePreview('');
        setPgImageFileName('');
    };

    const handleCreatePG = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        dispatch(
            addAdminProperty({
                name: pgForm.name.trim(),
                locality: pgForm.locality.trim(),
                city: pgForm.city.trim(),
                gender: pgForm.gender,
                startingRent: Number(pgForm.startingRent),
                totalRooms: 0,
                vacantBeds: 0,
                imageUrl: pgImagePreview || FALLBACK_IMAGE,
            })
        );
        setPgModalOpen(false);
        setPgForm({ name: '', locality: '', city: '', gender: 'Boys', startingRent: '' });
        clearUploadedImage();
    };

    const handleSharingChange = (sharing: AdminRoomItem['sharingType']) => {
        const defaultBeds = sharing === 'Single' ? '1' : sharing === 'Double' ? '2' : '3';
        setRoomForm((prev) => ({
            ...prev,
            sharingType: sharing,
            totalBeds: defaultBeds,
            vacantBeds: defaultBeds,
        }));
    };

    const handleAddRoom = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!roomModalPgId) return;

        dispatch(
            addRoomToProperty({
                propertyId: roomModalPgId,
                room: {
                    roomNumber: roomForm.roomNumber.trim(),
                    sharingType: roomForm.sharingType,
                    totalBeds: Number(roomForm.totalBeds),
                    vacantBeds: Number(roomForm.vacantBeds),
                    monthlyRent: Number(roomForm.monthlyRent),
                    depositAmount: Number(roomForm.depositAmount),
                },
            })
        );

        setRoomModalPgId(null);
        setRoomForm({
            roomNumber: '',
            sharingType: 'Double',
            totalBeds: '2',
            vacantBeds: '2',
            monthlyRent: '',
            depositAmount: '',
        });
    };

    if (loading && properties.length === 0) {
        return (
            <div className="space-y-6">
                <div className="h-9 w-60 bg-slate-200 rounded-xl animate-pulse" />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[1, 2, 3].map((n) => (
                        <div key={n} className="h-24 bg-slate-100 rounded-2xl animate-pulse" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Building2 className="w-6 h-6 text-indigo-600" />
                        My PGs & Rooms
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Manage your hostels, upload PG photos, and add rooms with bed availability.
                    </p>
                </div>

                <Button
                    variant="primary"
                    disabled={pgLimitReached}
                    onClick={() => setPgModalOpen(true)}
                    className="inline-flex items-center gap-1.5"
                >
                    <Plus className="w-4 h-4" />
                    {pgLimitReached ? `PG Limit Reached (${allowedPgCount})` : 'Add New PG'}
                </Button>
            </div>

            {/* Summary KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card padding="md">
                    <p className="text-xs font-medium text-slate-500">Total PGs (Allowed Limit)</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                        {properties.length} / {allowedPgCount}
                    </p>
                </Card>
                <Card padding="md">
                    <p className="text-xs font-medium text-slate-500">Total Rooms</p>
                    <p className="text-2xl font-bold text-indigo-600 mt-1">{stats.totalRooms}</p>
                </Card>
                <Card padding="md">
                    <p className="text-xs font-medium text-slate-500">Total Vacant Beds</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-1">
                        {stats.totalVacantBeds}
                    </p>
                </Card>
            </div>

            {/* PG Cards + Rooms List */}
            {properties.length === 0 ? (
                <Card padding="lg" className="text-center py-14 space-y-3">
                    <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
                    <p className="text-base font-semibold text-slate-800">No PGs added yet</p>
                    <p className="text-sm text-slate-500">
                        Click &quot;Add New PG&quot; to list your first hostel and start adding rooms.
                    </p>
                    <Button variant="primary" size="sm" onClick={() => setPgModalOpen(true)}>
                        Add Your First PG
                    </Button>
                </Card>
            ) : (
                <div className="space-y-6">
                    {properties.map((pg) => (
                        <Card key={pg.id} padding="none" className="overflow-hidden">
                            {/* PG Top Banner */}
                            <div className="p-5 flex flex-col md:flex-row gap-5 border-b border-slate-100">
                                <img
                                    src={pg.imageUrl || FALLBACK_IMAGE}
                                    alt={pg.name}
                                    className="w-full md:w-48 h-36 object-cover rounded-xl bg-slate-100 shrink-0"
                                />

                                <div className="flex-1 flex flex-col justify-between gap-3">
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h2 className="text-lg font-bold text-slate-900">{pg.name}</h2>
                                                <Badge variant="neutral" size="sm">
                                                    {pg.gender}
                                                </Badge>
                                                <Badge
                                                    variant={pg.isApproved ? 'success' : 'warning'}
                                                    size="sm"
                                                    dot
                                                >
                                                    {pg.isApproved ? 'Live' : 'Pending Approval'}
                                                </Badge>
                                            </div>
                                            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                                                <MapPin className="w-3.5 h-3.5" />
                                                {pg.locality}, {pg.city}
                                            </p>
                                        </div>

                                        <p className="text-base font-bold text-slate-900">
                                            From ₹{pg.startingRent.toLocaleString('en-IN')}
                                            <span className="text-xs font-normal text-slate-500">/mo</span>
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                                        <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
                                            <span className="inline-flex items-center gap-1">
                                                <DoorOpen className="w-4 h-4 text-indigo-600" />
                                                {pg.rooms.length} Rooms
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-emerald-700">
                                                <BedDouble className="w-4 h-4" />
                                                {pg.vacantBeds} Vacant Beds
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="primary"
                                                size="sm"
                                                onClick={() => setRoomModalPgId(pg.id)}
                                                className="inline-flex items-center gap-1"
                                            >
                                                <Plus className="w-3.5 h-3.5" />
                                                Add Room
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => dispatch(deleteAdminProperty(pg.id))}
                                                className="inline-flex items-center gap-1 text-rose-600"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                                Delete PG
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Rooms Grid inside this PG */}
                            <div className="p-5 bg-slate-50/60">
                                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                                    Rooms in {pg.name} ({pg.rooms.length})
                                </p>

                                {pg.rooms.length === 0 ? (
                                    <p className="text-sm text-slate-500">
                                        No rooms added yet. Click &quot;Add Room&quot; above to add rooms and
                                        beds.
                                    </p>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {pg.rooms.map((room) => (
                                            <div
                                                key={room.id}
                                                className="bg-white border border-slate-200/80 rounded-xl p-3.5 space-y-2"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-semibold text-sm text-slate-900">
                                                        Room {room.roomNumber} • {room.sharingType}
                                                    </span>
                                                    <Badge
                                                        variant={room.vacantBeds > 0 ? 'success' : 'danger'}
                                                        size="sm"
                                                        dot
                                                    >
                                                        {room.vacantBeds}/{room.totalBeds} Vacant
                                                    </Badge>
                                                </div>

                                                <div className="flex items-center justify-between text-xs text-slate-600">
                                                    <span>
                                                        Rent:{' '}
                                                        <strong className="text-slate-900">
                                                            ₹{room.monthlyRent.toLocaleString('en-IN')}
                                                        </strong>
                                                    </span>
                                                    <span>
                                                        Deposit: ₹{room.depositAmount.toLocaleString('en-IN')}
                                                    </span>
                                                </div>

                                                <div className="flex justify-end pt-1">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            dispatch(
                                                                deleteRoomFromProperty({
                                                                    propertyId: pg.id,
                                                                    roomId: room.id,
                                                                })
                                                            )
                                                        }
                                                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                                                    >
                                                        <Trash2 className="w-3 h-3" />
                                                        Remove
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {/* Modal 1: Add New PG (with Local Image Upload & Preview) */}
            <Modal
                isOpen={pgModalOpen}
                onClose={() => setPgModalOpen(false)}
                title="Add New PG Property"
            >
                <form onSubmit={handleCreatePG} className="space-y-4">
                    <Input
                        label="PG / Hostel Name"
                        required
                        placeholder="e.g., Elevate Co-Living & PG"
                        value={pgForm.name}
                        onChange={(e) => setPgForm({ ...pgForm, name: e.target.value })}
                    />

                    <div className="grid grid-cols-2 gap-3">
                        <Input
                            label="Locality / Area"
                            required
                            placeholder="e.g., Sector 62"
                            value={pgForm.locality}
                            onChange={(e) => setPgForm({ ...pgForm, locality: e.target.value })}
                        />
                        <Input
                            label="City"
                            required
                            placeholder="e.g., Noida"
                            value={pgForm.city}
                            onChange={(e) => setPgForm({ ...pgForm, city: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Select
                            label="Gender Category"
                            options={GENDER_OPTIONS}
                            value={pgForm.gender}
                            placeholder=""
                            onChange={(e) =>
                                setPgForm({ ...pgForm, gender: e.target.value as AdminPGItem['gender'] })
                            }
                        />
                        <Input
                            label="Starting Rent (₹/mo)"
                            type="number"
                            required
                            min={1000}
                            placeholder="e.g., 7500"
                            value={pgForm.startingRent}
                            onChange={(e) => setPgForm({ ...pgForm, startingRent: e.target.value })}
                        />
                    </div>

                    {/* Image File Upload with Live Preview */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            PG Cover Image
                        </label>
                        {pgImagePreview ? (
                            <div className="relative rounded-xl overflow-hidden border border-slate-200">
                                <img
                                    src={pgImagePreview}
                                    alt="PG Preview"
                                    className="w-full h-40 object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={clearUploadedImage}
                                    className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/70 text-white hover:bg-slate-900"
                                    aria-label="Remove image"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                                <p className="text-xs text-slate-600 bg-white px-3 py-1.5 truncate">
                                    {pgImageFileName}
                                </p>
                            </div>
                        ) : (
                            <label className="flex flex-col items-center justify-center gap-1.5 px-4 py-6 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-colors">
                                <Upload className="w-5 h-5 text-indigo-600" />
                                <span className="text-xs font-medium text-slate-700">
                                    Click to upload PG photo
                                </span>
                                <span className="text-[11px] text-slate-400">
                                    JPG, PNG, or WEBP (Max 5MB)
                                </span>
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleImageUpload}
                                />
                            </label>
                        )}
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPgModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary">
                            Create PG
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Modal 2: Add Room inside selected PG */}
            <Modal
                isOpen={Boolean(roomModalPgId)}
                onClose={() => setRoomModalPgId(null)}
                title="Add Room to PG"
            >
                <form onSubmit={handleAddRoom} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <Input
                            label="Room Number"
                            required
                            placeholder="e.g., 205"
                            value={roomForm.roomNumber}
                            onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })}
                        />
                        <Select
                            label="Sharing Type"
                            options={SHARING_OPTIONS}
                            value={roomForm.sharingType}
                            placeholder=""
                            onChange={(e) =>
                                handleSharingChange(e.target.value as AdminRoomItem['sharingType'])
                            }
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Input
                            label="Total Beds"
                            type="number"
                            required
                            min={1}
                            value={roomForm.totalBeds}
                            onChange={(e) => setRoomForm({ ...roomForm, totalBeds: e.target.value })}
                        />
                        <Input
                            label="Vacant Beds"
                            type="number"
                            required
                            min={0}
                            max={Number(roomForm.totalBeds) || 10}
                            value={roomForm.vacantBeds}
                            onChange={(e) => setRoomForm({ ...roomForm, vacantBeds: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Input
                            label="Monthly Rent / Bed (₹)"
                            type="number"
                            required
                            min={1000}
                            placeholder="e.g., 8000"
                            value={roomForm.monthlyRent}
                            onChange={(e) => setRoomForm({ ...roomForm, monthlyRent: e.target.value })}
                        />
                        <Input
                            label="Security Deposit (₹)"
                            type="number"
                            required
                            min={0}
                            placeholder="e.g., 8000"
                            value={roomForm.depositAmount}
                            onChange={(e) =>
                                setRoomForm({ ...roomForm, depositAmount: e.target.value })
                            }
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setRoomModalPgId(null)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary">
                            Add Room
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};