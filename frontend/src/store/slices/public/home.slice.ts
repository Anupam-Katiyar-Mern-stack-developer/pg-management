// src/store/slices/public/home.slice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchPublicHostelsApi } from '../../../services/public/publicPg.service';
import type { PublicHostelItem } from '../../../types/publicPg.types';

export interface PopularCityItem {
    name: string;
    imageUrl: string;
    pgCount: number;
    startingRent: number;
}

export interface HomeStats {
    verifiedPgs: number;
    vacantBeds: number;
    activeCities: number;
    zeroBrokerage: string;
}

interface HomeState {
    hostels: PublicHostelItem[];
    cities: string[];
    popularCities: PopularCityItem[];
    stats: HomeStats | null;
    loading: boolean;
    error: string | null;
}

const DEFAULT_CITY_IMAGE =
    'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80';

const initialState: HomeState = {
    hostels: [],
    cities: [],
    popularCities: [],
    stats: null,
    loading: false,
    error: null,
};

export const fetchHomeDataThunk = createAsyncThunk<
    {
        hostels: PublicHostelItem[];
        cities: string[];
        popularCities: PopularCityItem[];
        stats: HomeStats;
    },
    void,
    { rejectValue: string }
>(
    'home/fetchData',
    async (_, { rejectWithValue }) => {
        try {
            const { cities, hostels } = await fetchPublicHostelsApi();

            // 1. Live Hero Stats from Vacant Hostels
            const totalVacantBeds = hostels.reduce(
                (sum, h) => sum + Number(h.totalVacantBeds || 0),
                0
            );

            const stats: HomeStats = {
                verifiedPgs: hostels.length,
                vacantBeds: totalVacantBeds,
                activeCities: cities.length,
                zeroBrokerage: '₹0',
            };

            // 2. Group Vacant Hostels by City for "Explore by City" Cards
            const cityMap = new Map<
                string,
                {
                    name: string;
                    pgCount: number;
                    startingRent: number;
                    imageUrl: string;
                }
            >();

            for (const hostel of hostels) {
                const rawCity = hostel.city?.trim();
                if (!rawCity) continue;

                const key = rawCity.toLowerCase();
                const existing = cityMap.get(key);
                const hostelRent = Number(hostel.startingRent || 0);
                const hostelCover = hostel.images?.[0] || '';

                if (!existing) {
                    cityMap.set(key, {
                        name: rawCity,
                        pgCount: 1,
                        startingRent: hostelRent,
                        imageUrl: hostelCover || DEFAULT_CITY_IMAGE,
                    });
                } else {
                    existing.pgCount += 1;
                    if (
                        hostelRent > 0 &&
                        (existing.startingRent === 0 ||
                            hostelRent < existing.startingRent)
                    ) {
                        existing.startingRent = hostelRent;
                    }
                    if (existing.imageUrl === DEFAULT_CITY_IMAGE && hostelCover) {
                        existing.imageUrl = hostelCover;
                    }
                }
            }

            const popularCities = Array.from(cityMap.values()).sort(
                (a, b) => b.pgCount - a.pgCount
            );

            return {
                hostels,
                cities,
                popularCities,
                stats,
            };
        } catch (err: any) {
            return rejectWithValue(
                err.response?.data?.message ||
                    'Home page data load karne me error aaya.'
            );
        }
    },
    {
        // Prevents duplicate API requests when HomePage & PublicHostelsSection mount together
        condition: (_, { getState }) => {
            const { home } = getState() as { home: HomeState };
            if (home.loading) {
                return false;
            }
        },
    }
);

const homeSlice = createSlice({
    name: 'home',
    initialState,
    reducers: {
        clearHomeError: (state) => {
            state.error = null;
        },
        resetHomeState: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchHomeDataThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchHomeDataThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.hostels = action.payload.hostels;
                state.cities = action.payload.cities;
                state.popularCities = action.payload.popularCities;
                state.stats = action.payload.stats;
            })
            .addCase(fetchHomeDataThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to load home data.';
            });
    },
});

export const { clearHomeError, resetHomeState } = homeSlice.actions;
export default homeSlice.reducer;