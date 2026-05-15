import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  ArrowLeft,
  Info,
  Pencil,
  Plus,
  Send,
  Trash2,
} from 'lucide-react'
import './App.css'

import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { ApplicantInfoDialog } from '@/components/applicants/ApplicantInfoDialog'
import { ApplicationFormDialog } from '@/components/applicants/ApplicationFormDialog'
import { DeleteJobDialog } from '@/components/admin/DeleteJobDialog'
import { JobFormDialog } from '@/components/admin/JobFormDialog'
import { JobInfoDialog } from '@/components/admin/JobInfoDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { addApplicant } from '@/features/applicants/applicantsSlice'
import type {
  Applicant,
  ApplicantFormValues,
} from '@/features/applicants/types'
import { emptyJobFormValues } from '@/features/jobs/formValues'
import { addJob, deleteJob, updateJob } from '@/features/jobs/jobsSlice'
import type { Job, JobFormValues } from '@/features/jobs/types'
import { cn } from '@/lib/utils'

type Page = 'main' | 'job-search' | 'admin' | 'applicants'

const menuItems: { label: string; page: Page }[] = [
  { label: 'MAIN', page: 'main' },
  { label: 'JOB SEARCH', page: 'job-search' },
  { label: 'ADMIN', page: 'admin' },
  { label: 'MANAGE APPLICANTS', page: 'applicants' },
]

const allOption = 'all'
const rowsPerPage = 4
const jobCategories = ['Frontend', 'Backend', 'Full-stack', 'Design']
const jobLevels = ['Junior', 'Middle', 'Senior', 'Full-stack']

function getFormValues(job: Job): JobFormValues {
  return {
    title: job.title,
    category: job.category,
    level: job.level,
    location: job.location,
    phoneNumber: job.phoneNumber,
    application: job.application,
    closingDate: job.closingDate,
    description: job.description,
    essentialCriteria: job.essentialCriteria,
    desirableCriteria: job.desirableCriteria,
    benefits: job.benefits,
  }
}

function formatDate(value: string) {
  const dateParts = value.split('-')

  if (dateParts.length !== 3) {
    return value
  }

  const monthNames = [
    'jan',
    'feb',
    'mar',
    'apr',
    'may',
    'jun',
    'jul',
    'aug',
    'sep',
    'oct',
    'nov',
    'dec',
  ]
  const year = dateParts[0]
  const monthIndex = Number(dateParts[1]) - 1
  const day = dateParts[2]
  const month = monthNames[monthIndex]

  if (!month) {
    return value
  }

  return `${day} ${month} ${year}`
}

function MaterialField({
  label,
  children,
  className,
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('material-field', className)}>
      <span className="material-field-label">{label}</span>
      {children}
    </div>
  )
}

function Pager({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}) {
  if (totalPages <= 1) {
    return null
  }

  const pages = []

  for (let page = 1; page <= totalPages; page += 1) {
    pages.push(page)
  }

  return (
    <div className="pager" aria-label="Pagination">
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onPageChange(1)}
      >
        |&lt;
      </button>
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        &lt;
      </button>
      {pages.map((page) => (
        <button
          key={page}
          type="button"
          className={page === currentPage ? 'active' : undefined}
          onClick={() => onPageChange(page)}
        >
          {page}
        </button>
      ))}
      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        &gt;
      </button>
      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(totalPages)}
      >
        &gt;|
      </button>
    </div>
  )
}

function PageTitle({
  title,
  action,
}: {
  label: string
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <>
      <div className="page-title">
        <h1>{title}</h1>
        {action}
      </div>
      <Separator className="page-rule" />
    </>
  )
}

function JobCard({
  job,
  onSeeMore,
}: {
  job: Job
  onSeeMore: (job: Job) => void
}) {
  return (
    <Card className="job-card">
      <CardContent className="job-card-content">
        <div className="job-card-top">
          <div>
            <h3>{job.title}</h3>
            <p>{job.category}</p>
          </div>
          <Badge variant="secondary" className="level-chip">
            {job.level}
          </Badge>
        </div>

        <div className="job-card-bottom">
          <Button onClick={() => onSeeMore(job)}>See more</Button>
          <span>{job.location}</span>
        </div>
      </CardContent>
    </Card>
  )
}

