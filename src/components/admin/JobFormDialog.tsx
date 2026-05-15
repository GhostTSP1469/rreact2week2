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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { JobFormValues } from '@/features/jobs/types'

type JobFormDialogProps = {
  open: boolean
  title: string
  description: string
  submitLabel: string
  initialValues: JobFormValues
  onOpenChange: (open: boolean) => void
  onSubmit: (values: JobFormValues) => void
}

type FieldName = keyof JobFormValues

const categoryOptions = ['Frontend', 'Backend', 'Full-stack', 'Design']
const levelOptions = ['Junior', 'Middle', 'Senior', 'Full-stack']

const jobSchema = Yup.object({
  title: Yup.string().trim().required('Title is required'),
  category: Yup.string().required('Category is required'),
  level: Yup.string().required('Level is required'),
  location: Yup.string().trim().required('Location is required'),
  phoneNumber: Yup.string()
    .trim()
    .matches(/^\d+$/, 'Only digits are allowed')
    .min(5, 'Phone number must be at least 5 digits')
    .required('Phone number is required'),
  application: Yup.string().trim(),
  closingDate: Yup.string().required('Closing date is required'),
  description: Yup.string().trim().required('Description is required'),
  essentialCriteria: Yup.string().trim(),
  desirableCriteria: Yup.string().trim(),
  benefits: Yup.string().trim(),
})

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null
  }

  return <p className="text-xs text-destructive">{message}</p>
}

export function JobFormDialog({
  open,
  title,
  description,
  submitLabel,
  initialValues,
  onOpenChange,
  onSubmit,
}: JobFormDialogProps) {
  const formik = useFormik<JobFormValues>({
    initialValues,
    validationSchema: jobSchema,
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
        <Label htmlFor={name}>{label}</Label>
        <Input
          id={name}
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
        <Label htmlFor={name}>{label}</Label>
        <Textarea
          id={name}
          name={name}
          value={formik.values[name]}
          placeholder={placeholder}
          className="min-h-24 resize-none"
          aria-invalid={Boolean(error)}
          onBlur={formik.handleBlur}
          onChange={formik.handleChange}
        />
        <FieldError message={error} />
      </div>
    )
  }

  function renderSelect(name: FieldName, label: string, options: string[]) {
    const error = getError(name)

    return (
      <div className="space-y-2">
        <Label htmlFor={name}>{label}</Label>
        <Select
          value={formik.values[name]}
          onValueChange={(value) => formik.setFieldValue(name, value)}
          onOpenChange={(selectOpen) => {
            if (!selectOpen) {
              formik.setFieldTouched(name, true)
            }
          }}
        >
          <SelectTrigger
            id={name}
            className="h-8 w-full"
            aria-invalid={Boolean(error)}
          >
            <SelectValue placeholder={`Select ${label.toLowerCase()}`} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldError message={error} />
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <form className="space-y-5" onSubmit={formik.handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            {renderTextField('title', 'Title', 'C# Developer')}
            {renderTextField('closingDate', 'Closing date', '', 'date')}
            {renderSelect('category', 'Category', categoryOptions)}
            {renderSelect('level', 'Level', levelOptions)}
            {renderTextField('location', 'Location', 'Dushanbe')}
            {renderTextField('phoneNumber', 'Phone number', '558700900')}
            <div className="md:col-span-2">
              {renderTextField('application', 'Application', 'Applicant name')}
            </div>
          </div>

          {renderTextarea('description', 'Description', 'Job description')}
          {renderTextarea(
            'essentialCriteria',
            'Essential criteria',
            'Required skills and experience',
          )}
          {renderTextarea(
            'desirableCriteria',
            'Desirable criteria',
            'Nice to have skills',
          )}
          {renderTextarea('benefits', 'Benefits', 'Benefits and conditions')}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleDialogChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={formik.isSubmitting}>
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
