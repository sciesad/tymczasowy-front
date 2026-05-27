import { useFormik } from 'formik'
import { MessageSquarePlus, Pencil, Star } from 'lucide-react'
import type {
  ChangeEventHandler,
  FocusEventHandler,
  FormEventHandler,
} from 'react'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { useAuth } from '#/features/auth'
import type { OpinionSummary } from '#/entities/opinion'
import { Button } from '#/components/ui/button'
import { Textarea } from '#/components/ui/textarea'
import { FormMessage, SkeletonPanel } from '#/components/feedback'
import { Panel } from '#/components/layout'
import { cn } from '#/lib/utils'

import {
  createOpinion,
  getOwnerOpinions,
  updateOpinion,
} from '../api/opinions.api'
import { getOpinionFieldErrors, getOpinionMessage } from '../lib/opinion-errors'
import { opinionFormSchema } from '../model/opinion.schemas'
import type {
  OpinionFieldErrors,
  OpinionFormValues,
  OpinionListItem,
  OwnerOpinionsResponse,
} from '../model/opinion.types'

type OwnerOpinionsSectionProps = {
  initialSummary: OpinionSummary
  onSummaryChange?: (summary: OpinionSummary) => void
  ownerId: string
}

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error'
type FormMode = 'create' | 'edit'

const defaultValues: OpinionFormValues = {
  comment: '',
  rate: 0,
}

