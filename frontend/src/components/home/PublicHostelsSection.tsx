// src/components/home/PublicHostelsSection.tsx
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Building2,
    MapPin,
    BedDouble,
    ArrowRight,
    ArrowUpRight,
    Images,
    ShieldCheck,
    DoorOpen,
    RefreshCw,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    fetchHomeDataThunk,
    clearHomeError,
} from '../../store/slices/public/home.slice';

const formatINR = (amount: number): string =>
    `₹${Number(amount || 0).toLocaleString('en-IN')}`;

export const PublicHostelsSection: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const { hostels, stats, loading, error } = useAppSelector(
        (state) => state.home
    );

    useEffect(() => {
        if (hostels.length === 0 && !stats && !loading) {
            dispatch(fetchHomeDataThunk());
        }
    }, [dispatch, hostels.length, stats, loading]);

    const handleRetry = () => {
        dispatch(clearHomeError());
        dispatch(fetchHomeDataThunk());
    };

    const handleOpenHostelDetails = (hostelId: string) => {
        navigate(`/pg/${hostelId}`);
    };

    return (
        <section className="py-14 md:py-18 bg-gradient-to-b from-slate-50/90 via-white to-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                {/* Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-semibold">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Live Vacant Rooms</span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                            Available Hostels &amp; PGs
                        </h2>
                        <p className="text-sm text-slate-500 max-w-2xl">
                            Click on any hostel to view room photos, floor-wise bed availability, and direct owner contact.
                        </p>
                    </div>

                    <div className="flex items-center gap-3 self-start sm:self-auto">
                        {!loading && hostels.length > 0 && (
                            <span className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700">
                                <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                                {hostels.length}{' '}
                                {hostels.length === 1 ? 'Hostel' : 'Hostels'} Available
                            </span>
                        )}

                        <button
                            type="button"
                            onClick={() => navigate('/search')}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-indigo-50 text-indigo-600 border border-slate-200 hover:border-indigo-200 text-xs font-semibold shadow-2xs transition cursor-pointer"
                        >
                            <span>View All PGs</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>

                {/* Error State */}
                {error && (
                    <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex flex-col sm:flex-row items-center justify-between gap-3">
                        <span>{error}</span>
                        <button
                            type="button"
                            onClick={handleRetry}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition cursor-pointer shrink-0"
                        >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Retry</span>
                        </button>
                    </div>
                )}

                {/* Loading Skeleton */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                            <div
                                key={n}
                                className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden"
                            >
                                <div className="h-56 bg-slate-200/80" />
                                <div className="p-5 space-y-3">
                                    <div className="h-5 w-3/4 bg-slate-200 rounded-lg" />
                                    <div className="h-4 w-1/2 bg-slate-100 rounded-lg" />
                                    <div className="flex gap-2 pt-2">
                                        <div className="h-6 w-16 bg-slate-100 rounded-lg" />
                                        <div className="h-6 w-16 bg-slate-100 rounded-lg" />
                                    </div>
                                    <div className="h-10 bg-slate-100 rounded-xl mt-4" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : hostels.length === 0 ? (
                    /* Empty State */
                    <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-slate-300 space-y-2.5">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center">
                            <Building2 className="w-7 h-7" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">
                            No Vacant Hostels Right Now
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                            Abhi sabhi listed hostels full hain. Jaise hi koi bed ya room vacant hoga, yahan automatically show ho jayega.
                        </p>
                    </div>
                ) : (
                    /* Vacant Hostels Card Grid */
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {hostels.map((hostel) => {
                            const coverImage = hostel.images?.[0] || null;
                            const locationText = [hostel.locality, hostel.city]
                                .filter(Boolean)
                                .join(', ');

                            return (
                                <article
                                    key={hostel.id}
                                    onClick={() => handleOpenHostelDetails(hostel.id)}
                                    className="group bg-white rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-indigo-300/80 hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between cursor-pointer"
                                >
                                    <div>
                                        {/* Image Banner */}
                                        <div className="relative h-56 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 overflow-hidden">
                                            {coverImage ? (
                                                <img
                                                    src={coverImage}
                                                    alt={hostel.name}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex flex-col items-center justify-center text-indigo-200/70 gap-2">
                                                    <Building2 className="w-12 h-12" />
                                                    <span className="text-xs font-medium">
                                                        Verified PG Accommodation
                                                    </span>
                                                </div>
                                            )}

                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-black/20" />

                                            {/* Top Pills */}
                                            <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-1.5">
                                                    {hostel.pgType && (
                                                        <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/95 text-slate-900 shadow-xs">
                                                            {hostel.pgType.replace('_', '-')}
                                                        </span>
                                                    )}
                                                    {hostel.images &&
                                                        hostel.images.length > 1 && (
                                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-950/65 text-white backdrop-blur-xs">
                                                                <Images className="w-3 h-3" />
                                                                {hostel.images.length}
                                                            </span>
                                                        )}
                                                </div>

                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500 text-white shadow-sm">
                                                    <BedDouble className="w-3.5 h-3.5" />
                                                    {hostel.totalVacantBeds}{' '}
                                                    {hostel.totalVacantBeds === 1
                                                        ? 'Bed Free'
                                                        : 'Beds Free'}
                                                </span>
                                            </div>

                                            {/* Bottom Rent & Vacant Rooms Strip */}
                                            <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
                                                <div>
                                                    <span className="text-[10px] uppercase tracking-wider text-slate-300 block">
                                                        Starting Rent
                                                    </span>
                                                    <p className="text-xl font-extrabold">
                                                        {formatINR(hostel.startingRent)}
                                                        <span className="text-xs font-normal text-slate-200">
                                                            /mo
                                                        </span>
                                                    </p>
                                                </div>

                                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white/15 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-white/15">
                                                    <DoorOpen className="w-3.5 h-3.5 text-emerald-300" />
                                                    {hostel.vacantRoomsCount}{' '}
                                                    {hostel.vacantRoomsCount === 1
                                                        ? 'Room'
                                                        : 'Rooms'}{' '}
                                                    Vacant
                                                </span>
                                            </div>
                                        </div>

                                        {/* Card Details */}
                                        <div className="p-5 space-y-3">
                                            <div>
                                                <div className="flex items-center justify-between gap-2">
                                                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                                                        {hostel.name}
                                                    </h3>
                                                    <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md shrink-0">
                                                        <ShieldCheck className="w-3 h-3" />
                                                        Verified
                                                    </span>
                                                </div>

                                                <p className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                                                    <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                                    <span className="truncate">
                                                        {locationText ||
                                                            hostel.address ||
                                                            'Prime Location'}
                                                    </span>
                                                </p>
                                            </div>

                                            {hostel.description && (
                                                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                                                    {hostel.description}
                                                </p>
                                            )}

                                            {/* Amenities Pills */}
                                            {hostel.amenities &&
                                                hostel.amenities.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                                        {hostel.amenities
                                                            .slice(0, 4)
                                                            .map((amenity, idx) => (
                                                                <span
                                                                    key={idx}
                                                                    className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 text-slate-700"
                                                                >
                                                                    {amenity}
                                                                </span>
                                                            ))}
                                                        {hostel.amenities.length > 4 && (
                                                            <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-50 text-indigo-700">
                                                                +{hostel.amenities.length - 4}{' '}
                                                                more
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                        </div>
                                    </div>

                                    {/* Bottom Action Strip */}
                                    <div className="px-5 pb-5 pt-2">
                                        <div className="w-full py-2.5 px-4 rounded-xl bg-slate-900 group-hover:bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors">
                                            <span>View Hostel &amp; Vacant Rooms</span>
                                            <ArrowUpRight className="w-4 h-4" />
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
};

export default PublicHostelsSection;