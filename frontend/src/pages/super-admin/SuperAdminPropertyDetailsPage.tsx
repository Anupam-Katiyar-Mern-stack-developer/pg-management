// src/pages/super-admin/SuperAdminPropertyDetailsPage.tsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    Building2,
    MapPin,
    UserCheck,
    Mail,
    Phone,
    Ban,
    ShieldCheck,
    Gavel,
    MessageSquareWarning,
    IndianRupee,
    BedDouble,
    CheckCircle2,
    AlertCircle,
    Calendar,
} from 'lucide-react';
import { Badge, Button, Card, Input, Modal } from '../../components/common';
import type { AppDispatch, RootState } from '../../store';
import {
    clearSelectedSuperAdminProperty,
    clearSuperAdminPropertiesFeedback,
    fetchSuperAdminPropertyDetails,
    imposeSuperAdminPgPenalty,
    toggleSuperAdminPgBlock,
    updateSuperAdminPgPenaltyStatus,
} from '../../store/slices/superAdmin/properties.slice';
import type {
    ComplaintStatus,
    PenaltyStatus,
} from '../../types/superAdminProperties.types';

const formatCurrency = (amount: number): string =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);

const formatDate = (iso: string | null): string => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

const COMPLAINT_BADGE: Record<ComplaintStatus, 'danger' | 'warning' | 'success'> = {
    OPEN: 'danger',
    IN_PROGRESS: 'warning',
    RESOLVED: 'success',
};

const PENALTY_BADGE: Record<PenaltyStatus, 'danger' | 'success' | 'neutral'> = {
    UNPAID: 'danger',
    PAID: 'success',
    WAIVED: 'neutral',
};

