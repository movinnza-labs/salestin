'use client'

import { AlertCircle, CheckCircle2, MessageCircle } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { buttonClass } from '@/components/ui/CMSLink'
import { cn } from '@/lib/cn'
import { type PartnerField, partnerSchema } from '@/lib/validation/inquiry'

import { Field, inputClass } from './InquiryForm'
import { lines, useWhatsAppForm } from './useWhatsAppForm'

const FIELDS: PartnerField[] = ['name', 'email', 'phone', 'businessName', 'city', 'partnerType', 'message']

/** B2B enquiry form for salons and distributors (Salon Partner page). */
export function PartnerForm({ whatsapp }: { whatsapp?: string | null }) {
  const statusRef = useRef<HTMLDivElement>(null)
  const { state, onSubmit, errors, values, key } = useWhatsAppForm({
    fields: FIELDS,
    schema: partnerSchema,
    whatsapp,
    message: (d) =>
      [
        `Hello SELESTIN Professional, I would like to become a ${d.partnerType === 'distributor' ? 'distributor' : 'salon'} partner.`,
        lines([
          ['Name', d.name],
          ['Salon / business', d.businessName],
          ['Phone / WhatsApp', d.phone],
          ['Email', d.email],
          ['City', d.city],
        ]),
        d.message,
      ]
        .filter(Boolean)
        .join('\n\n'),
  })

  useEffect(() => {
    if (state.status !== 'idle') statusRef.current?.focus()
  }, [state])

  const a11y = (name: PartnerField) => ({
    id: `inq-${name}`,
    name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `inq-${name}-error` : undefined,
  })

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="space-y-5"
      key={key}
    >
      <div ref={statusRef} tabIndex={-1} aria-live="polite" className="outline-none">
        {state.status === 'success' && (
          <p className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900 ring-1 ring-emerald-200">
            <CheckCircle2 className="size-5 shrink-0" aria-hidden />
            {state.message}
          </p>
        )}
        {state.status === 'error' && (
          <p className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-900 ring-1 ring-red-200">
            <AlertCircle className="size-5 shrink-0" aria-hidden />
            {state.message}
          </p>
        )}
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-ink">
          I am a <span className="text-plum-600">*</span>
        </legend>
        <div className="grid grid-cols-2 gap-3" aria-describedby={errors.partnerType ? 'inq-partnerType-error' : undefined}>
          {(['salon', 'distributor'] as const).map((type) => (
            <label
              key={type}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm has-checked:border-plum-600 has-checked:ring-2 has-checked:ring-plum-600/20"
            >
              <input
                type="radio"
                name="partnerType"
                value={type}
                defaultChecked={(values.partnerType || 'salon') === type}
                className="accent-plum-600"
              />
              {type === 'salon' ? 'Salon' : 'Distributor'}
            </label>
          ))}
        </div>
        {errors.partnerType && (
          <p id="inq-partnerType-error" className="mt-1.5 text-sm text-red-700">
            {errors.partnerType}
          </p>
        )}
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="name" label="Your name" required error={errors.name}>
          <input {...a11y('name')} autoComplete="name" required maxLength={120} defaultValue={values.name} className={inputClass} />
        </Field>
        <Field name="businessName" label="Salon / business name" required error={errors.businessName}>
          <input
            {...a11y('businessName')}
            autoComplete="organization"
            required
            maxLength={160}
            defaultValue={values.businessName}
            className={inputClass}
          />
        </Field>
        <Field name="phone" label="Phone / WhatsApp" required error={errors.phone}>
          <input {...a11y('phone')} type="tel" autoComplete="tel" required maxLength={30} defaultValue={values.phone} className={inputClass} />
        </Field>
        <Field name="email" label="Email" required error={errors.email}>
          <input {...a11y('email')} type="email" autoComplete="email" required defaultValue={values.email} className={inputClass} />
        </Field>
        <Field name="city" label="City" required error={errors.city}>
          <input {...a11y('city')} autoComplete="address-level2" required maxLength={80} defaultValue={values.city} className={inputClass} />
        </Field>
      </div>

      <Field name="message" label="Tell us about your business" error={errors.message}>
        <textarea
          {...a11y('message')}
          rows={4}
          maxLength={3000}
          placeholder="e.g. number of chairs or outlets, services you offer, products you are interested in"
          defaultValue={values.message}
          className={cn(inputClass, 'resize-y')}
        />
      </Field>

      <button type="submit" className={buttonClass('primary', 'w-full sm:w-auto')}>
        <MessageCircle className="size-4" aria-hidden />
        Send partner enquiry on WhatsApp
      </button>
      <p className="text-xs text-muted">WhatsApp opens with your enquiry written out; press Send there to reach our team.</p>
    </form>
  )
}
