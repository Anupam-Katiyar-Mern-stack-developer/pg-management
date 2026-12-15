// src/pages/public/SearchPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
    SlidersHorizontal,
    X,
    ChevronLeft,
    ChevronRight,
    Building2,
    RotateCcw,
} from 'lucide-react';
import { Badge, Button, Card, Input, Modal } from '../../components/common';
import { PGCard, SearchBar, SEO } from '../../components/shared';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { searchPublicHostelsThunk } from '../../store/slices/public/search.slice';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import type {
    SearchHostelCardItem,
    SearchSortOption,
} from '../../types/publicSearch.types';

const PG_CATEGORIES = [
    { value: 'ALL', label: 'All' },
    { value: 'BOYS', label: 'Boys PG' },
    { value: 'GIRLS', label: 'Girls PG' },
    { value: 'CO_LIVING', label: 'Co-Living' },
];

const SHARING_OPTIONS = ['ALL', 'Single', 'Double', 'Triple'];
const AMENITIES_LIST = ['WiFi', 'AC', 'Food', 'Power Backup', 'Laundry', 'CCTV'];

const SORT_OPTIONS: { value: SearchSortOption; label: string }[] = [
    { value: 'VACANT_BEDS', label: 'Most Vacant Beds' },
    { value: 'PRICE_LOW', label: 'Rent: Low to High' },
    { value: 'PRICE_HIGH', label: 'Rent: High to Low' },
    { value: 'NEWEST', label: 'Newest First' },
];

// Maps backend search result fields to your existing PGCard prop shape
const FALLBACK_PG_IMAGE =
    'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80';

const adaptForPGCard = (item: SearchHostelCardItem): any => {
    const validImages =
        Array.isArray(item.images) && item.images.length > 0
            ? item.images
            : [FALLBACK_PG_IMAGE];

    const primaryImage = validImages[0];

    return {
        ...item,
        gender:
            item.pgType === 'BOYS'
                ? 'Boys PG'
                : item.pgType === 'GIRLS'
                ? 'Girls PG'
                : 'Co-living',
        imageUrl: primaryImage,
        coverImage: primaryImage,
        images: validImages,
        monthlyRent: item.startingRent,
        startingRent: item.startingRent,
        vacantBeds: item.totalVacantBeds,
        facilities: item.amenities || [],
        // Agar PGCard andar pg.rooms se rent ya vacantBeds calculate karta ho toh uske liye safe fallback:
        rooms: [
            {
                id: `${item.id}-summary`,
                sharingType: item.sharingTypes?.[0] || 'Standard',
                monthlyRent: item.startingRent,
                depositAmount: item.startingRent,
                vacantBeds: item.totalVacantBeds,
                roomNumber: 'Available',
            },
        ],
    };
};