export function OwnerOpinionsSection({
  initialSummary,
  onSummaryChange,
  ownerId,
}: OwnerOpinionsSectionProps) {
  const { status: authStatus, user } = useAuth()
  const [actionError, setActionError] = useState('')
  const [formMode, setFormMode] = useState<FormMode>('create')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [response, setResponse] = useState<OwnerOpinionsResponse | null>(null)
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [successMessage, setSuccessMessage] = useState('')

  const loadOpinions = useCallback(async () => {
    setStatus('loading')
    setLoadError('')

    try {
      const result = await getOwnerOpinions(ownerId)
      setResponse(result)
      setStatus('ready')
      onSummaryChange?.(result.summary)
    } catch (error) {
      setLoadError(
        getOpinionMessage(
          error,
          'Nie udało się pobrać opinii. Spróbuj ponownie.',
        ),
      )
      setStatus('error')
    }
  }, [onSummaryChange, ownerId])

  useEffect(() => {
    void loadOpinions()
  }, [authStatus, loadOpinions, user?.id])

  const summary = response?.summary ?? initialSummary
  const ownOpinion = useMemo(
    () =>
      response?.items.find(
        (item) => item.id === response.viewer.own_opinion_id,
      ) ?? null,
    [response],
  )
  const canOpenCreate = Boolean(response?.viewer.can_create)
  const canEditOwnOpinion = Boolean(ownOpinion)

  const formik = useFormik<OpinionFormValues>({
    initialValues: defaultValues,
    validate(values) {
      const parsed = opinionFormSchema.safeParse(values)
      if (parsed.success) {
        return {}
      }

      return parsed.error.issues.reduce<OpinionFieldErrors>((errors, issue) => {
        errors[issue.path[0] as keyof OpinionFieldErrors] = issue.message
        return errors
      }, {})
    },
    onSubmit: async (values, helpers) => {
      setActionError('')
      setSuccessMessage('')

      try {
        const result =
          formMode === 'edit' && ownOpinion
            ? await updateOpinion(ownOpinion.id, values)
            : await createOpinion({ ...values, owner_user_id: ownerId })

        setResponse((current) => {
          const currentItems = current?.items ?? []
          const nextItems =
            formMode === 'edit'
              ? currentItems.map((item) =>
                  item.id === result.item.id ? result.item : item,
                )
              : [result.item, ...currentItems]

          return {
            items: nextItems,
            owner_user_id: ownerId,
            summary: result.summary,
            viewer: result.viewer,
          }
        })
        onSummaryChange?.(result.summary)
        setIsFormOpen(false)
        setSuccessMessage(
          formMode === 'edit'
            ? 'Opinia została zaktualizowana.'
            : 'Opinia została dodana.',
        )
        helpers.resetForm({ values: defaultValues })
      } catch (error) {
        const fieldErrors = getOpinionFieldErrors(error)
        helpers.setErrors(fieldErrors)
        setActionError(
          getOpinionMessage(error, 'Nie udało się zapisać opinii.'),
        )
      } finally {
        helpers.setSubmitting(false)
      }
    },
  })

  function openCreateForm() {
    setFormMode('create')
    setIsFormOpen(true)
    setActionError('')
    setSuccessMessage('')
    formik.resetForm({ values: defaultValues })
  }

  function openEditForm(item: OpinionListItem) {
    setFormMode('edit')
    setIsFormOpen(true)
    setActionError('')
    setSuccessMessage('')
    formik.resetForm({
      values: {
        comment: item.comment,
        rate: item.rate,
      },
    })
  }

  function closeForm() {
    setIsFormOpen(false)
    setActionError('')
    formik.resetForm({ values: defaultValues })
  }

  return (
    <Panel>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-bold">Opinie</h2>
          <RatingSummary summary={summary} />
        </div>

        {!isFormOpen && (canOpenCreate || canEditOwnOpinion) ? (
          <Button
            onClick={
              canEditOwnOpinion && ownOpinion
                ? () => openEditForm(ownOpinion)
                : openCreateForm
            }
            size="sm"
            variant="secondary"
          >
            {canEditOwnOpinion ? (
              <Pencil aria-hidden="true" className="size-4" />
            ) : (
              <MessageSquarePlus aria-hidden="true" className="size-4" />
            )}
            {canEditOwnOpinion ? 'Edytuj opinię' : 'Dodaj opinię'}
          </Button>
        ) : null}
      </div>

      {successMessage ? (
        <div className="mt-4">
          <FormMessage tone="success">{successMessage}</FormMessage>
        </div>
      ) : null}
      {actionError ? (
        <div className="mt-4">
          <FormMessage tone="danger">{actionError}</FormMessage>
        </div>
      ) : null}

      {isFormOpen ? (
        <OpinionForm
          fieldErrors={{
            comment: formik.touched.comment ? formik.errors.comment : undefined,
            rate: formik.touched.rate ? formik.errors.rate : undefined,
          }}
          isSubmitting={formik.isSubmitting}
          mode={formMode}
          onCancel={closeForm}
          onRateChange={(rate) => {
            void formik.setFieldTouched('rate', true, false)
            void formik.setFieldValue('rate', rate, true)
          }}
          onSubmit={formik.handleSubmit}
          values={formik.values}
          onBlur={formik.handleBlur}
          onCommentChange={formik.handleChange}
        />
      ) : null}

      {!isFormOpen &&
      response?.viewer.ineligible_reason &&
      !canEditOwnOpinion ? (
        <p className="mt-4 rounded-md bg-secondary/60 px-3 py-2 text-sm font-semibold text-muted-foreground">
          {response.viewer.ineligible_reason}
        </p>
      ) : null}

      {status === 'loading' ? (
        <div className="mt-5">
          <SkeletonPanel />
        </div>
      ) : status === 'error' ? (
        <div className="mt-5 rounded-md border border-destructive/25 bg-destructive/10 p-4">
          <p className="text-sm font-semibold text-destructive">{loadError}</p>
          <Button
            className="mt-3"
            onClick={() => void loadOpinions()}
            size="sm"
            variant="secondary"
          >
            Spróbuj ponownie
          </Button>
        </div>
      ) : response?.items.length ? (
        <OpinionList items={response.items} onEdit={openEditForm} />
      ) : (
        <div className="mt-5 rounded-md border border-dashed border-border bg-secondary/40 p-4 text-sm leading-6 text-muted-foreground">
          Po zakończonych wizytach klienci będą mogli dodać opinię. Na razie
          salon nie ma jeszcze ocen w danych testowych.
        </div>
      )}
    </Panel>
  )
}

function RatingSummary({ summary }: { summary: OpinionSummary }) {
  if (summary.count === 0 || summary.average_rate === null) {
    return <p className="mt-1 text-sm text-muted-foreground">Brak opinii</p>
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <span className="text-2xl font-extrabold tracking-normal">
        {summary.average_rate.toFixed(1).replace('.', ',')}
      </span>
      <Star
        aria-hidden="true"
        className="size-5 fill-[oklch(0.72_0.14_72)] text-[oklch(0.72_0.14_72)]"
      />
      <span className="text-sm font-semibold text-muted-foreground">
        {summary.count}{' '}
        {summary.count === 1
          ? 'opinia'
          : summary.count < 5
            ? 'opinie'
            : 'opinii'}
      </span>
    </div>
  )
}

