// src/store/slices/superAdmin/properties.slice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import {
    fetchAllSuperAdminPropertiesApi,
    fetchSuperAdminPropertyDetailsApi,
    imposeSuperAdminPgPenaltyApi,
    toggleSuperAdminPgBlockApi,
    updateSuperAdminPgPenaltyStatusApi,
} from '../../../services/superAdmin/properties.service';
import type {
    ImposePgPenaltyPayload,
    PgPenaltyItem,
    SuperAdminPropertyFullDetails,
    SuperAdminPropertyListItem,
    TogglePgBlockPayload,
    UpdatePgPenaltyStatusPayload,
} from '../../../types/superAdminProperties.types';

interface SuperAdminPropertiesState {
    properties: SuperAdminPropertyListItem[];
    selectedProperty: SuperAdminPropertyFullDetails | null;
    listLoading: boolean;
    detailsLoading: boolean;
    submitting: boolean;
    penaltyUpdatingId: string | null;
    error: string | null;
    successMessage: string | null;
}

const initialState: SuperAdminPropertiesState = {
    properties: [],
    selectedProperty: null,
    listLoading: false,
    detailsLoading: false,
    submitting: false,
    penaltyUpdatingId: null,
    error: null,
    successMessage: null,
};

const getErrorMessage = (err: unknown, fallback: string): string => {
    if (axios.isAxiosError(err)) {
        return err.response?.data?.message || fallback;
    }
    return fallback;
};

const recalculatePenaltiesSummary = (property: SuperAdminPropertyFullDetails) => {
    const list = property.penaltiesSummary.penalties;
    property.penaltiesSummary.totalPenaltiesCount = list.length;
    property.penaltiesSummary.totalPenaltyAmount = list
        .filter((p) => p.status !== 'WAIVED')
        .reduce((sum, p) => sum + p.amount, 0);
    property.penaltiesSummary.unpaidPenaltyAmount = list
        .filter((p) => p.status === 'UNPAID')
        .reduce((sum, p) => sum + p.amount, 0);
};

export const fetchSuperAdminProperties = createAsyncThunk<
    SuperAdminPropertyListItem[],
    { search?: string; status?: string } | undefined,
    { rejectValue: string }
>('superAdminProperties/fetchAll', async (params, { rejectWithValue }) => {
    try {
        return await fetchAllSuperAdminPropertiesApi(params);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to load PG properties.'));
    }
});

export const fetchSuperAdminPropertyDetails = createAsyncThunk<
    SuperAdminPropertyFullDetails,
    string,
    { rejectValue: string }
>('superAdminProperties/fetchDetails', async (propertyId, { rejectWithValue }) => {
    try {
        return await fetchSuperAdminPropertyDetailsApi(propertyId);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to load PG property details.'));
    }
});

export const toggleSuperAdminPgBlock = createAsyncThunk<
    {
        message: string;
        property: {
            id: string;
            name: string;
            isActive: boolean;
            isBlocked: boolean;
            blockReason: string | null;
            blockedAt: string | null;
        };
    },
    TogglePgBlockPayload,
    { rejectValue: string }
>('superAdminProperties/toggleBlock', async (payload, { rejectWithValue }) => {
    try {
        return await toggleSuperAdminPgBlockApi(payload);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to update PG block status.'));
    }
});

export const imposeSuperAdminPgPenalty = createAsyncThunk<
    { message: string; penalty: PgPenaltyItem },
    ImposePgPenaltyPayload,
    { rejectValue: string }
>('superAdminProperties/imposePenalty', async (payload, { rejectWithValue }) => {
    try {
        return await imposeSuperAdminPgPenaltyApi(payload);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to impose penalty on PG.'));
    }
});

export const updateSuperAdminPgPenaltyStatus = createAsyncThunk<
    { message: string; penalty: PgPenaltyItem },
    UpdatePgPenaltyStatusPayload,
    { rejectValue: string }
>('superAdminProperties/updatePenaltyStatus', async (payload, { rejectWithValue }) => {
    try {
        return await updateSuperAdminPgPenaltyStatusApi(payload);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to update penalty status.'));
    }
});

