import { configureStore } from '@reduxjs/toolkit'

import applicantsReducer, {
  APPLICANTS_STORAGE_KEY,
} from '@/features/applicants/applicantsSlice'
import type { Applicant } from '@/features/applicants/types'
import jobsReducer, { JOBS_STORAGE_KEY } from '@/features/jobs/jobsSlice'
import type { Job } from '@/features/jobs/types'

export const store = configureStore({
  reducer: {
    applicants: applicantsReducer,
    jobs: jobsReducer,
  },
})

export type RootState = {
  applicants: {
    items: Applicant[]
  }
  jobs: {
    items: Job[]
  }
}

store.subscribe(() => {
  const state = store.getState()

  localStorage.setItem(JOBS_STORAGE_KEY, JSON.stringify(state.jobs.items))
  localStorage.setItem(
    APPLICANTS_STORAGE_KEY,
    JSON.stringify(state.applicants.items),
  )
})
