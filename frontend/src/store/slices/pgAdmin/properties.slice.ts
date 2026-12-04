// src/store/slices/pgAdmin/properties.slice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import {
    createPgPropertyApi,
    createPgRoomApi,
    deletePgPropertyApi,
    deletePgRoomApi,
    fetchMyPgPropertiesApi,
    updatePgPropertyApi,
    updatePgRoomApi,
} from '../../../services/pgAdmin/properties.service';
import type {
    CreatePgPropertyFormPayload,
    CreatePgRoomFormPayload,
    PgPropertyWithRooms,
    PgRoomItem,
    UpdatePgPropertyFormPayload,
    UpdatePgRoomFormPayload,
} from '../../../types/pgAdminProperty.types';

interface PgAdminPropertiesState {
    allowedPgCount: number;
    properties: PgPropertyWithRooms[];
    loading: boolean;
    submitting: boolean;
    deletingId: string | null;
    error: string | null;
    successMessage: string | null;
}

const initialState: PgAdminPropertiesState = {
    allowedPgCount: 1,
    properties: [],
    loading: false,
    submitting: false,
    deletingId: null,
    error: null,
    successMessage: null,
};

const getErrorMessage = (err: unknown, fallback: string): string => {
    if (axios.isAxiosError(err)) {
        return err.response?.data?.message || fallback;
    }
    return fallback;
};

const recalculatePgMetrics = (pg: PgPropertyWithRooms) => {
    pg.totalRooms = pg.rooms.length;
    pg.totalBeds = pg.rooms.reduce((sum, r) => sum + r.totalBeds, 0);
    pg.occupiedBeds = pg.rooms.reduce((sum, r) => sum + r.occupiedBeds, 0);
    pg.availableBeds = Math.max(0, pg.totalBeds - pg.occupiedBeds);
};

export const fetchMyPgProperties = createAsyncThunk<
    { allowedPgCount: number; properties: PgPropertyWithRooms[] },
    void,
    { rejectValue: string }
>('pgAdminProperties/fetchAll', async (_, { rejectWithValue }) => {
    try {
        return await fetchMyPgPropertiesApi();
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to load your PG properties.'));
    }
});

export const createPgProperty = createAsyncThunk<
    { message: string; property: PgPropertyWithRooms },
    CreatePgPropertyFormPayload,
    { rejectValue: string }
>('pgAdminProperties/createPg', async (payload, { rejectWithValue }) => {
    try {
        const res = await createPgPropertyApi(payload);
        return {
            message: res.message,
            property: {
                ...res.property,
                totalRooms: 0,
                totalBeds: 0,
                occupiedBeds: 0,
                availableBeds: 0,
                rooms: [],
            },
        };
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to create PG property.'));
    }
});

export const updatePgProperty = createAsyncThunk<
    {
        message: string;
        property: Omit<
            PgPropertyWithRooms,
            'rooms' | 'totalRooms' | 'totalBeds' | 'occupiedBeds' | 'availableBeds'
        >;
    },
    UpdatePgPropertyFormPayload,
    { rejectValue: string }
>('pgAdminProperties/updatePg', async (payload, { rejectWithValue }) => {
    try {
        return await updatePgPropertyApi(payload);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to update PG property.'));
    }
});

export const deletePgProperty = createAsyncThunk<
    { message: string; propertyId: string },
    string,
    { rejectValue: string }
>('pgAdminProperties/deletePg', async (propertyId, { rejectWithValue }) => {
    try {
        return await deletePgPropertyApi(propertyId);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to delete PG property.'));
    }
});

export const createPgRoom = createAsyncThunk<
    { message: string; room: PgRoomItem },
    CreatePgRoomFormPayload,
    { rejectValue: string }
>('pgAdminProperties/createRoom', async (payload, { rejectWithValue }) => {
    try {
        return await createPgRoomApi(payload);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to add room.'));
    }
});

export const updatePgRoom = createAsyncThunk<
    { message: string; room: PgRoomItem },
    UpdatePgRoomFormPayload,
    { rejectValue: string }
>('pgAdminProperties/updateRoom', async (payload, { rejectWithValue }) => {
    try {
        return await updatePgRoomApi(payload);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to update room.'));
    }
});