function MainPage({
  jobs,
  onSeeMore,
}: {
  jobs: Job[]
  onSeeMore: (job: Job) => void
}) {
  return (
    <div className="page-stack">
      <PageTitle
        label="Main"
        title="Latest job"
        description="Fresh local job ads from the Admin CRUD list."
      />

      <div className="jobs-grid">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} onSeeMore={onSeeMore} />
        ))}
      </div>
    </div>
  )
}

function JobSearchPage({
  jobs,
  onSeeMore,
}: {
  jobs: Job[]
  onSeeMore: (job: Job) => void
}) {
  const [category, setCategory] = useState(allOption)
  const [level, setLevel] = useState(allOption)

  const filteredJobs = jobs.filter((job) => {
    const matchesCategory = category === allOption || job.category === category
    const matchesLevel = level === allOption || job.level === level

    return matchesCategory && matchesLevel
  })

  return (
    <div className="page-stack">
      <PageTitle
        label="Search"
        title="Job ads"
        description="Filter vacancies by category and experience level."
      />

      <div className="filters-row">
        <MaterialField label="Category">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="material-select-trigger">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={allOption}>All category</SelectItem>
              {jobCategories.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </MaterialField>

        <MaterialField label="Experience level">
          <Select value={level} onValueChange={setLevel}>
            <SelectTrigger className="material-select-trigger">
              <SelectValue placeholder="Experience level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={allOption}>All level</SelectItem>
              {jobLevels.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </MaterialField>
      </div>

      <div className="jobs-grid">
        {filteredJobs.map((job) => (
          <JobCard key={job.id} job={job} onSeeMore={onSeeMore} />
        ))}

        {filteredJobs.length === 0 && (
          <Card className="empty-card">
            <CardContent>
              No jobs found for these filters.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

function JobDetailsPage({
  job,
  onBack,
  onApply,
}: {
  job: Job
  onBack: () => void
  onApply: (job: Job) => void
}) {
  return (
    <div className="details-page">
      <div className="breadcrumb">
        <button type="button" onClick={onBack}>
          Main
        </button>
        <span>/</span>
        <button type="button" onClick={onBack}>
          Latest job
        </button>
        <span>/</span>
        <span className="text-foreground">{job.title}</span>
      </div>

      <div className="details-title-row">
        <div>
          <Button variant="ghost" className="back-button" onClick={onBack}>
            <ArrowLeft className="size-4" />
            Back
          </Button>
          <h1>{job.title}</h1>
        </div>

        <Button onClick={() => onApply(job)}>
          <Send className="size-4" />
          Apply
        </Button>
      </div>

      <Separator className="page-rule" />

      <div className="detail-tiles">
        <Card className="detail-tile">
          <CardContent>
            <p>Closing date</p>
            <span>
              {formatDate(job.closingDate)}
            </span>
          </CardContent>
        </Card>
        <Card className="detail-tile">
          <CardContent>
            <p>Category</p>
            <span>{job.category}</span>
          </CardContent>
        </Card>
        <Card className="detail-tile">
          <CardContent>
            <p>Seniority</p>
            <span>{job.level}</span>
          </CardContent>
        </Card>
        <Card className="detail-tile">
          <CardContent>
            <p>Location</p>
            <span>{job.location}</span>
          </CardContent>
        </Card>
      </div>

      <div className="details-copy">
        <section>
          <h2>Job Description</h2>
          <p>{job.description}</p>
        </section>
        <section>
          <h2>Essential criteria</h2>
          <p>{job.essentialCriteria}</p>
        </section>
        <section>
          <h2>Desirable criteria</h2>
          <p>{job.desirableCriteria}</p>
        </section>
        <section>
          <h2>Benefits</h2>
          <p>{job.benefits}</p>
        </section>
      </div>
    </div>
  )
}

function AdminPage({
  filteredJobs,
  searchQuery,
  onSearchChange,
  onAddClick,
  onInfoClick,
  onEditClick,
  onDeleteClick,
  currentPage,
  onPageChange,
}: {
  filteredJobs: Job[]
  searchQuery: string
  onSearchChange: (value: string) => void
  onAddClick: () => void
  onInfoClick: (job: Job) => void
  onEditClick: (job: Job) => void
  onDeleteClick: (job: Job) => void
  currentPage: number
  onPageChange: (page: number) => void
}) {
  let totalPages = Math.ceil(filteredJobs.length / rowsPerPage)

  if (totalPages === 0) {
    totalPages = 1
  }

  let safePage = currentPage

  if (safePage > totalPages) {
    safePage = totalPages
  }

  const startIndex = (safePage - 1) * rowsPerPage
  const paginatedJobs = filteredJobs.slice(startIndex, startIndex + rowsPerPage)
  const visibleStart = filteredJobs.length === 0 ? 0 : startIndex + 1
  let visibleEnd = startIndex + rowsPerPage

  if (visibleEnd > filteredJobs.length) {
    visibleEnd = filteredJobs.length
  }

  return (
    <div className="page-stack">
      <PageTitle
        label="Admin"
        title="Job ad admin"
        description="Add, edit, view, and delete local job ads with Redux Toolkit."
        action={
          <Button onClick={onAddClick}>
            <Plus className="size-4" />
            Create new
          </Button>
        }
      />

      <div className="table-toolbar">
        <MaterialField label="Search" className="search-material-field">
          <Input
            value={searchQuery}
            placeholder="Search by name, category, location..."
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </MaterialField>

        <p className="rows-count">
          {visibleStart}-{visibleEnd} of {filteredJobs.length} jobs
        </p>
      </div>

      <Card className="table-card">
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Level</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Phone number</TableHead>
                <TableHead>Application</TableHead>
                <TableHead>Closing</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedJobs.map((job) => (
                <TableRow key={job.id}>
                  <TableCell className="min-w-44 font-medium">
                    {job.title}
                  </TableCell>
                  <TableCell>{job.category}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{job.level}</Badge>
                  </TableCell>
                  <TableCell>{job.location}</TableCell>
                  <TableCell>{job.phoneNumber}</TableCell>
                  <TableCell>
                    {job.application ? (
                      <Badge variant="outline" className="app-chip">
                        {job.application}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>{formatDate(job.closingDate)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onInfoClick(job)}
                      >
                        <Info className="size-4" />
                        Info
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onEditClick(job)}
                      >
                        <Pencil className="size-4" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => onDeleteClick(job)}
                      >
                        <Trash2 className="size-4" />
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}

              {paginatedJobs.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No jobs found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Pager
        currentPage={safePage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </div>
  )
}

function ApplicantsPage({
  applicants,
  jobs,
  searchQuery,
  onSearchChange,
  onCreateClick,
  onInfoClick,
  currentPage,
  onPageChange,
}: {
  applicants: Applicant[]
  jobs: Job[]
  searchQuery: string
  onSearchChange: (value: string) => void
  onCreateClick: () => void
  onInfoClick: (applicant: Applicant) => void
  currentPage: number
  onPageChange: (page: number) => void
}) {
  const query = searchQuery.trim().toLowerCase()
  let filteredApplicants = applicants

  if (query) {
    filteredApplicants = applicants.filter((applicant) => {
      const applicantText = `
        ${applicant.firstName}
        ${applicant.lastName}
        ${applicant.email}
        ${applicant.location}
        ${applicant.phoneNumber}
        ${applicant.response}
      `.toLowerCase()

      return applicantText.includes(query)
    })
  }

  let totalPages = Math.ceil(filteredApplicants.length / rowsPerPage)

  if (totalPages === 0) {
    totalPages = 1
  }

  let safePage = currentPage

  if (safePage > totalPages) {
    safePage = totalPages
  }

  const startIndex = (safePage - 1) * rowsPerPage
  const paginatedApplicants = filteredApplicants.slice(
    startIndex,
    startIndex + rowsPerPage,
  )
  const visibleStart = filteredApplicants.length === 0 ? 0 : startIndex + 1
  let visibleEnd = startIndex + rowsPerPage

  if (visibleEnd > filteredApplicants.length) {
    visibleEnd = filteredApplicants.length
  }

  function getJobTitle(jobId: string) {
    return jobs.find((job) => job.id === jobId)?.title ?? 'Unknown job'
  }

  return (
    <div className="page-stack">
      <PageTitle
        label="Applicants"
        title="Applications"
        description="Local applications saved from the apply form."
        action={
          <Button onClick={onCreateClick} disabled={jobs.length === 0}>
            <Plus className="size-4" />
            Create new
          </Button>
        }
      />

      <div className="table-toolbar">
        <MaterialField label="Search" className="search-material-field">
          <Input
            value={searchQuery}
            placeholder="Name, email, etc..."
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </MaterialField>
        <p className="rows-count">
          {visibleStart}-{visibleEnd} of {filteredApplicants.length} users
        </p>
      </div>

      <Card className="table-card">
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Phone number</TableHead>
                <TableHead>Response</TableHead>
                <TableHead>Job</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedApplicants.map((applicant) => (
                <TableRow key={applicant.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                        {applicant.avatar}
                      </div>
                      <span className="font-medium">
                        {applicant.firstName} {applicant.lastName}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>{applicant.email}</TableCell>
                  <TableCell>{applicant.location}</TableCell>
                  <TableCell>{applicant.phoneNumber}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="app-chip">
                      {applicant.response}
                    </Badge>
                  </TableCell>
                  <TableCell>{getJobTitle(applicant.jobId)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onInfoClick(applicant)}
                    >
                      <Info className="size-4" />
                      Info
                    </Button>
                  </TableCell>
                </TableRow>
              ))}

              {paginatedApplicants.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No applicants found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Pager
        currentPage={safePage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </div>
  )
}

function App() {
  const dispatch = useAppDispatch()
  const jobs = useAppSelector((state) => state.jobs.items)
  const applicants = useAppSelector((state) => state.applicants.items)
  const [activePage, setActivePage] = useState<Page>('main')
  const [adminSearchQuery, setAdminSearchQuery] = useState('')
  const [applicantsSearchQuery, setApplicantsSearchQuery] = useState('')
  const [adminPage, setAdminPage] = useState(1)
  const [applicantsPage, setApplicantsPage] = useState(1)
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [applyingJob, setApplyingJob] = useState<Job | null>(null)
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingJob, setEditingJob] = useState<Job | null>(null)
  const [infoJob, setInfoJob] = useState<Job | null>(null)
  const [deletingJob, setDeletingJob] = useState<Job | null>(null)

  const adminQuery = adminSearchQuery.trim().toLowerCase()
  let filteredAdminJobs = jobs

  if (adminQuery) {
    filteredAdminJobs = jobs.filter((job) => {
      const jobText = `
        ${job.title}
        ${job.category}
        ${job.level}
        ${job.location}
        ${job.phoneNumber}
        ${job.application}
      `.toLowerCase()

      return jobText.includes(adminQuery)
    })
  }

  const selectedApplicantJobTitle = selectedApplicant
    ? jobs.find((job) => job.id === selectedApplicant.jobId)?.title ?? 'Unknown job'
    : ''

  function handlePageChange(page: Page) {
    setActivePage(page)
    setSelectedJob(null)
  }

  function handleAdd(values: JobFormValues) {
    dispatch(addJob(values))
    setAdminPage(1)
    setIsAddOpen(false)
  }

  function handleEdit(values: JobFormValues) {
    if (!editingJob) {
      return
    }

    dispatch(updateJob({ id: editingJob.id, values }))
    setEditingJob(null)
  }

  function handleDeleteConfirm() {
    if (!deletingJob) {
      return
    }

    dispatch(deleteJob(deletingJob.id))
    setDeletingJob(null)
  }

  function handleApplicationSubmit(values: ApplicantFormValues) {
    dispatch(addApplicant(values))
    setApplicantsPage(1)
    setApplyingJob(null)
    setSelectedJob(null)
    setActivePage('applicants')
  }

  function renderCurrentPage() {
    if (selectedJob) {
      return (
        <JobDetailsPage
          job={selectedJob}
          onBack={() => setSelectedJob(null)}
          onApply={setApplyingJob}
        />
      )
    }

    if (activePage === 'main') {
      return <MainPage jobs={jobs} onSeeMore={setSelectedJob} />
    }

    if (activePage === 'job-search') {
      return <JobSearchPage jobs={jobs} onSeeMore={setSelectedJob} />
    }

    if (activePage === 'applicants') {
      return (
        <ApplicantsPage
          applicants={applicants}
          jobs={jobs}
          searchQuery={applicantsSearchQuery}
          onSearchChange={(value) => {
            setApplicantsSearchQuery(value)
            setApplicantsPage(1)
          }}
          onCreateClick={() => setApplyingJob(jobs[0] ?? null)}
          onInfoClick={setSelectedApplicant}
          currentPage={applicantsPage}
          onPageChange={setApplicantsPage}
        />
      )
    }

    return (
      <AdminPage
        filteredJobs={filteredAdminJobs}
        searchQuery={adminSearchQuery}
        onSearchChange={(value) => {
          setAdminSearchQuery(value)
          setAdminPage(1)
        }}
        onAddClick={() => setIsAddOpen(true)}
        onInfoClick={setInfoJob}
        onEditClick={setEditingJob}
        onDeleteClick={setDeletingJob}
        currentPage={adminPage}
        onPageChange={setAdminPage}
      />
    )
  }

  return (
    <div className="app-root">
      <div className="app-shell">
        <aside className="sidebar">
          <nav className="sidebar-nav">
            {menuItems.map((item) => {
              const isActive = activePage === item.page && !selectedJob

              return (
                <button
                  key={item.label}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'sidebar-link',
                    isActive && 'sidebar-link-active',
                  )}
                  onClick={() => handlePageChange(item.page)}
                >
                  {item.label}
                </button>
              )
            })}
          </nav>
        </aside>

        <main className="app-main">
          <div className="content-frame">{renderCurrentPage()}</div>
        </main>
      </div>

      <JobFormDialog
        open={isAddOpen}
        title="Create job"
        description="Fill the form and save a new job ad to local storage."
        submitLabel="Save"
        initialValues={emptyJobFormValues}
        onOpenChange={setIsAddOpen}
        onSubmit={handleAdd}
      />

      <JobFormDialog
        open={Boolean(editingJob)}
        title="Edit job"
        description="Update this local job ad."
        submitLabel="Save changes"
        initialValues={editingJob ? getFormValues(editingJob) : emptyJobFormValues}
        onOpenChange={(open) => {
          if (!open) {
            setEditingJob(null)
          }
        }}
        onSubmit={handleEdit}
      />

      <JobInfoDialog
        job={infoJob}
        onOpenChange={(open) => {
          if (!open) {
            setInfoJob(null)
          }
        }}
      />

      <DeleteJobDialog
        job={deletingJob}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingJob(null)
          }
        }}
        onConfirm={handleDeleteConfirm}
      />

      <ApplicationFormDialog
        job={applyingJob}
        open={Boolean(applyingJob)}
        onOpenChange={(open) => {
          if (!open) {
            setApplyingJob(null)
          }
        }}
        onSubmit={handleApplicationSubmit}
      />

      <ApplicantInfoDialog
        applicant={selectedApplicant}
        jobTitle={selectedApplicantJobTitle}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedApplicant(null)
          }
        }}
      />
    </div>
  )
}

export default App