export const SearchPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { settings } = useSiteSettings();

    const { results, pagination, facets, loading, error } = useAppSelector(
        (state) => state.search
    );

    const brandName = settings?.branding?.siteName || 'StayFlow';
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    // URL Query Params (Single Source of Truth)
    const currentQ = searchParams.get('q') || '';
    const currentCity = searchParams.get('city') || 'ALL';
    const currentPgType = searchParams.get('pgType') || 'ALL';
    const currentSharing = searchParams.get('sharingType') || 'ALL';
    const currentMinBudget = searchParams.get('minBudget') || '';
    const currentMaxBudget = searchParams.get('maxBudget') || '';
    const currentSort =
        (searchParams.get('sortBy') as SearchSortOption) || 'VACANT_BEDS';
    const currentPage = Math.max(1, Number(searchParams.get('page')) || 1);

    const currentAmenities = useMemo(
        () =>
            (searchParams.get('amenities') || '')
                .split(',')
                .map((a) => a.trim())
                .filter(Boolean),
        [searchParams]
    );

    const [minBudgetInput, setMinBudgetInput] = useState(currentMinBudget);
    const [maxBudgetInput, setMaxBudgetInput] = useState(currentMaxBudget);

    useEffect(() => {
        setMinBudgetInput(currentMinBudget);
        setMaxBudgetInput(currentMaxBudget);
    }, [currentMinBudget, currentMaxBudget]);

    // Fetch paginated results whenever URL params change
    useEffect(() => {
        dispatch(
            searchPublicHostelsThunk({
                q: currentQ || undefined,
                city: currentCity !== 'ALL' ? currentCity : undefined,
                pgType: currentPgType !== 'ALL' ? currentPgType : undefined,
                sharingType: currentSharing !== 'ALL' ? currentSharing : undefined,
                minBudget: currentMinBudget ? Number(currentMinBudget) : undefined,
                maxBudget: currentMaxBudget ? Number(currentMaxBudget) : undefined,
                amenities: currentAmenities.length ? currentAmenities : undefined,
                sortBy: currentSort,
                page: currentPage,
                limit: 9,
            })
        );
    }, [
        dispatch,
        currentQ,
        currentCity,
        currentPgType,
        currentSharing,
        currentMinBudget,
        currentMaxBudget,
        currentAmenities,
        currentSort,
        currentPage,
    ]);

    const updateParams = (
        updates: Record<string, string | null>,
        resetPage = true
    ) => {
        const next = new URLSearchParams(searchParams);
        Object.entries(updates).forEach(([k, v]) => {
            if (!v || v === 'ALL') next.delete(k);
            else next.set(k, v);
        });
        if (resetPage) next.delete('page');
        setSearchParams(next);
    };

    const toggleAmenity = (amenity: string) => {
        const exists = currentAmenities.includes(amenity);
        const updated = exists
            ? currentAmenities.filter((a) => a !== amenity)
            : [...currentAmenities, amenity];
        updateParams({ amenities: updated.length ? updated.join(',') : null });
    };

    const resetAllFilters = () => {
        setMinBudgetInput('');
        setMaxBudgetInput('');
        setSearchParams(new URLSearchParams());
        setMobileFiltersOpen(false);
    };

    const activeFilterCount =
        (currentQ ? 1 : 0) +
        (currentCity !== 'ALL' ? 1 : 0) +
        (currentPgType !== 'ALL' ? 1 : 0) +
        (currentSharing !== 'ALL' ? 1 : 0) +
        (currentMinBudget || currentMaxBudget ? 1 : 0) +
        currentAmenities.length;

    const FilterControls = (
        <div className="space-y-5">
            <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    City
                </label>
                <select
                    value={currentCity}
                    onChange={(e) => {
                        updateParams({ city: e.target.value });
                        setMobileFiltersOpen(false);
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:border-indigo-500 focus:outline-none"
                >
                    <option value="ALL">All Cities</option>
                    {facets.cities.map((c) => (
                        <option key={c} value={c}>
                            {c}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    PG Category
                </label>
                <div className="grid grid-cols-2 gap-2">
                    {PG_CATEGORIES.map((cat) => (
                        <Button
                            key={cat.value}
                            type="button"
                            size="sm"
                            variant={
                                currentPgType === cat.value ? 'primary' : 'outline'
                            }
                            onClick={() => {
                                updateParams({ pgType: cat.value });
                                setMobileFiltersOpen(false);
                            }}
                        >
                            {cat.label}
                        </Button>
                    ))}
                </div>
            </div>

            <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Sharing Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                    {SHARING_OPTIONS.map((sh) => (
                        <Button
                            key={sh}
                            type="button"
                            size="sm"
                            variant={
                                currentSharing === sh ? 'primary' : 'outline'
                            }
                            onClick={() => {
                                updateParams({ sharingType: sh });
                                setMobileFiltersOpen(false);
                            }}
                        >
                            {sh === 'ALL' ? 'Any' : sh}
                        </Button>
                    ))}
                </div>
            </div>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    updateParams({
                        minBudget: minBudgetInput.trim() || null,
                        maxBudget: maxBudgetInput.trim() || null,
                    });
                    setMobileFiltersOpen(false);
                }}
                className="space-y-2.5"
            >
                <label className="block text-xs font-semibold text-slate-600">
                    Monthly Budget (₹)
                </label>
                <div className="grid grid-cols-2 gap-2">
                    <Input
                        type="number"
                        placeholder="Min ₹"
                        value={minBudgetInput}
                        onChange={(e) => setMinBudgetInput(e.target.value)}
                    />
                    <Input
                        type="number"
                        placeholder="Max ₹"
                        value={maxBudgetInput}
                        onChange={(e) => setMaxBudgetInput(e.target.value)}
                    />
                </div>
                <Button type="submit" variant="outline" size="sm" className="w-full">
                    Apply Budget
                </Button>
            </form>

            <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Amenities
                </label>
                <div className="flex flex-wrap gap-1.5">
                    {AMENITIES_LIST.map((am) => {
                        const selected = currentAmenities.includes(am);
                        return (
                            <button
                                key={am}
                                type="button"
                                onClick={() => toggleAmenity(am)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition cursor-pointer ${
                                    selected
                                        ? 'bg-indigo-50 text-indigo-700 border-indigo-300'
                                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                }`}
                            >
                                {selected ? `✓ ${am}` : am}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <SEO
                title={`Search Vacant PGs — ${brandName}`}
                description="Search and filter verified Boys, Girls, and Co-living PGs with live vacant bed availability."
            />

            {/* Top SearchBar + Sort + Mobile Filter Trigger */}
            <div className="flex flex-col md:flex-row md:items-center gap-3">
                <div className="flex-1">
                    <SearchBar
                        placeholder="Search by city, locality, or PG name..."
                        onSearch={(q) => updateParams({ q: q.trim() || null })}
                    />
                </div>

                <div className="flex items-center justify-between md:justify-end gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="lg:hidden inline-flex items-center gap-1.5"
                        onClick={() => setMobileFiltersOpen(true)}
                    >
                        <SlidersHorizontal className="w-4 h-4" />
                        Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
                    </Button>

                    <select
                        value={currentSort}
                        onChange={(e) => updateParams({ sortBy: e.target.value })}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white text-slate-700 focus:border-indigo-500 focus:outline-none"
                    >
                        {SORT_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Active Filter Badges */}
            {activeFilterCount > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                    {currentQ && (
                        <Badge variant="info" size="sm">
                            <span className="inline-flex items-center gap-1">
                                “{currentQ}”
                                <X
                                    className="w-3 h-3 cursor-pointer"
                                    onClick={() => updateParams({ q: null })}
                                />
                            </span>
                        </Badge>
                    )}
                    {currentCity !== 'ALL' && (
                        <Badge variant="info" size="sm">
                            <span className="inline-flex items-center gap-1">
                                {currentCity}
                                <X
                                    className="w-3 h-3 cursor-pointer"
                                    onClick={() => updateParams({ city: null })}
                                />
                            </span>
                        </Badge>
                    )}
                    {currentPgType !== 'ALL' && (
                        <Badge variant="info" size="sm">
                            <span className="inline-flex items-center gap-1">
                                {currentPgType.replace('_', '-')}
                                <X
                                    className="w-3 h-3 cursor-pointer"
                                    onClick={() => updateParams({ pgType: null })}
                                />
                            </span>
                        </Badge>
                    )}
                    {currentSharing !== 'ALL' && (
                        <Badge variant="info" size="sm">
                            <span className="inline-flex items-center gap-1">
                                {currentSharing}
                                <X
                                    className="w-3 h-3 cursor-pointer"
                                    onClick={() =>
                                        updateParams({ sharingType: null })
                                    }
                                />
                            </span>
                        </Badge>
                    )}
                    <button
                        type="button"
                        onClick={resetAllFilters}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                    >
                        <RotateCcw className="w-3 h-3" />
                        Reset All
                    </button>
                </div>
            )}

            {/* Main Grid: Desktop Sidebar + PGCard Results */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                <Card
                    padding="md"
                    className="hidden lg:block lg:sticky lg:top-24 space-y-4"
                >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                            <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                            Filters
                        </h2>
                        {activeFilterCount > 0 && (
                            <button
                                type="button"
                                onClick={resetAllFilters}
                                className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                    {FilterControls}
                </Card>

                <div className="lg:col-span-3 space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-xl font-bold text-slate-900">
                                {currentCity !== 'ALL'
                                    ? `Vacant PGs in ${currentCity}`
                                    : 'Available Vacant PGs'}
                            </h1>
                            <p className="text-xs text-slate-500 mt-0.5">
                                {loading
                                    ? 'Searching...'
                                    : `${pagination.totalItems} vacant PG(s) found`}
                            </p>
                        </div>

                        {pagination.totalPages > 1 && (
                            <span className="text-xs font-medium text-slate-500">
                                Page {pagination.currentPage} of{' '}
                                {pagination.totalPages}
                            </span>
                        )}
                    </div>

                    {error && (
                        <Card
                            padding="md"
                            className="bg-rose-50 border-rose-200 text-rose-700 text-sm"
                        >
                            {error}
                        </Card>
                    )}

                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                            {[1, 2, 3, 4, 5, 6].map((n) => (
                                <Card
                                    key={n}
                                    padding="md"
                                    className="h-80 animate-pulse bg-slate-100"
                                />
                            ))}
                        </div>
                    ) : results.length === 0 ? (
                        <Card padding="lg" className="text-center space-y-3">
                            <Building2 className="w-10 h-10 text-slate-400 mx-auto" />
                            <h2 className="text-base font-bold text-slate-900">
                                No Vacant PGs Found
                            </h2>
                            <p className="text-xs text-slate-500">
                                Try adjusting or resetting your filters to see available rooms.
                            </p>
                            {activeFilterCount > 0 && (
                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={resetAllFilters}
                                >
                                    Reset Filters
                                </Button>
                            )}
                        </Card>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                            {results.map((pg) => (
                                <PGCard
                                    key={pg.id}
                                    pg={adaptForPGCard(pg)}
                                    onSelect={(id) => navigate(`/pg/${id}`)}
                                />
                            ))}
                        </div>
                    )}

                    {/* Pagination Bar */}
                    {!loading && pagination.totalPages > 1 && (
                        <Card
                            padding="sm"
                            className="flex items-center justify-between"
                        >
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={!pagination.hasPrevPage}
                                onClick={() => {
                                    updateParams(
                                        {
                                            page:
                                                pagination.currentPage - 1 === 1
                                                    ? null
                                                    : String(
                                                          pagination.currentPage - 1
                                                      ),
                                        },
                                        false
                                    );
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="inline-flex items-center gap-1"
                            >
                                <ChevronLeft className="w-4 h-4" />
                                Previous
                            </Button>

                            <span className="text-xs font-semibold text-slate-600">
                                Page {pagination.currentPage} / {pagination.totalPages}
                            </span>

                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={!pagination.hasNextPage}
                                onClick={() => {
                                    updateParams(
                                        {
                                            page: String(
                                                pagination.currentPage + 1
                                            ),
                                        },
                                        false
                                    );
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="inline-flex items-center gap-1"
                            >
                                Next
                                <ChevronRight className="w-4 h-4" />
                            </Button>
                        </Card>
                    )}
                </div>
            </div>

            {/* Mobile Filters Modal */}
            <Modal
                isOpen={mobileFiltersOpen}
                onClose={() => setMobileFiltersOpen(false)}
                title="Filter Vacant PGs"
            >
                {FilterControls}
            </Modal>
        </div>
    );
};

export default SearchPage;