export const deletePgRoom = createAsyncThunk<
    { message: string; propertyId: string; roomId: string },
    { propertyId: string; roomId: string },
    { rejectValue: string }
>('pgAdminProperties/deleteRoom', async ({ propertyId, roomId }, { rejectWithValue }) => {
    try {
        return await deletePgRoomApi(propertyId, roomId);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to delete room.'));
    }
});

const pgAdminPropertiesSlice = createSlice({
    name: 'pgAdminProperties',
    initialState,
    reducers: {
        clearPgPropertiesFeedback: (state) => {
            state.error = null;
            state.successMessage = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch All
            .addCase(fetchMyPgProperties.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMyPgProperties.fulfilled, (state, action) => {
                state.loading = false;
                state.allowedPgCount = action.payload.allowedPgCount;
                state.properties = action.payload.properties;
            })
            .addCase(fetchMyPgProperties.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to fetch PG properties.';
            })

            // Create PG
            .addCase(createPgProperty.pending, (state) => {
                state.submitting = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(createPgProperty.fulfilled, (state, action) => {
                state.submitting = false;
                state.successMessage = action.payload.message;
                state.properties.unshift(action.payload.property);
            })
            .addCase(createPgProperty.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload || 'Failed to create PG.';
            })

            // Update PG
            .addCase(updatePgProperty.pending, (state) => {
                state.submitting = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(updatePgProperty.fulfilled, (state, action) => {
                state.submitting = false;
                state.successMessage = action.payload.message;
                const target = state.properties.find(
                    (p) => p.id === action.payload.property.id
                );
                if (target) {
                    Object.assign(target, action.payload.property);
                }
            })
            .addCase(updatePgProperty.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload || 'Failed to update PG.';
            })

            // Delete PG
            .addCase(deletePgProperty.pending, (state, action) => {
                state.deletingId = action.meta.arg;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(deletePgProperty.fulfilled, (state, action) => {
                state.deletingId = null;
                state.successMessage = action.payload.message;
                state.properties = state.properties.filter(
                    (p) => p.id !== action.payload.propertyId
                );
            })
            .addCase(deletePgProperty.rejected, (state, action) => {
                state.deletingId = null;
                state.error = action.payload || 'Failed to delete PG.';
            })

            // Create Room
            .addCase(createPgRoom.pending, (state) => {
                state.submitting = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(createPgRoom.fulfilled, (state, action) => {
                state.submitting = false;
                state.successMessage = action.payload.message;
                const pg = state.properties.find(
                    (p) => p.id === action.payload.room.propertyId
                );
                if (pg) {
                    pg.rooms.push(action.payload.room);
                    recalculatePgMetrics(pg);
                }
            })
            .addCase(createPgRoom.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload || 'Failed to add room.';
            })

            // Update Room
            .addCase(updatePgRoom.pending, (state) => {
                state.submitting = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(updatePgRoom.fulfilled, (state, action) => {
                state.submitting = false;
                state.successMessage = action.payload.message;
                const pg = state.properties.find(
                    (p) => p.id === action.payload.room.propertyId
                );
                if (pg) {
                    const idx = pg.rooms.findIndex((r) => r.id === action.payload.room.id);
                    if (idx !== -1) {
                        pg.rooms[idx] = action.payload.room;
                        recalculatePgMetrics(pg);
                    }
                }
            })
            .addCase(updatePgRoom.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload || 'Failed to update room.';
            })

            // Delete Room
            .addCase(deletePgRoom.pending, (state, action) => {
                state.deletingId = action.meta.arg.roomId;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(deletePgRoom.fulfilled, (state, action) => {
                state.deletingId = null;
                state.successMessage = action.payload.message;
                const pg = state.properties.find(
                    (p) => p.id === action.payload.propertyId
                );
                if (pg) {
                    pg.rooms = pg.rooms.filter((r) => r.id !== action.payload.roomId);
                    recalculatePgMetrics(pg);
                }
            })
            .addCase(deletePgRoom.rejected, (state, action) => {
                state.deletingId = null;
                state.error = action.payload || 'Failed to delete room.';
            });
    },
});

export const { clearPgPropertiesFeedback } = pgAdminPropertiesSlice.actions;
export default pgAdminPropertiesSlice.reducer;