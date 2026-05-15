import { useDispatch, useSelector } from 'react-redux'

import type { RootState } from './store'

export function useAppDispatch() {
  return useDispatch()
}

export function useAppSelector<T>(selector: (state: RootState) => T) {
  return useSelector(selector)
}
