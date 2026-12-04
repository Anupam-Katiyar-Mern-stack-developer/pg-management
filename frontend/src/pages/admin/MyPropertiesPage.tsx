// src/pages/admin/MyPropertiesPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Building2,
    BedDouble,
    Plus,
    Pencil,
    Trash2,
    MapPin,
    ImagePlus,
    X,
    CheckCircle2,
    AlertCircle,
    IndianRupee,
    Layers,
    Users,
} from 'lucide-react';
import { Badge, Button, Card, Input, Modal } from '../../components/common';
import type { AppDispatch, RootState } from '../../store';
import {
    clearPgPropertiesFeedback,
    createPgProperty,
    createPgRoom,
    deletePgProperty,
    deletePgRoom,
    fetchMyPgProperties,
    updatePgProperty,
    updatePgRoom,
} from '../../store/slices/pgAdmin/properties.slice';
import type {
    PgGenderType,
    PgPropertyWithRooms,
    PgRoomItem,
    RoomSharingType,
} from '../../types/pgAdminProperty.types';

const PG_AMENITY_OPTIONS = [
    'High-Speed Wi-Fi',
    '3 Times Meals',
    'Power Backup',
    'CCTV Security',
    'RO Drinking Water',
    'Washing Machine',
    'Housekeeping',
    'Two-Wheeler Parking',
];

const ROOM_AMENITY_OPTIONS = [
    'Attached Washroom',
    'Air Conditioner (AC)',
    'Balcony',
    'Study Table & Chair',
    'Personal Wardrobe',
    'Geyser',
];

const PG_TYPE_LABELS: Record<PgGenderType, { label: string; variant: 'info' | 'warning' | 'neutral' }> = {
    BOYS: { label: 'Boys PG', variant: 'info' },
    GIRLS: { label: 'Girls PG', variant: 'warning' },
    CO_ED: { label: 'Co-Ed PG', variant: 'neutral' },
};

const formatCurrency = (amount: number): string =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);

