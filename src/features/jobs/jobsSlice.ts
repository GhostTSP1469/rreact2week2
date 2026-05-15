import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import { seedJobs } from './seedJobs'
import type { Job, JobFormValues } from './types'

const JOBS_STORAGE_KEY = 'pr2day3.jobs'

type JobsState = {
  items: Job[]
}

function createJobId() {
  return String(Date.now())
}

function loadJobs(): Job[] {
  const savedJobs = localStorage.getItem(JOBS_STORAGE_KEY)

  if (savedJobs) {
    return JSON.parse(savedJobs)
  }

  return seedJobs
}

const initialState: JobsState = {
  items: loadJobs(),
}

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    addJob(state, action: PayloadAction<JobFormValues>) {
      state.items.unshift({
        id: createJobId(),
        ...action.payload,
      })
    },
    updateJob(
      state,
      action: PayloadAction<{ id: string; values: JobFormValues }>,
    ) {
      const jobIndex = state.items.findIndex(
        (item) => item.id === action.payload.id,
      )

      if (jobIndex !== -1) {
        state.items[jobIndex] = {
          id: action.payload.id,
          ...action.payload.values,
        }
      }
    },
    deleteJob(state, action: PayloadAction<string>) {
      state.items = state.items.filter((job) => job.id !== action.payload)
    },
  },
})

export const { addJob, updateJob, deleteJob } = jobsSlice.actions
export { JOBS_STORAGE_KEY }
export default jobsSlice.reducer
