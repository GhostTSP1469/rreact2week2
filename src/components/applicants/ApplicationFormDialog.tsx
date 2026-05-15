import { useFormik } from 'formik'
import * as Yup from 'yup'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { ApplicantFormValues } from '@/features/applicants/types'
import type { Job } from '@/features/jobs/types'

type ApplicationFormDialogProps = {
  job: Job | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: ApplicantFormValues) => void
}

type FieldName = keyof ApplicantFormValues

const applicationSchema = Yup.object({
  firstName: Yup.string().trim().required('First name is required'),
  lastName: Yup.string().trim().required('Last name is required'),
  email: Yup.string().trim().email('Enter a valid email').required('Email is required'),
  location: Yup.string().trim().required('Location is required'),
  phoneNumber: Yup.string()
    .trim()
    .matches(/^\d+$/, 'Only digits are allowed')
    .min(5, 'Phone number must be at least 5 digits')
    .required('Phone number is required'),
  address: Yup.string().trim().required('Address is required'),
  coverLetter: Yup.string().trim().required('Cover letter is required'),
})

function getInitialValues(job: Job | null): ApplicantFormValues {
  return {
    jobId: job?.id ?? '',
    response: job ? `${job.category} dev` : '',
    firstName: '',
    lastName: '',
    email: '',
    location: '',
    phoneNumber: '',
    address: '',
    coverLetter: '',
  }
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null
  }

  return <p className="text-xs text-destructive">{message}</p>
}

export function ApplicationFormDialog({
  job,
  open,
  onOpenChange,
  onSubmit,
}: ApplicationFormDialogProps) {
  const formik = useFormik<ApplicantFormValues>({
    initialValues: getInitialValues(job),
    validationSchema: applicationSchema,
    enableReinitialize: true,
    onSubmit: (values, helpers) => {
      onSubmit(values)
      helpers.setSubmitting(false)
      helpers.resetForm()
    },
  })

  function getError(name: FieldName) {
    const error = formik.errors[name]
    const shouldShow = formik.touched[name] || formik.submitCount > 0

    return shouldShow && typeof error === 'string' ? error : undefined
  }

  function handleDialogChange(nextOpen: boolean) {
    if (!nextOpen) {
      formik.resetForm()
    }

    onOpenChange(nextOpen)
  }

  function renderTextField(
    name: FieldName,
    label: string,
    placeholder: string,
    type = 'text',
  ) {
    const error = getError(name)

    return (
      <div className="space-y-2">
        <Label htmlFor={`application-${name}`}>{label}</Label>
        <Input
          id={`application-${name}`}
          name={name}
          type={type}
          value={formik.values[name]}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          onBlur={formik.handleBlur}
          onChange={formik.handleChange}
        />
        <FieldError message={error} />
      </div>
    )
  }

  function renderTextarea(name: FieldName, label: string, placeholder: string) {
    const error = getError(name)

    return (
      <div className="space-y-2">
        <Label htmlFor={`application-${name}`}>{label}</Label>
        <Textarea
          id={`application-${name}`}
          name={name}
          value={formik.values[name]}
          placeholder={placeholder}
          className="min-h-28 resize-none"
          aria-invalid={Boolean(error)}
          onBlur={formik.handleBlur}
          onChange={formik.handleChange}
        />
        <FieldError message={error} />
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Apply to {job?.title ?? 'job'}</DialogTitle>
          <DialogDescription>
            Fill your details and save the application locally.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-5" onSubmit={formik.handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            {renderTextField('firstName', 'First name', 'Xin')}
            {renderTextField('lastName', 'Last name', 'Yue')}
            {renderTextField('email', 'Email', 'xinyue@gmail.com', 'email')}
            {renderTextField('phoneNumber', 'Phone number', '558700900')}
            {renderTextField('location', 'Location', 'Kansas, USA')}
            {renderTextField('response', 'Response', 'Frontend dev')}
          </div>

          {renderTextarea('address', 'Address', '9 Alba Tower, Wichita')}
          {renderTextarea('coverLetter', 'Cover letter', 'Write your cover letter')}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleDialogChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={formik.isSubmitting || !job}>
              Save application
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
