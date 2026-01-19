import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// Async thunk for fetching all projects
export const getProjects = createAsyncThunk('projects/getAll', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get('/projects');
        return response.data;
    } catch (error) {
        return rejectWithValue(error.response?.data?.message || 'Failed to fetch projects');
    }
});

// Async thunk for creating a project
export const createProject = createAsyncThunk('projects/create', async (projectData, { rejectWithValue }) => {
    try {
        const response = await api.post('/projects', projectData);
        return response.data;
    } catch (error) {
        return rejectWithValue(error.response?.data?.message || 'Failed to create project');
    }
});

const initialState = {
    projects: [],
    currentProject: null,
    isLoading: false,
    error: null,
};

const projectSlice = createSlice({
    name: 'projects',
    initialState,
    reducers: {
        resetError: (state) => {
            state.error = null;
        },
        setCurrentProject: (state, action) => {
            state.currentProject = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            // Get Projects
            .addCase(getProjects.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getProjects.fulfilled, (state, action) => {
                state.isLoading = false;
                state.projects = action.payload;
            })
            .addCase(getProjects.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Create Project
            .addCase(createProject.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(createProject.fulfilled, (state, action) => {
                state.isLoading = false;
                state.projects.push(action.payload);
            })
            .addCase(createProject.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            });
    },
});

export const { resetError, setCurrentProject } = projectSlice.actions;
export default projectSlice.reducer;
