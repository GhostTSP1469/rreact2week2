import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import type { Job } from '@/features/jobs/types'

type JobInfoDialogProps = {
  job: Job | null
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

function DetailSection({ label, value }: { label: string; value: string }) {
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-medium">{label}</h3>
      <p className="rounded-lg border bg-muted/20 p-3 text-sm leading-6 text-muted-foreground">
        {value || 'Not provided'}
      </p>
    </section>
  )
}

export function JobInfoDialog({ job, onOpenChange }: JobInfoDialogProps) {
  return (
    <Dialog open={Boolean(job)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{job?.title ?? 'Job info'}</DialogTitle>
          <DialogDescription>
            Full local information about this job ad.
          </DialogDescription>
        </DialogHeader>

        {job && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{job.category}</Badge>
              <Badge variant="outline">{job.level}</Badge>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <DetailItem label="Location" value={job.location} />
              <DetailItem label="Phone number" value={job.phoneNumber} />
              <DetailItem label="Application" value={job.application} />
              <DetailItem label="Closing date" value={job.closingDate} />
            </div>

            <Separator />

            <DetailSection label="Description" value={job.description} />
            <DetailSection
              label="Essential criteria"
              value={job.essentialCriteria}
            />
            <DetailSection
              label="Desirable criteria"
              value={job.desirableCriteria}
            />
            <DetailSection label="Benefits" value={job.benefits} />
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
