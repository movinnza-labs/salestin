'use client'

import { type FormEvent, useState } from 'react'
import type { z } from 'zod'

import type { FormState } from '@/lib/validation/inquiry'
import { whatsappHref } from '@/lib/whatsapp'

const NO_WHATSAPP = 'WhatsApp is not available right now. Please call or email us instead.'
const OPENED =
  'WhatsApp has opened with your enquiry. Press Send in WhatsApp to send it to our team — we will reply there.'

/**
 * Enquiry forms without a server: the fields are validated here, then WhatsApp opens
 * with the enquiry written out, ready for the visitor to send to the business number.
 */
export function useWhatsAppForm<F extends string, S extends z.ZodType<Record<F, unknown>>>({
  fields,
  schema,
  whatsapp,
  message,
}: {
  fields: F[]
  schema: S
  whatsapp?: string | null
  message: (data: z.infer<S>) => string
}) {
  const [state, setState] = useState<FormState<F>>({ status: 'idle' })

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const raw = Object.fromEntries(fields.map((f) => [f, String(formData.get(f) ?? '')])) as Record<F, string>

    const parsed = schema.safeParse(raw)
    if (!parsed.success) {
      const fieldErrors: Partial<Record<F, string>> = {}
      for (const issue of parsed.error.issues) fieldErrors[issue.path[0] as F] ??= issue.message
      setState({ status: 'error', message: 'Please check the highlighted fields.', fieldErrors, values: raw })
      return
    }

    const href = whatsappHref(whatsapp, message(parsed.data))
    if (!href) {
      setState({ status: 'error', message: NO_WHATSAPP, values: raw })
      return
    }
    // A new tab keeps the form open; if a popup blocker stops it, go to WhatsApp in this tab.
    // ('noopener' would make window.open always return null, so the opener is cleared instead.)
    const tab = window.open(href, '_blank')
    if (tab) tab.opener = null
    else window.location.href = href
    setState({ status: 'success', message: OPENED })
  }

  const errors: Partial<Record<F, string>> = state.status === 'error' ? (state.fieldErrors ?? {}) : {}
  const values: Partial<Record<F, string>> = state.status === 'error' ? (state.values ?? {}) : {}
  // remount the fields with the entered values after a failed attempt
  const key = state.status === 'error' ? JSON.stringify(values) : 'form'

  return { state, onSubmit, errors, values, key }
}

/** "Label: value" lines for the WhatsApp message, skipping empty values. */
export const lines = (entries: [string, string | undefined | null][]) =>
  entries
    .filter(([, v]) => v && v.trim())
    .map(([k, v]) => `${k}: ${v!.trim()}`)
    .join('\n')