export const SuperAdminPropertyDetailsPage: React.FC = () => {
    const { propertyId } = useParams<{ propertyId: string }>();
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const {
        selectedProperty,
        detailsLoading,
        submitting,
        penaltyUpdatingId,
        error,
        successMessage,
    } = useSelector((state: RootState) => state.superAdminProperties);

    const [activeImageIdx, setActiveImageIdx] = useState<number>(0);

    // Block / Unblock Modal
    const [blockModalOpen, setBlockModalOpen] = useState<boolean>(false);
    const [blockReason, setBlockReason] = useState<string>('');

    // Impose Penalty Modal
    const [penaltyModalOpen, setPenaltyModalOpen] = useState<boolean>(false);
    const [penaltyAmount, setPenaltyAmount] = useState<string>('');
    const [penaltyReason, setPenaltyReason] = useState<string>('');
    const [penaltyDueDate, setPenaltyDueDate] = useState<string>('');

    useEffect(() => {
        if (propertyId) {
            dispatch(fetchSuperAdminPropertyDetails(propertyId));
            setActiveImageIdx(0);
        }
        return () => {
            dispatch(clearSelectedSuperAdminProperty());
            dispatch(clearSuperAdminPropertiesFeedback());
        };
    }, [dispatch, propertyId]);

    const handleBlockSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!selectedProperty) return;

        const nextBlocked = !selectedProperty.isBlocked;
        const result = await dispatch(
            toggleSuperAdminPgBlock({
                propertyId: selectedProperty.id,
                isBlocked: nextBlocked,
                reason: nextBlocked ? blockReason.trim() || undefined : undefined,
            })
        );

        if (toggleSuperAdminPgBlock.fulfilled.match(result)) {
            setBlockModalOpen(false);
            setBlockReason('');
        }
    };

    const handleImposePenaltySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!selectedProperty) return;

        const amt = Number(penaltyAmount);
        if (Number.isNaN(amt) || amt <= 0 || !penaltyReason.trim()) return;

        const result = await dispatch(
            imposeSuperAdminPgPenalty({
                propertyId: selectedProperty.id,
                amount: amt,
                reason: penaltyReason.trim(),
                dueDate: penaltyDueDate || undefined,
            })
        );

        if (imposeSuperAdminPgPenalty.fulfilled.match(result)) {
            setPenaltyModalOpen(false);
            setPenaltyAmount('');
            setPenaltyReason('');
            setPenaltyDueDate('');
        }
    };

    if (detailsLoading) {
        return (
            <div className="py-16 text-center text-sm text-slate-500">
                Loading full PG property report, complaints, and penalties...
            </div>
        );
    }

    if (!selectedProperty) {
        return (
            <div className="space-y-4">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/super-admin/properties')}
                    className="inline-flex items-center gap-1.5"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to All PGs
                </Button>
                <Card padding="lg">
                    <p className="text-sm text-rose-600">{error || 'PG property not found.'}</p>
                </Card>
            </div>
        );
    }

    const activePhoto = selectedProperty.images[activeImageIdx] || null;

    return (
        <div className="space-y-6">
            {/* Top Action Bar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                    <button
                        type="button"
                        onClick={() => navigate('/super-admin/properties')}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Back to All Hostels &amp; PGs
                    </button>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-2xl font-bold text-slate-900">
                            {selectedProperty.name}
                        </h1>
                        <Badge variant="info" size="sm">
                            {selectedProperty.pgType}
                        </Badge>
                        <Badge
                            variant={selectedProperty.isBlocked ? 'danger' : 'success'}
                            size="sm"
                        >
                            {selectedProperty.isBlocked ? 'Blocked' : 'Active & Public'}
                        </Badge>
                    </div>
                </div>

                {/* Super Admin Disciplinary Controls */}
                <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
                    <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => setPenaltyModalOpen(true)}
                        className="inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700"
                    >
                        <Gavel className="w-4 h-4" />
                        Impose Penalty
                    </Button>

                    <Button
                        type="button"
                        variant={selectedProperty.isBlocked ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => {
                            setBlockReason('');
                            setBlockModalOpen(true);
                        }}
                        className={`inline-flex items-center gap-1.5 ${
                            selectedProperty.isBlocked
                                ? ''
                                : 'text-rose-600 border-rose-200 hover:bg-rose-50'
                        }`}
                    >
                        {selectedProperty.isBlocked ? (
                            <>
                                <ShieldCheck className="w-4 h-4" />
                                Unblock PG
                            </>
                        ) : (
                            <>
                                <Ban className="w-4 h-4" />
                                Block PG
                            </>
                        )}
                    </Button>
                </div>
            </div>

            {/* Active Block Warning Banner */}
            {selectedProperty.isBlocked && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 space-y-1">
                    <p className="text-sm font-bold flex items-center gap-1.5">
                        <Ban className="w-4 h-4" />
                        This PG Property is Currently Blocked
                    </p>
                    <p className="text-xs">
                        <strong>Reason:</strong>{' '}
                        {selectedProperty.blockReason || 'Blocked by Super Admin'}
                        {selectedProperty.blockedAt
                            ? ` • Blocked on ${formatDate(selectedProperty.blockedAt)}`
                            : ''}
                    </p>
                </div>
            )}

            {/* Feedback Alerts */}
            {successMessage && (
                <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{successMessage}</span>
                </div>
            )}

            {error && (
                <div className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Row 1: PG Photos & Details + Owner Admin & Occupancy */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left 2 Cols: Photos + Description + Amenities */}
                <Card padding="lg" className="lg:col-span-2 space-y-4">
                    <div className="w-full h-64 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden">
                        {activePhoto ? (
                            <img
                                src={activePhoto}
                                alt={selectedProperty.name}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-sm gap-1.5">
                                <Building2 className="w-8 h-8" />
                                <span>No PG Photos Uploaded</span>
                            </div>
                        )}
                    </div>

                    {selectedProperty.images.length > 1 && (
                        <div className="flex items-center gap-2 overflow-x-auto pb-1">
                            {selectedProperty.images.map((imgUrl, index) => (
                                <button
                                    key={imgUrl}
                                    type="button"
                                    onClick={() => setActiveImageIdx(index)}
                                    className={`w-20 h-14 rounded-lg overflow-hidden border-2 shrink-0 ${
                                        activeImageIdx === index
                                            ? 'border-indigo-600'
                                            : 'border-transparent opacity-70 hover:opacity-100'
                                    }`}
                                >
                                    <img
                                        src={imgUrl}
                                        alt={`PG view ${index + 1}`}
                                        className="w-full h-full object-cover"
                                    />
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="space-y-2 pt-2 border-t border-slate-100">
                        <p className="text-xs text-slate-600 flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                            <span>
                                {selectedProperty.locality ? `${selectedProperty.locality}, ` : ''}
                                {selectedProperty.city}
                                {selectedProperty.address ? ` — ${selectedProperty.address}` : ''}
                            </span>
                        </p>

                        {selectedProperty.description && (
                            <p className="text-sm text-slate-700 leading-relaxed">
                                {selectedProperty.description}
                            </p>
                        )}

                        {selectedProperty.amenities.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-2">
                                {selectedProperty.amenities.map((item) => (
                                    <span
                                        key={item}
                                        className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                                    >
                                        {item}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </Card>

                {/* Right Col: Owner Admin + Occupancy + Quick Counters */}
                <div className="space-y-6">
                    <Card padding="lg" className="space-y-3">
                        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                            <UserCheck className="w-4 h-4 text-indigo-600" />
                            Owner PG Admin
                        </h2>

                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                            <p className="font-bold text-slate-900 text-sm">
                                {selectedProperty.ownerAdmin.name}
                            </p>
                            <p className="text-xs text-slate-600 flex items-center gap-1.5">
                                <Mail className="w-3.5 h-3.5 text-slate-400" />
                                {selectedProperty.ownerAdmin.email}
                            </p>
                            {selectedProperty.ownerAdmin.phone && (
                                <p className="text-xs text-slate-600 flex items-center gap-1.5">
                                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                                    {selectedProperty.ownerAdmin.phone}
                                </p>
                            )}
                            <div className="pt-1">
                                <Badge variant="neutral" size="sm">
                                    Admin Status: {selectedProperty.ownerAdmin.approvalStatus}
                                </Badge>
                            </div>
                        </div>
                    </Card>

                    <Card padding="lg" className="space-y-3">
                        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                            <BedDouble className="w-4 h-4 text-indigo-600" />
                            Occupancy &amp; Compliance
                        </h2>

                        <div className="grid grid-cols-2 gap-2.5 text-xs">
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                                <p className="text-slate-500">Total Rooms</p>
                                <p className="text-lg font-bold text-slate-900 mt-0.5">
                                    {selectedProperty.occupancySummary.totalRooms}
                                </p>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                                <p className="text-slate-500">Beds Occupied</p>
                                <p className="text-lg font-bold text-slate-900 mt-0.5">
                                    {selectedProperty.occupancySummary.occupiedBeds} /{' '}
                                    {selectedProperty.occupancySummary.totalBeds}
                                </p>
                            </div>
                            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80">
                                <p className="text-amber-800">Total Complaints</p>
                                <p className="text-lg font-bold text-amber-900 mt-0.5">
                                    {selectedProperty.complaintsSummary.totalComplaints} (
                                    {selectedProperty.complaintsSummary.openComplaints} Open)
                                </p>
                            </div>
                            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200/80">
                                <p className="text-rose-800">Unpaid Penalties</p>
                                <p className="text-lg font-bold text-rose-900 mt-0.5">
                                    {formatCurrency(
                                        selectedProperty.penaltiesSummary.unpaidPenaltyAmount
                                    )}
                                </p>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Row 2: Tenant Complaints Against This PG */}
            <Card padding="lg" className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <MessageSquareWarning className="w-4 h-4 text-amber-600" />
                        Complaints Filed Against This PG (
                        {selectedProperty.complaintsSummary.totalComplaints})
                    </h2>

                    <div className="flex items-center gap-2 text-xs font-semibold">
                        <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700">
                            Open: {selectedProperty.complaintsSummary.openComplaints}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700">
                            Resolved: {selectedProperty.complaintsSummary.resolvedComplaints}
                        </span>
                    </div>
                </div>

                {selectedProperty.complaintsSummary.complaints.length === 0 ? (
                    <div className="py-8 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
                        Clean record — no complaints have been filed against this PG.
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
                        {selectedProperty.complaintsSummary.complaints.map((complaint) => (
                            <div
                                key={complaint.id}
                                className="p-4 bg-white flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                            >
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-bold text-sm text-slate-900">
                                            {complaint.subject}
                                        </span>
                                        <Badge variant="neutral" size="sm">
                                            {complaint.category}
                                        </Badge>
                                        <Badge
                                            variant={COMPLAINT_BADGE[complaint.status]}
                                            size="sm"
                                        >
                                            {complaint.status}
                                        </Badge>
                                    </div>
                                    {complaint.description && (
                                        <p className="text-xs text-slate-600">
                                            {complaint.description}
                                        </p>
                                    )}
                                    <p className="text-[11px] text-slate-400">
                                        Reported by <strong>{complaint.reporterName}</strong>
                                        {complaint.reporterEmail
                                            ? ` (${complaint.reporterEmail})`
                                            : ''}{' '}
                                        • {formatDate(complaint.createdAt)}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Card>

            {/* Row 3: Penalties Imposed by Super Admin */}
            <Card padding="lg" className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <Gavel className="w-4 h-4 text-rose-600" />
                        Penalties &amp; Compliance Fines (
                        {selectedProperty.penaltiesSummary.totalPenaltiesCount})
                    </h2>

                    <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold">
                            Unpaid Dues:{' '}
                            {formatCurrency(
                                selectedProperty.penaltiesSummary.unpaidPenaltyAmount
                            )}
                        </span>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setPenaltyModalOpen(true)}
                            className="inline-flex items-center gap-1"
                        >
                            <IndianRupee className="w-3.5 h-3.5" />
                            Add Penalty
                        </Button>
                    </div>
                </div>

                {selectedProperty.penaltiesSummary.penalties.length === 0 ? (
                    <div className="py-8 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
                        No penalties imposed on this PG property yet.
                    </div>
                ) : (
                    <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                                    <th className="py-3 px-4">Amount</th>
                                    <th className="py-3 px-4">Violation Reason</th>
                                    <th className="py-3 px-4">Imposed On</th>
                                    <th className="py-3 px-4">Due Date</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {selectedProperty.penaltiesSummary.penalties.map((pen) => {
                                    const isUpdating = penaltyUpdatingId === pen.id;
                                    return (
                                        <tr key={pen.id} className="hover:bg-slate-50/70">
                                            <td className="py-3 px-4 font-bold text-slate-900">
                                                {formatCurrency(pen.amount)}
                                            </td>
                                            <td className="py-3 px-4 text-xs text-slate-700 max-w-xs">
                                                {pen.reason}
                                            </td>
                                            <td className="py-3 px-4 text-xs text-slate-500">
                                                {formatDate(pen.createdAt)}
                                            </td>
                                            <td className="py-3 px-4 text-xs text-slate-500">
                                                {formatDate(pen.dueDate)}
                                            </td>
                                            <td className="py-3 px-4">
                                                <Badge
                                                    variant={PENALTY_BADGE[pen.status]}
                                                    size="sm"
                                                >
                                                    {pen.status}
                                                </Badge>
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                {pen.status === 'UNPAID' ? (
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            disabled={isUpdating}
                                                            onClick={() =>
                                                                dispatch(
                                                                    updateSuperAdminPgPenaltyStatus(
                                                                        {
                                                                            propertyId:
                                                                                selectedProperty.id,
                                                                            penaltyId: pen.id,
                                                                            status: 'PAID',
                                                                        }
                                                                    )
                                                                )
                                                            }
                                                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                                        >
                                                            Mark Paid
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={isUpdating}
                                                            onClick={() =>
                                                                dispatch(
                                                                    updateSuperAdminPgPenaltyStatus(
                                                                        {
                                                                            propertyId:
                                                                                selectedProperty.id,
                                                                            penaltyId: pen.id,
                                                                            status: 'WAIVED',
                                                                        }
                                                                    )
                                                                )
                                                            }
                                                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200"
                                                        >
                                                            Waive
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-slate-400">
                                                        {pen.paidAt
                                                            ? `Paid ${formatDate(pen.paidAt)}`
                                                            : 'Closed'}
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* Row 4: Rooms Breakdown Table */}
            <Card padding="lg" className="space-y-4">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <BedDouble className="w-4 h-4 text-indigo-600" />
                    Rooms &amp; Rent Structure ({selectedProperty.rooms.length})
                </h2>

                {selectedProperty.rooms.length === 0 ? (
                    <p className="text-sm text-slate-500">No rooms configured in this PG yet.</p>
                ) : (
                    <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                                    <th className="py-3 px-4">Room</th>
                                    <th className="py-3 px-4">Sharing</th>
                                    <th className="py-3 px-4">Rent / Bed</th>
                                    <th className="py-3 px-4">Deposit</th>
                                    <th className="py-3 px-4">Occupancy</th>
                                    <th className="py-3 px-4">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {selectedProperty.rooms.map((room) => (
                                    <tr key={room.id} className="hover:bg-slate-50/70">
                                        <td className="py-3 px-4 font-bold text-slate-900">
                                            Room {room.roomNumber}{' '}
                                            <span className="text-xs font-normal text-slate-400">
                                                (Floor {room.floorNumber})
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-xs text-slate-700">
                                            {room.roomType}
                                        </td>
                                        <td className="py-3 px-4 font-semibold text-slate-900">
                                            {formatCurrency(room.rentAmount)}
                                        </td>
                                        <td className="py-3 px-4 text-xs text-slate-600">
                                            {formatCurrency(room.securityDeposit)}
                                        </td>
                                        <td className="py-3 px-4 text-xs font-medium text-slate-700">
                                            {room.occupiedBeds} / {room.totalBeds} Beds
                                        </td>
                                        <td className="py-3 px-4">
                                            <Badge
                                                variant={
                                                    room.availableBeds > 0 ? 'success' : 'neutral'
                                                }
                                                size="sm"
                                            >
                                                {room.availableBeds > 0
                                                    ? `${room.availableBeds} Vacant`
                                                    : 'Full'}
                                            </Badge>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* Modal 1: Block / Unblock PG Property */}
            <Modal
                isOpen={blockModalOpen}
                onClose={() => setBlockModalOpen(false)}
                title={
                    selectedProperty.isBlocked
                        ? `Unblock PG — ${selectedProperty.name}`
                        : `Block PG — ${selectedProperty.name}`
                }
            >
                <form onSubmit={handleBlockSubmit} className="space-y-4">
                    {selectedProperty.isBlocked ? (
                        <p className="text-sm text-slate-600">
                            Unblocking <strong>{selectedProperty.name}</strong> will restore its
                            public listing on the website.
                        </p>
                    ) : (
                        <>
                            <p className="text-xs text-slate-600">
                                Blocking this PG will immediately remove it from public search
                                results until you unblock it.
                            </p>
                            <Input
                                label="Reason for Blocking"
                                required
                                placeholder="e.g., Multiple unresolved food & cleanliness complaints"
                                value={blockReason}
                                onChange={(e) => setBlockReason(e.target.value)}
                            />
                        </>
                    )}

                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setBlockModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            disabled={submitting}
                            className={
                                selectedProperty.isBlocked ? '' : 'bg-rose-600 hover:bg-rose-700'
                            }
                        >
                            {submitting
                                ? 'Updating...'
                                : selectedProperty.isBlocked
                                  ? 'Yes, Unblock PG'
                                  : 'Confirm Block'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Modal 2: Impose Penalty on PG */}
            <Modal
                isOpen={penaltyModalOpen}
                onClose={() => setPenaltyModalOpen(false)}
                title={`Impose Penalty — ${selectedProperty.name}`}
            >
                <form onSubmit={handleImposePenaltySubmit} className="space-y-4">
                    <p className="text-xs text-slate-600">
                        Impose a compliance fine on PG Admin{' '}
                        <strong>{selectedProperty.ownerAdmin.name}</strong> for facility or policy
                        violations.
                    </p>

                    <Input
                        label="Penalty Amount (₹)"
                        type="number"
                        min={100}
                        required
                        placeholder="e.g., 2500"
                        value={penaltyAmount}
                        onChange={(e) => setPenaltyAmount(e.target.value)}
                    />

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Violation Reason
                        </label>
                        <textarea
                            rows={3}
                            required
                            placeholder="Describe the complaint or facility violation..."
                            value={penaltyReason}
                            onChange={(e) => setPenaltyReason(e.target.value)}
                            className="w-full p-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            Payment Due Date (Optional)
                        </label>
                        <input
                            type="date"
                            value={penaltyDueDate}
                            onChange={(e) => setPenaltyDueDate(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPenaltyModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            disabled={submitting}
                            className="bg-amber-600 hover:bg-amber-700"
                        >
                            {submitting ? 'Imposing...' : 'Impose Penalty'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};