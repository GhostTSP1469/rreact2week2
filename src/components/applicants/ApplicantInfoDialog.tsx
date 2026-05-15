import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import type { Applicant } from '@/features/applicants/types'

type ApplicantInfoDialogProps = {
  applicant: Applicant | null
  jobTitle: string
  onOpenChange: (open: boolean) => void
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-muted/20 p-3">
      <p className="text-xs font-medium uppercase text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-sm">{value || 'Not provided'}</p>
    </div>
  )
}

export function ApplicantInfoDialog({
  applicant,
  jobTitle,
  onOpenChange,
}: ApplicantInfoDialogProps) {
  const fullName = applicant
    ? `${applicant.firstName} ${applicant.lastName}`
    : 'Applicant'

  return (
    <Dialog open={Boolean(applicant)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{fullName}</DialogTitle>
          <DialogDescription>
            Application details for {jobTitle || 'selected job'}.
          </DialogDescription>
        </DialogHeader>

        {applicant && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex size-14 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground">
                {applicant.avatar}
              </div>
              <div>
                <p className="text-lg font-semibold">{fullName}</p>
                <Badge variant="secondary">{applicant.response}</Badge>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <DetailItem label="Email" value={applicant.email} />
              <DetailItem label="Phone number" value={applicant.phoneNumber} />
              <DetailItem label="Location" value={applicant.location} />
              <DetailItem label="Job" value={jobTitle} />
            </div>

            <DetailItem label="Address" value={applicant.address} />
            <Separator />

            <section className="space-y-2">
              <h3 className="text-sm font-medium">Cover letter</h3>
              <p className="rounded-lg border bg-muted/20 p-3 text-sm leading-6 text-muted-foreground">
                {applicant.coverLetter || 'Not provided'}
              </p>
            </section>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