function OpinionForm({
  fieldErrors,
  isSubmitting,
  mode,
  onBlur,
  onCancel,
  onCommentChange,
  onRateChange,
  onSubmit,
  values,
}: {
  fieldErrors: Partial<Record<keyof OpinionFormValues, string | undefined>>
  isSubmitting: boolean
  mode: FormMode
  onBlur: FocusEventHandler<HTMLTextAreaElement>
  onCancel: () => void
  onCommentChange: ChangeEventHandler<HTMLTextAreaElement>
  onRateChange: (rate: number) => void
  onSubmit: FormEventHandler<HTMLFormElement>
  values: OpinionFormValues
}) {
  return (
    <form
      className="mt-5 rounded-md border border-border bg-secondary/40 p-4"
      noValidate
      onSubmit={onSubmit}
    >
      <div>
        <p className="text-sm font-semibold">Ocena</p>
        <div
          className="mt-2 flex gap-1"
          role="radiogroup"
          aria-label="Ocena od 1 do 5 gwiazdek"
        >
          {[1, 2, 3, 4, 5].map((rate) => (
            <button
              aria-checked={values.rate === rate}
              aria-label={`${rate} ${rate === 1 ? 'gwiazdka' : rate < 5 ? 'gwiazdki' : 'gwiazdek'}`}
              className={cn(
                'grid size-11 place-items-center rounded-md border border-transparent text-muted-foreground transition-colors hover:bg-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                values.rate >= rate && 'text-[oklch(0.72_0.14_72)]',
              )}
              key={rate}
              onClick={() => onRateChange(rate)}
              role="radio"
              type="button"
            >
              <Star
                aria-hidden="true"
                className={cn(
                  'size-6',
                  values.rate >= rate && 'fill-[oklch(0.72_0.14_72)]',
                )}
              />
            </button>
          ))}
        </div>
        {fieldErrors.rate ? (
          <p className="mt-2 text-sm font-semibold text-destructive">
            {fieldErrors.rate}
          </p>
        ) : null}
      </div>

      <div className="mt-4">
        <label className="text-sm font-semibold" htmlFor="opinion-comment">
          Komentarz
        </label>
        <Textarea
          aria-describedby={
            fieldErrors.comment ? 'opinion-comment-error' : undefined
          }
          aria-invalid={Boolean(fieldErrors.comment)}
          id="opinion-comment"
          name="comment"
          onBlur={onBlur}
          onChange={onCommentChange}
          placeholder="Podziel się swoimi wrażeniami..."
          rows={4}
          value={values.comment}
        />
        {fieldErrors.comment ? (
          <p
            className="mt-2 text-sm font-semibold text-destructive"
            id="opinion-comment-error"
          >
            {fieldErrors.comment}
          </p>
        ) : null}
      </div>

      <div className="mt-4 grid gap-2 sm:flex sm:justify-end">
        <Button
          disabled={isSubmitting}
          onClick={onCancel}
          type="button"
          variant="secondary"
        >
          Anuluj
        </Button>
        <Button isLoading={isSubmitting} type="submit">
          {mode === 'edit' ? 'Zapisz zmiany' : 'Zapisz opinię'}
        </Button>
      </div>
    </form>
  )
}

function OpinionList({
  items,
  onEdit,
}: {
  items: OpinionListItem[]
  onEdit: (item: OpinionListItem) => void
}) {
  return (
    <div className="mt-5 divide-y divide-border">
      {items.map((item) => (
        <article className="py-4 first:pt-0 last:pb-0" key={item.id}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold">
                {item.author.first_name} {item.author.last_name}
              </p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">
                {formatOpinionDate(item.updated_at ?? item.created_at)}
                {item.updated_at ? ' · edytowano' : ''}
              </p>
            </div>
            {item.is_own ? (
              <Button onClick={() => onEdit(item)} size="xs" variant="ghost">
                <Pencil aria-hidden="true" className="size-3" />
                Edytuj
              </Button>
            ) : null}
          </div>
          <StarRatingDisplay rate={item.rate} />
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {item.comment}
          </p>
        </article>
      ))}
    </div>
  )
}

function StarRatingDisplay({ rate }: { rate: number }) {
  return (
    <div className="mt-2 flex gap-0.5" aria-label={`Ocena ${rate} na 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          aria-hidden="true"
          className={cn(
            'size-4 text-muted-foreground/40',
            star <= rate &&
              'fill-[oklch(0.72_0.14_72)] text-[oklch(0.72_0.14_72)]',
          )}
          key={star}
        />
      ))}
    </div>
  )
}

function formatOpinionDate(value: string) {
  return new Intl.DateTimeFormat('pl-PL', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value))
}