export const MyPropertiesPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const {
        allowedPgCount,
        properties,
        loading,
        submitting,
        deletingId,
        error,
        successMessage,
    } = useSelector((state: RootState) => state.pgAdminProperties);

    // PG Form Modal State (Create & Edit)
    const [pgModalOpen, setPgModalOpen] = useState(false);
    const [editingPg, setEditingPg] = useState<PgPropertyWithRooms | null>(null);
    const [pgName, setPgName] = useState('');
    const [pgType, setPgType] = useState<PgGenderType>('CO_ED');
    const [pgCity, setPgCity] = useState('');
    const [pgLocality, setPgLocality] = useState('');
    const [pgAddress, setPgAddress] = useState('');
    const [pgDescription, setPgDescription] = useState('');
    const [pgAmenities, setPgAmenities] = useState<string[]>([]);
    const [pgIsActive, setPgIsActive] = useState(true);
    const [pgRetainedImages, setPgRetainedImages] = useState<string[]>([]);
    const [pgNewFiles, setPgNewFiles] = useState<File[]>([]);

    // Room Form Modal State (Create & Edit)
    const [roomModalOpen, setRoomModalOpen] = useState(false);
    const [targetPgForRoom, setTargetPgForRoom] = useState<PgPropertyWithRooms | null>(null);
    const [editingRoom, setEditingRoom] = useState<PgRoomItem | null>(null);
    const [roomNumber, setRoomNumber] = useState('');
    const [floorNumber, setFloorNumber] = useState('0');
    const [roomType, setRoomType] = useState<RoomSharingType>('DOUBLE');
    const [rentAmount, setRentAmount] = useState('');
    const [securityDeposit, setSecurityDeposit] = useState('0');
    const [totalBeds, setTotalBeds] = useState('2');
    const [roomAmenities, setRoomAmenities] = useState<string[]>([]);
    const [roomIsAvailable, setRoomIsAvailable] = useState(true);
    const [roomRetainedImages, setRoomRetainedImages] = useState<string[]>([]);
    const [roomNewFiles, setRoomNewFiles] = useState<File[]>([]);

    // Delete Confirmation Modal State
    const [deleteTarget, setDeleteTarget] = useState<
        | { type: 'PG'; pg: PgPropertyWithRooms }
        | { type: 'ROOM'; pg: PgPropertyWithRooms; room: PgRoomItem }
        | null
    >(null);

    useEffect(() => {
        dispatch(fetchMyPgProperties());
    }, [dispatch]);

    const summaryStats = useMemo(() => {
        const totalRooms = properties.reduce((sum, p) => sum + p.totalRooms, 0);
        const totalBeds = properties.reduce((sum, p) => sum + p.totalBeds, 0);
        const availableBeds = properties.reduce((sum, p) => sum + p.availableBeds, 0);
        return { totalRooms, totalBeds, availableBeds };
    }, [properties]);

    const canAddMorePg = properties.length < allowedPgCount;

    // Preview URLs for newly chosen files
    const pgFilePreviews = useMemo(
        () => pgNewFiles.map((file) => ({ file, url: URL.createObjectURL(file) })),
        [pgNewFiles]
    );
    const roomFilePreviews = useMemo(
        () => roomNewFiles.map((file) => ({ file, url: URL.createObjectURL(file) })),
        [roomNewFiles]
    );

    const openCreatePgModal = () => {
        setEditingPg(null);
        setPgName('');
        setPgType('CO_ED');
        setPgCity('');
        setPgLocality('');
        setPgAddress('');
        setPgDescription('');
        setPgAmenities(['High-Speed Wi-Fi', 'RO Drinking Water']);
        setPgIsActive(true);
        setPgRetainedImages([]);
        setPgNewFiles([]);
        setPgModalOpen(true);
    };

    const openEditPgModal = (pg: PgPropertyWithRooms) => {
        setEditingPg(pg);
        setPgName(pg.name);
        setPgType(pg.pgType);
        setPgCity(pg.city);
        setPgLocality(pg.locality || '');
        setPgAddress(pg.address || '');
        setPgDescription(pg.description || '');
        setPgAmenities([...pg.amenities]);
        setPgIsActive(pg.isActive);
        setPgRetainedImages([...pg.images]);
        setPgNewFiles([]);
        setPgModalOpen(true);
    };

    const handlePgSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (editingPg) {
            const res = await dispatch(
                updatePgProperty({
                    propertyId: editingPg.id,
                    name: pgName.trim(),
                    pgType,
                    city: pgCity.trim(),
                    locality: pgLocality.trim(),
                    address: pgAddress.trim(),
                    description: pgDescription.trim(),
                    amenities: pgAmenities,
                    retainedImages: pgRetainedImages,
                    newImages: pgNewFiles,
                    isActive: pgIsActive,
                })
            );
            if (updatePgProperty.fulfilled.match(res)) {
                setPgModalOpen(false);
            }
            return;
        }

        const res = await dispatch(
            createPgProperty({
                name: pgName.trim(),
                pgType,
                city: pgCity.trim(),
                locality: pgLocality.trim() || undefined,
                address: pgAddress.trim(),
                description: pgDescription.trim() || undefined,
                amenities: pgAmenities,
                images: pgNewFiles,
            })
        );
        if (createPgProperty.fulfilled.match(res)) {
            setPgModalOpen(false);
        }
    };

    const openCreateRoomModal = (pg: PgPropertyWithRooms) => {
        setTargetPgForRoom(pg);
        setEditingRoom(null);
        setRoomNumber('');
        setFloorNumber('0');
        setRoomType('DOUBLE');
        setRentAmount('');
        setSecurityDeposit('0');
        setTotalBeds('2');
        setRoomAmenities(['Attached Washroom']);
        setRoomIsAvailable(true);
        setRoomRetainedImages([]);
        setRoomNewFiles([]);
        setRoomModalOpen(true);
    };

    const openEditRoomModal = (pg: PgPropertyWithRooms, room: PgRoomItem) => {
        setTargetPgForRoom(pg);
        setEditingRoom(room);
        setRoomNumber(room.roomNumber);
        setFloorNumber(String(room.floorNumber));
        setRoomType(room.roomType);
        setRentAmount(String(room.rentAmount));
        setSecurityDeposit(String(room.securityDeposit));
        setTotalBeds(String(room.totalBeds));
        setRoomAmenities([...room.amenities]);
        setRoomIsAvailable(room.isAvailable);
        setRoomRetainedImages([...room.images]);
        setRoomNewFiles([]);
        setRoomModalOpen(true);
    };

    const handleRoomSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!targetPgForRoom) return;

        if (editingRoom) {
            const res = await dispatch(
                updatePgRoom({
                    propertyId: targetPgForRoom.id,
                    roomId: editingRoom.id,
                    roomNumber: roomNumber.trim(),
                    floorNumber: Number(floorNumber) || 0,
                    roomType,
                    rentAmount: Number(rentAmount),
                    securityDeposit: Number(securityDeposit) || 0,
                    totalBeds: Math.max(1, Number(totalBeds) || 1),
                    amenities: roomAmenities,
                    retainedImages: roomRetainedImages,
                    newImages: roomNewFiles,
                    isAvailable: roomIsAvailable,
                })
            );
            if (updatePgRoom.fulfilled.match(res)) {
                setRoomModalOpen(false);
            }
            return;
        }

        const res = await dispatch(
            createPgRoom({
                propertyId: targetPgForRoom.id,
                roomNumber: roomNumber.trim(),
                floorNumber: Number(floorNumber) || 0,
                roomType,
                rentAmount: Number(rentAmount),
                securityDeposit: Number(securityDeposit) || 0,
                totalBeds: Math.max(1, Number(totalBeds) || 1),
                amenities: roomAmenities,
                images: roomNewFiles,
            })
        );
        if (createPgRoom.fulfilled.match(res)) {
            setRoomModalOpen(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;

        if (deleteTarget.type === 'PG') {
            const res = await dispatch(deletePgProperty(deleteTarget.pg.id));
            if (deletePgProperty.fulfilled.match(res)) {
                setDeleteTarget(null);
            }
        } else {
            const res = await dispatch(
                deletePgRoom({
                    propertyId: deleteTarget.pg.id,
                    roomId: deleteTarget.room.id,
                })
            );
            if (deletePgRoom.fulfilled.match(res)) {
                setDeleteTarget(null);
            }
        }
    };

    const toggleListValue = (
        list: string[],
        setter: React.Dispatch<React.SetStateAction<string[]>>,
        value: string
    ) => {
        setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Building2 className="w-6 h-6 text-indigo-600" />
                        My PGs &amp; Rooms
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Create PG buildings, add multiple rooms, and upload photos (auto-optimized
                        to WebP).
                    </p>
                </div>

                <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={!canAddMorePg}
                    onClick={openCreatePgModal}
                    className="inline-flex items-center gap-2 self-start sm:self-auto"
                >
                    <Plus className="w-4 h-4" />
                    Add New PG ({properties.length}/{allowedPgCount})
                </Button>
            </div>

            {/* Quota Warning Banner */}
            {!canAddMorePg && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center justify-between">
                    <span>
                        You have reached your plan limit of{' '}
                        <strong>
                            {allowedPgCount} PG {allowedPgCount === 1 ? 'property' : 'properties'}
                        </strong>
                        . Contact Super Admin from Support to increase your PG quota.
                    </span>
                </div>
            )}

            {/* KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Card padding="md">
                    <p className="text-xs font-medium text-slate-500">PG Quota Used</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                        {properties.length} / {allowedPgCount}
                    </p>
                </Card>

                <Card padding="md">
                    <p className="text-xs font-medium text-indigo-700">Total Rooms</p>
                    <p className="text-2xl font-bold text-indigo-700 mt-1">
                        {summaryStats.totalRooms}
                    </p>
                </Card>

                <Card padding="md">
                    <p className="text-xs font-medium text-slate-500">Total Bed Capacity</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                        {summaryStats.totalBeds}
                    </p>
                </Card>

                <Card padding="md">
                    <p className="text-xs font-medium text-emerald-700">Vacant Beds Ready</p>
                    <p className="text-2xl font-bold text-emerald-700 mt-1">
                        {summaryStats.availableBeds}
                    </p>
                </Card>
            </div>

            {/* Feedback Alerts */}
            {successMessage && (
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{successMessage}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => dispatch(clearPgPropertiesFeedback())}
                        className="text-xs font-semibold underline ml-3"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {error && (
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
                    <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>{error}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => dispatch(clearPgPropertiesFeedback())}
                        className="text-xs font-semibold underline ml-3"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* PG Properties List */}
            {loading && properties.length === 0 ? (
                <Card padding="lg">
                    <p className="text-center text-sm text-slate-500 py-8">
                        Loading your PG properties and rooms...
                    </p>
                </Card>
            ) : properties.length === 0 ? (
                <Card padding="lg" className="text-center space-y-3 py-12">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                        <Building2 className="w-6 h-6" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">No PG Properties Added Yet</h2>
                    <p className="text-sm text-slate-500 max-w-md mx-auto">
                        Start by adding your first PG building with photos and amenities, then add
                        rooms inside it.
                    </p>
                    <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={openCreatePgModal}
                        className="inline-flex items-center gap-1.5"
                    >
                        <Plus className="w-4 h-4" />
                        Create First PG
                    </Button>
                </Card>
            ) : (
                <div className="space-y-6">
                    {properties.map((pg) => {
                        const typeMeta = PG_TYPE_LABELS[pg.pgType] || PG_TYPE_LABELS.CO_ED;
                        const coverImg = pg.images[0];

                        return (
                            <Card key={pg.id} padding="lg" className="space-y-5">
                                {/* PG Header Row */}
                                <div className="flex flex-col lg:flex-row justify-between gap-4 pb-4 border-b border-slate-100">
                                    <div className="flex flex-col sm:flex-row gap-4 min-w-0">
                                        {/* Cover Photo */}
                                        <div className="w-full sm:w-36 h-28 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 relative">
                                            {coverImg ? (
                                                <img
                                                    src={coverImg}
                                                    alt={pg.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs gap-1">
                                                    <Building2 className="w-5 h-5" />
                                                    <span>No Photo</span>
                                                </div>
                                            )}
                                            {pg.images.length > 1 && (
                                                <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-slate-900/75 text-white text-[10px] font-semibold">
                                                    +{pg.images.length - 1} WebP
                                                </span>
                                            )}
                                        </div>

                                        {/* PG Info */}
                                        <div className="space-y-1.5 min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h2 className="text-lg font-bold text-slate-900">
                                                    {pg.name}
                                                </h2>
                                                <Badge variant={typeMeta.variant} size="sm">
                                                    {typeMeta.label}
                                                </Badge>
                                                <Badge
                                                    variant={pg.isActive ? 'success' : 'neutral'}
                                                    size="sm"
                                                >
                                                    {pg.isActive ? 'Public Visible' : 'Hidden'}
                                                </Badge>
                                            </div>

                                            <p className="text-xs text-slate-500 flex items-center gap-1">
                                                <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                                <span>
                                                    {pg.locality ? `${pg.locality}, ` : ''}
                                                    {pg.city}
                                                    {pg.address ? ` — ${pg.address}` : ''}
                                                </span>
                                            </p>

                                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 pt-0.5">
                                                <span className="font-semibold text-indigo-700">
                                                    {pg.totalRooms} Rooms
                                                </span>
                                                <span>•</span>
                                                <span>
                                                    Occupancy: <strong>{pg.occupiedBeds}</strong> /{' '}
                                                    {pg.totalBeds} Beds ({pg.availableBeds} Vacant)
                                                </span>
                                            </div>

                                            {pg.amenities.length > 0 && (
                                                <div className="flex flex-wrap gap-1 pt-1">
                                                    {pg.amenities.map((amenity) => (
                                                        <span
                                                            key={amenity}
                                                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px]"
                                                        >
                                                            {amenity}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* PG Actions */}
                                    <div className="flex flex-wrap items-start gap-2 shrink-0">
                                        <Button
                                            type="button"
                                            variant="primary"
                                            size="sm"
                                            onClick={() => openCreateRoomModal(pg)}
                                            className="inline-flex items-center gap-1.5"
                                        >
                                            <Plus className="w-3.5 h-3.5" />
                                            Add Room
                                        </Button>

                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => openEditPgModal(pg)}
                                            className="inline-flex items-center gap-1.5"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                            Edit PG
                                        </Button>

                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={deletingId === pg.id}
                                            onClick={() => setDeleteTarget({ type: 'PG', pg })}
                                            className="inline-flex items-center gap-1.5 text-rose-600 border-rose-200 hover:bg-rose-50"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                            Delete
                                        </Button>
                                    </div>
                                </div>

                                {/* Rooms Section Inside PG */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                                            <BedDouble className="w-4 h-4 text-indigo-600" />
                                            Rooms in {pg.name} ({pg.rooms.length})
                                        </h3>
                                    </div>

                                    {pg.rooms.length === 0 ? (
                                        <div className="p-6 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
                                            No rooms added to this PG yet. Click{' '}
                                            <strong>Add Room</strong> to create rooms and set bed
                                            rent.
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                            {pg.rooms.map((room) => (
                                                <div
                                                    key={room.id}
                                                    className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/50 hover:bg-white transition-colors flex flex-col justify-between gap-3"
                                                >
                                                    <div className="space-y-2.5">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    <span className="font-bold text-slate-900 text-sm">
                                                                        Room {room.roomNumber}
                                                                    </span>
                                                                    <Badge
                                                                        variant="info"
                                                                        size="sm"
                                                                    >
                                                                        {room.roomType}
                                                                    </Badge>
                                                                </div>
                                                                <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                                                    <Layers className="w-3 h-3" />
                                                                    Floor {room.floorNumber}
                                                                </p>
                                                            </div>

                                                            <Badge
                                                                variant={
                                                                    room.availableBeds > 0
                                                                        ? 'success'
                                                                        : 'danger'
                                                                }
                                                                size="sm"
                                                            >
                                                                {room.availableBeds > 0
                                                                    ? `${room.availableBeds} Bed Free`
                                                                    : 'Full'}
                                                            </Badge>
                                                        </div>

                                                        {/* Room Thumbnail Strip */}
                                                        {room.images.length > 0 && (
                                                            <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
                                                                {room.images
                                                                    .slice(0, 4)
                                                                    .map((imgUrl, i) => (
                                                                        <img
                                                                            key={imgUrl}
                                                                            src={imgUrl}
                                                                            alt={`Room ${room.roomNumber} pic ${i + 1}`}
                                                                            className="w-14 h-11 rounded-lg object-cover border border-slate-200 shrink-0"
                                                                        />
                                                                    ))}
                                                            </div>
                                                        )}

                                                        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                                                            <div className="p-2 rounded-lg bg-white border border-slate-200/70">
                                                                <p className="text-[10px] text-slate-400">
                                                                    Monthly Rent / Bed
                                                                </p>
                                                                <p className="font-bold text-slate-900 flex items-center gap-0.5">
                                                                    <IndianRupee className="w-3 h-3" />
                                                                    {formatCurrency(
                                                                        room.rentAmount
                                                                    ).replace('₹', '')}
                                                                </p>
                                                            </div>
                                                            <div className="p-2 rounded-lg bg-white border border-slate-200/70">
                                                                <p className="text-[10px] text-slate-400">
                                                                    Beds Occupied
                                                                </p>
                                                                <p className="font-bold text-slate-900 flex items-center gap-1">
                                                                    <Users className="w-3 h-3 text-indigo-500" />
                                                                    {room.occupiedBeds} /{' '}
                                                                    {room.totalBeds}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/70">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openEditRoomModal(pg, room)
                                                            }
                                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-200/70"
                                                        >
                                                            <Pencil className="w-3 h-3" />
                                                            Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={deletingId === room.id}
                                                            onClick={() =>
                                                                setDeleteTarget({
                                                                    type: 'ROOM',
                                                                    pg,
                                                                    room,
                                                                })
                                                            }
                                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50"
                                                        >
                                                            <Trash2 className="w-3 h-3" />
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Modal 1: Create / Edit PG Property */}
            <Modal
                isOpen={pgModalOpen}
                onClose={() => setPgModalOpen(false)}
                title={editingPg ? `Edit PG — ${editingPg.name}` : 'Add New PG Property'}
            >
                <form onSubmit={handlePgSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Input
                            label="PG / Hostel Name"
                            required
                            placeholder="e.g., StayFlow Residency"
                            value={pgName}
                            onChange={(e) => setPgName(e.target.value)}
                        />

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                PG Category
                            </label>
                            <select
                                value={pgType}
                                onChange={(e) => setPgType(e.target.value as PgGenderType)}
                                className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="BOYS">Boys PG</option>
                                <option value="GIRLS">Girls PG</option>
                                <option value="CO_ED">Co-Ed PG</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Input
                            label="City"
                            required
                            placeholder="e.g., Kanpur / Noida"
                            value={pgCity}
                            onChange={(e) => setPgCity(e.target.value)}
                        />
                        <Input
                            label="Locality / Sector"
                            placeholder="e.g., Kakadeo / Sector 62"
                            value={pgLocality}
                            onChange={(e) => setPgLocality(e.target.value)}
                        />
                    </div>

                    <Input
                        label="Full Street Address"
                        required
                        placeholder="Building number, landmark, street..."
                        value={pgAddress}
                        onChange={(e) => setPgAddress(e.target.value)}
                    />

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Description (Optional)
                        </label>
                        <textarea
                            rows={2}
                            placeholder="Highlight food quality, nearby metro/college, rules..."
                            value={pgDescription}
                            onChange={(e) => setPgDescription(e.target.value)}
                            className="w-full p-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* PG Amenities */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            PG Amenities
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                            {PG_AMENITY_OPTIONS.map((item) => {
                                const selected = pgAmenities.includes(item);
                                return (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() =>
                                            toggleListValue(pgAmenities, setPgAmenities, item)
                                        }
                                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                                            selected
                                                ? 'bg-indigo-600 text-white border-indigo-600'
                                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                        }`}
                                    >
                                        {item}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Existing Retained WebP Images (Edit Mode) */}
                    {editingPg && pgRetainedImages.length > 0 && (
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Existing WebP Photos (Click X to remove)
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {pgRetainedImages.map((url) => (
                                    <div key={url} className="relative w-20 h-16">
                                        <img
                                            src={url}
                                            alt="Existing PG"
                                            className="w-full h-full object-cover rounded-lg border border-slate-200"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setPgRetainedImages((prev) =>
                                                    prev.filter((u) => u !== url)
                                                )
                                            }
                                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Upload Multiple PG Photos */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Upload PG Photos (Auto-converted to .webp)
                        </label>
                        <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/40 text-xs font-semibold text-indigo-700 cursor-pointer hover:bg-indigo-50">
                            <ImagePlus className="w-4 h-4" />
                            <span>Select Multiple Images (JPG / PNG / WebP)</span>
                            <input
                                type="file"
                                multiple
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => {
                                    const files = Array.from(e.target.files || []);
                                    setPgNewFiles((prev) => [...prev, ...files].slice(0, 10));
                                    e.target.value = '';
                                }}
                            />
                        </label>

                        {pgFilePreviews.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                                {pgFilePreviews.map((item, index) => (
                                    <div key={item.url} className="relative w-20 h-16">
                                        <img
                                            src={item.url}
                                            alt="New upload preview"
                                            className="w-full h-full object-cover rounded-lg border border-indigo-200"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setPgNewFiles((prev) =>
                                                    prev.filter((_, i) => i !== index)
                                                )
                                            }
                                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-800 text-white flex items-center justify-center"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {editingPg && (
                        <label className="flex items-center gap-2 text-xs font-medium text-slate-700 pt-1">
                            <input
                                type="checkbox"
                                checked={pgIsActive}
                                onChange={(e) => setPgIsActive(e.target.checked)}
                                className="w-4 h-4 accent-indigo-600"
                            />
                            <span>Show this PG publicly on website</span>
                        </label>
                    )}

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPgModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary" disabled={submitting}>
                            {submitting
                                ? 'Saving & Optimizing...'
                                : editingPg
                                  ? 'Update PG'
                                  : 'Create PG'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Modal 2: Create / Edit Room */}
            <Modal
                isOpen={roomModalOpen}
                onClose={() => setRoomModalOpen(false)}
                title={
                    editingRoom
                        ? `Edit Room ${editingRoom.roomNumber} (${targetPgForRoom?.name ?? ''})`
                        : `Add Room to ${targetPgForRoom?.name ?? ''}`
                }
            >
                <form
                    onSubmit={handleRoomSubmit}
                    className="space-y-4 max-h-[75vh] overflow-y-auto pr-1"
                >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Input
                            label="Room Number"
                            required
                            placeholder="e.g., 101"
                            value={roomNumber}
                            onChange={(e) => setRoomNumber(e.target.value)}
                        />
                        <Input
                            label="Floor Number"
                            type="number"
                            min={0}
                            max={50}
                            value={floorNumber}
                            onChange={(e) => setFloorNumber(e.target.value)}
                        />
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Sharing Type
                            </label>
                            <select
                                value={roomType}
                                onChange={(e) => setRoomType(e.target.value as RoomSharingType)}
                                className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="SINGLE">Single Sharing</option>
                                <option value="DOUBLE">Double Sharing</option>
                                <option value="TRIPLE">Triple Sharing</option>
                                <option value="DORMITORY">Dormitory</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Input
                            label="Monthly Rent / Bed (₹)"
                            type="number"
                            min={500}
                            required
                            placeholder="6500"
                            value={rentAmount}
                            onChange={(e) => setRentAmount(e.target.value)}
                        />
                        <Input
                            label="Security Deposit (₹)"
                            type="number"
                            min={0}
                            placeholder="5000"
                            value={securityDeposit}
                            onChange={(e) => setSecurityDeposit(e.target.value)}
                        />
                        <Input
                            label="Total Beds"
                            type="number"
                            min={1}
                            max={20}
                            required
                            value={totalBeds}
                            onChange={(e) => setTotalBeds(e.target.value)}
                        />
                    </div>

                    {/* Room Amenities */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Room Features
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                            {ROOM_AMENITY_OPTIONS.map((item) => {
                                const selected = roomAmenities.includes(item);
                                return (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() =>
                                            toggleListValue(roomAmenities, setRoomAmenities, item)
                                        }
                                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                                            selected
                                                ? 'bg-indigo-600 text-white border-indigo-600'
                                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                        }`}
                                    >
                                        {item}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Existing Retained Room Images */}
                    {editingRoom && roomRetainedImages.length > 0 && (
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Existing Room WebP Photos
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {roomRetainedImages.map((url) => (
                                    <div key={url} className="relative w-20 h-16">
                                        <img
                                            src={url}
                                            alt="Existing room"
                                            className="w-full h-full object-cover rounded-lg border border-slate-200"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setRoomRetainedImages((prev) =>
                                                    prev.filter((u) => u !== url)
                                                )
                                            }
                                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Upload Room Photos */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Upload Room Photos (Auto-converted to .webp)
                        </label>
                        <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/40 text-xs font-semibold text-indigo-700 cursor-pointer hover:bg-indigo-50">
                            <ImagePlus className="w-4 h-4" />
                            <span>Select Multiple Room Images</span>
                            <input
                                type="file"
                                multiple
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => {
                                    const files = Array.from(e.target.files || []);
                                    setRoomNewFiles((prev) => [...prev, ...files].slice(0, 10));
                                    e.target.value = '';
                                }}
                            />
                        </label>

                        {roomFilePreviews.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                                {roomFilePreviews.map((item, index) => (
                                    <div key={item.url} className="relative w-20 h-16">
                                        <img
                                            src={item.url}
                                            alt="Room preview"
                                            className="w-full h-full object-cover rounded-lg border border-indigo-200"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setRoomNewFiles((prev) =>
                                                    prev.filter((_, i) => i !== index)
                                                )
                                            }
                                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-800 text-white flex items-center justify-center"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {editingRoom && (
                        <label className="flex items-center gap-2 text-xs font-medium text-slate-700 pt-1">
                            <input
                                type="checkbox"
                                checked={roomIsAvailable}
                                onChange={(e) => setRoomIsAvailable(e.target.checked)}
                                className="w-4 h-4 accent-indigo-600"
                            />
                            <span>Mark room open for new bookings</span>
                        </label>
                    )}

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setRoomModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary" disabled={submitting}>
                            {submitting
                                ? 'Saving & Optimizing...'
                                : editingRoom
                                  ? 'Update Room'
                                  : 'Add Room'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Modal 3: Delete Confirmation */}
            <Modal
                isOpen={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                title={
                    deleteTarget?.type === 'PG'
                        ? `Delete PG — ${deleteTarget.pg.name}`
                        : `Delete Room ${deleteTarget?.room.roomNumber ?? ''}`
                }
            >
                <div className="space-y-4">
                    <p className="text-sm text-slate-600">
                        {deleteTarget?.type === 'PG' ? (
                            <>
                                Are you sure you want to permanently delete{' '}
                                <strong>{deleteTarget.pg.name}</strong> along with all its rooms and
                                stored WebP photos?
                            </>
                        ) : (
                            <>
                                Are you sure you want to delete{' '}
                                <strong>Room {deleteTarget?.room.roomNumber}</strong> and its stored
                                WebP photos?
                            </>
                        )}
                    </p>

                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleteTarget(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="primary"
                            onClick={handleConfirmDelete}
                            disabled={Boolean(deletingId)}
                            className="bg-rose-600 hover:bg-rose-700"
                        >
                            {deletingId ? 'Deleting...' : 'Yes, Delete'}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};