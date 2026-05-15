import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import { seedApplicants } from './seedApplicants'
import type { Applicant, ApplicantFormValues } from './types'

const APPLICANTS_STORAGE_KEY = 'pr2day3.applicants'

type ApplicantsState = {
  items: Applicant[]
}

function createApplicantId() {
  return String(Date.now())
}

function createAvatar(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

function loadApplicants(): Applicant[] {
  const savedApplicants = localStorage.getItem(APPLICANTS_STORAGE_KEY)

  if (savedApplicants) {
    return JSON.parse(savedApplicants)
  }

  return seedApplicants
}

const initialState: ApplicantsState = {
  items: loadApplicants(),
}

const applicantsSlice = createSlice({
  name: 'applicants',
  initialState,
  reducers: {
    addApplicant(state, action: PayloadAction<ApplicantFormValues>) {
      state.items.unshift({
        id: createApplicantId(),
        avatar: createAvatar(
          action.payload.firstName,
          action.payload.lastName,
        ),
        ...action.payload,
      })
    },
  },
})

export const { addApplicant } = applicantsSlice.actions
export { APPLICANTS_STORAGE_KEY }
export default applicantsSlice.reducer
