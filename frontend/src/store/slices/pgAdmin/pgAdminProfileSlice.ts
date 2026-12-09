// src/store/slices/pgAdmin/pgAdminProfileSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
    changePgAdminPasswordApi,
    deletePgAdminKycDocApi,
    fetchAdminTenantIssuesApi,
    fetchPgAdminProfileApi,
    resolveTenantIssueApi,
    updatePgAdminProfileApi,
    uploadPgAdminKycDocApi,
} from '../../../services/pgAdmin/profile.service';
import type {
    AdminKycDocumentItem,
    ChangePgAdminPasswordPayload,
    PgAdminProfileData,
    ResolveTenantIssuePayload,
    TenantIssueItem,
    UpdatePgAdminProfilePayload,
    UploadAdminKycPayload,
} from '../../../types/pgAdminProfile.types';

interface PgAdminProfileState {
    profile: PgAdminProfileData | null;
    issues: TenantIssueItem[];
    loading: boolean;
    issuesLoading: boolean;
    savingProfile: boolean;
    changingPassword: boolean;
    uploadingDocs: boolean;
    deletingDocId: string | null;
    resolvingIssueId: string | null;
    error: string | null;
    successMessage: string | null;
}

const initialState: PgAdminProfileState = {
    profile: null,
    issues: [],
    loading: false,
    issuesLoading: false,
    savingProfile: false,
    changingPassword: false,
    uploadingDocs: false,
    deletingDocId: null,
    resolvingIssueId: null,
    error: null,
    successMessage: null,
};

export const fetchPgAdminProfileThunk = createAsyncThunk<
    PgAdminProfileData,
    void,
    { rejectValue: string }
>('pgAdminProfile/fetchProfile', async (_, { rejectWithValue }) => {
    try {
        return await fetchPgAdminProfileApi();
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Profile load karne me error aaya.'
        );
    }
});

export const updatePgAdminProfileThunk = createAsyncThunk<
    { message: string; data: { name: string; phone: string } },
    UpdatePgAdminProfilePayload,
    { rejectValue: string }
>('pgAdminProfile/updateProfile', async (payload, { rejectWithValue }) => {
    try {
        const res = await updatePgAdminProfileApi(payload);
        return { message: res.message, data: res.data };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Profile update nahi ho payi.'
        );
    }
});

export const changePgAdminPasswordThunk = createAsyncThunk<
    string,
    ChangePgAdminPasswordPayload,
    { rejectValue: string }
>('pgAdminProfile/changePassword', async (payload, { rejectWithValue }) => {
    try {
        const res = await changePgAdminPasswordApi(payload);
        return res.message;
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Password change nahi ho paya.'
        );
    }
});

export const uploadPgAdminKycDocThunk = createAsyncThunk<
    { message: string; documents: AdminKycDocumentItem[] },
    UploadAdminKycPayload,
    { rejectValue: string }
>('pgAdminProfile/uploadDocs', async (payload, { rejectWithValue }) => {
    try {
        const res = await uploadPgAdminKycDocApi(payload);
        return { message: res.message, documents: res.documents };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Documents upload karne me error aaya.'
        );
    }
});

export const deletePgAdminKycDocThunk = createAsyncThunk<
    { message: string; docId: string },
    string,
    { rejectValue: string }
>('pgAdminProfile/deleteDoc', async (docId, { rejectWithValue }) => {
    try {
        const res = await deletePgAdminKycDocApi(docId);
        return { message: res.message, docId: res.data.docId };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Document delete nahi ho paya.'
        );
    }
});

export const fetchAdminTenantIssuesThunk = createAsyncThunk<
    TenantIssueItem[],
    string | undefined,
    { rejectValue: string }
>('pgAdminProfile/fetchIssues', async (status, { rejectWithValue }) => {
    try {
        return await fetchAdminTenantIssuesApi(status);
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Tenant issues load nahi ho paye.'
        );
    }
});

export const resolveTenantIssueThunk = createAsyncThunk<
    {
        message: string;
        data: {
            id: string;
            status: 'IN_PROGRESS' | 'RESOLVED';
            adminResolutionNote: string | null;
            resolvedAt: string | null;
        };
    },
    ResolveTenantIssuePayload,
    { rejectValue: string }
>('pgAdminProfile/resolveIssue', async (payload, { rejectWithValue }) => {
    try {
        const res = await resolveTenantIssueApi(payload);
        return { message: res.message, data: res.data };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Issue status update nahi ho paya.'
        );
    }
});