const superAdminPropertiesSlice = createSlice({
    name: 'superAdminProperties',
    initialState,
    reducers: {
        clearSuperAdminPropertiesFeedback: (state) => {
            state.error = null;
            state.successMessage = null;
        },
        clearSelectedSuperAdminProperty: (state) => {
            state.selectedProperty = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch All PGs
            .addCase(fetchSuperAdminProperties.pending, (state) => {
                state.listLoading = true;
                state.error = null;
            })
            .addCase(fetchSuperAdminProperties.fulfilled, (state, action) => {
                state.listLoading = false;
                state.properties = action.payload;
            })
            .addCase(fetchSuperAdminProperties.rejected, (state, action) => {
                state.listLoading = false;
                state.error = action.payload || 'Failed to fetch PG properties.';
            })

            // Fetch PG Full Details
            .addCase(fetchSuperAdminPropertyDetails.pending, (state) => {
                state.detailsLoading = true;
                state.error = null;
            })
            .addCase(fetchSuperAdminPropertyDetails.fulfilled, (state, action) => {
                state.detailsLoading = false;
                state.selectedProperty = action.payload;
            })
            .addCase(fetchSuperAdminPropertyDetails.rejected, (state, action) => {
                state.detailsLoading = false;
                state.error = action.payload || 'Failed to load PG details.';
            })

            // Block / Unblock PG
            .addCase(toggleSuperAdminPgBlock.pending, (state) => {
                state.submitting = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(toggleSuperAdminPgBlock.fulfilled, (state, action) => {
                state.submitting = false;
                state.successMessage = action.payload.message;

                const updated = action.payload.property;
                const listItem = state.properties.find((p) => p.id === updated.id);
                if (listItem) {
                    listItem.isActive = updated.isActive;
                    listItem.isBlocked = updated.isBlocked;
                    listItem.blockReason = updated.blockReason;
                }

                if (state.selectedProperty && state.selectedProperty.id === updated.id) {
                    state.selectedProperty.isActive = updated.isActive;
                    state.selectedProperty.isBlocked = updated.isBlocked;
                    state.selectedProperty.blockReason = updated.blockReason;
                    state.selectedProperty.blockedAt = updated.blockedAt;
                }
            })
            .addCase(toggleSuperAdminPgBlock.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload || 'Block action failed.';
            })

            // Impose Penalty
            .addCase(imposeSuperAdminPgPenalty.pending, (state) => {
                state.submitting = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(imposeSuperAdminPgPenalty.fulfilled, (state, action) => {
                state.submitting = false;
                state.successMessage = action.payload.message;

                const newPenalty = action.payload.penalty;
                if (
                    state.selectedProperty &&
                    state.selectedProperty.id === newPenalty.propertyId
                ) {
                    state.selectedProperty.penaltiesSummary.penalties.unshift(newPenalty);
                    recalculatePenaltiesSummary(state.selectedProperty);
                }

                const listItem = state.properties.find((p) => p.id === newPenalty.propertyId);
                if (listItem) {
                    listItem.totalPenaltiesCount += 1;
                    listItem.unpaidPenaltyAmount += newPenalty.amount;
                }
            })
            .addCase(imposeSuperAdminPgPenalty.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload || 'Failed to impose penalty.';
            })

            // Update Penalty Status (PAID / WAIVED)
            .addCase(updateSuperAdminPgPenaltyStatus.pending, (state, action) => {
                state.penaltyUpdatingId = action.meta.arg.penaltyId;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(updateSuperAdminPgPenaltyStatus.fulfilled, (state, action) => {
                state.penaltyUpdatingId = null;
                state.successMessage = action.payload.message;

                const updatedPenalty = action.payload.penalty;
                if (
                    state.selectedProperty &&
                    state.selectedProperty.id === updatedPenalty.propertyId
                ) {
                    const idx = state.selectedProperty.penaltiesSummary.penalties.findIndex(
                        (pen) => pen.id === updatedPenalty.id
                    );
                    if (idx !== -1) {
                        state.selectedProperty.penaltiesSummary.penalties[idx] = updatedPenalty;
                        recalculatePenaltiesSummary(state.selectedProperty);

                        const listItem = state.properties.find(
                            (p) => p.id === updatedPenalty.propertyId
                        );
                        if (listItem) {
                            listItem.unpaidPenaltyAmount =
                                state.selectedProperty.penaltiesSummary.unpaidPenaltyAmount;
                        }
                    }
                }
            })
            .addCase(updateSuperAdminPgPenaltyStatus.rejected, (state, action) => {
                state.penaltyUpdatingId = null;
                state.error = action.payload || 'Failed to update penalty status.';
            });
    },
});

export const { clearSuperAdminPropertiesFeedback, clearSelectedSuperAdminProperty } =
    superAdminPropertiesSlice.actions;
export default superAdminPropertiesSlice.reducer;