const pgAdminProfileSlice = createSlice({
    name: 'pgAdminProfile',
    initialState,
    reducers: {
        clearPgAdminProfileFeedback: (state) => {
            state.error = null;
            state.successMessage = null;
        },
    },
    extraReducers: (builder) => {
        // Fetch Profile
        builder
            .addCase(fetchPgAdminProfileThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchPgAdminProfileThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.profile = action.payload;
            })
            .addCase(fetchPgAdminProfileThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to load profile.';
            });

        // Update Profile
        builder
            .addCase(updatePgAdminProfileThunk.pending, (state) => {
                state.savingProfile = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(updatePgAdminProfileThunk.fulfilled, (state, action) => {
                state.savingProfile = false;
                state.successMessage = action.payload.message;
                if (state.profile) {
                    state.profile.name = action.payload.data.name;
                    state.profile.phone = action.payload.data.phone;
                }
            })
            .addCase(updatePgAdminProfileThunk.rejected, (state, action) => {
                state.savingProfile = false;
                state.error = action.payload || 'Failed to update profile.';
            });

        // Change Password
        builder
            .addCase(changePgAdminPasswordThunk.pending, (state) => {
                state.changingPassword = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(changePgAdminPasswordThunk.fulfilled, (state, action) => {
                state.changingPassword = false;
                state.successMessage = action.payload;
            })
            .addCase(changePgAdminPasswordThunk.rejected, (state, action) => {
                state.changingPassword = false;
                state.error = action.payload || 'Failed to change password.';
            });

        // Upload KYC Documents
        builder
            .addCase(uploadPgAdminKycDocThunk.pending, (state) => {
                state.uploadingDocs = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(uploadPgAdminKycDocThunk.fulfilled, (state, action) => {
                state.uploadingDocs = false;
                state.successMessage = action.payload.message;
                if (state.profile) {
                    state.profile.documents = [
                        ...action.payload.documents,
                        ...state.profile.documents,
                    ];
                    if (state.profile.approvalStatus === 'REJECTED') {
                        state.profile.approvalStatus = 'PENDING';
                    }
                }
            })
            .addCase(uploadPgAdminKycDocThunk.rejected, (state, action) => {
                state.uploadingDocs = false;
                state.error = action.payload || 'Failed to upload documents.';
            });

        // Delete KYC Document
        builder
            .addCase(deletePgAdminKycDocThunk.pending, (state, action) => {
                state.deletingDocId = action.meta.arg;
                state.error = null;
            })
            .addCase(deletePgAdminKycDocThunk.fulfilled, (state, action) => {
                state.deletingDocId = null;
                state.successMessage = action.payload.message;
                if (state.profile) {
                    state.profile.documents = state.profile.documents.filter(
                        (d) => String(d.id) !== String(action.payload.docId)
                    );
                }
            })
            .addCase(deletePgAdminKycDocThunk.rejected, (state, action) => {
                state.deletingDocId = null;
                state.error = action.payload || 'Failed to delete document.';
            });

        // Fetch Tenant Issues
        builder
            .addCase(fetchAdminTenantIssuesThunk.pending, (state) => {
                state.issuesLoading = true;
            })
            .addCase(fetchAdminTenantIssuesThunk.fulfilled, (state, action) => {
                state.issuesLoading = false;
                state.issues = action.payload;
            })
            .addCase(fetchAdminTenantIssuesThunk.rejected, (state, action) => {
                state.issuesLoading = false;
                state.error = action.payload || 'Failed to fetch tenant issues.';
            });

        // Resolve Tenant Issue
        builder
            .addCase(resolveTenantIssueThunk.pending, (state, action) => {
                state.resolvingIssueId = action.meta.arg.issueId;
                state.error = null;
            })
            .addCase(resolveTenantIssueThunk.fulfilled, (state, action) => {
                state.resolvingIssueId = null;
                state.successMessage = action.payload.message;
                const { id, status, adminResolutionNote, resolvedAt } =
                    action.payload.data;

                const idx = state.issues.findIndex((i) => String(i.id) === String(id));
                if (idx !== -1) {
                    const prevStatus = state.issues[idx].status;
                    state.issues[idx].status = status;
                    state.issues[idx].adminResolutionNote = adminResolutionNote;
                    state.issues[idx].resolvedAt = resolvedAt;

                    // Update live issue stats counters
                    if (state.profile && prevStatus !== status) {
                        if (prevStatus === 'OPEN') {
                            state.profile.issueStats.open = Math.max(
                                0,
                                state.profile.issueStats.open - 1
                            );
                        } else if (prevStatus === 'IN_PROGRESS') {
                            state.profile.issueStats.inProgress = Math.max(
                                0,
                                state.profile.issueStats.inProgress - 1
                            );
                        }

                        if (status === 'IN_PROGRESS') {
                            state.profile.issueStats.inProgress += 1;
                        } else if (status === 'RESOLVED') {
                            state.profile.issueStats.resolved += 1;
                        }
                    }
                }
            })
            .addCase(resolveTenantIssueThunk.rejected, (state, action) => {
                state.resolvingIssueId = null;
                state.error = action.payload || 'Failed to update issue.';
            });
    },
});

export const { clearPgAdminProfileFeedback } = pgAdminProfileSlice.actions;
export default pgAdminProfileSlice.reducer;