'use client'

import { AlertCircle, CheckCircle2, MessageCircle } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { buttonClass } from '@/components/ui/CMSLink'
import { cn } from '@/lib/cn'
import { type InquiryField, inquirySchema } from '@/lib/validation/inquiry'

import { lines, useWhatsAppForm } from './useWhatsAppForm'

const FIELDS: InquiryField[] = ['name', 'email', 'phone', 'businessName', 'city', 'enquiryType', 'product', 'message']
const ENQUIRY_TYPES: Record<string, string> = { product: 'Product information', other: 'Other', partnership: 'Salon partnership' }

type ProductOption = { slug: string; title: string }

export const inputClass =
  'block w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink placeholder:text-muted/70 transition-colors focus:border-plum-600 focus:ring-2 focus:ring-plum-600/20 focus:outline-none aria-invalid:border-red-600 sm:text-sm'

export function Field({
  name,
  label,
  required,
  error,
  children,
}: {
  name: string
  label: string
  required?: boolean
  error?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={`inq-${name}`} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {required ? <span className="text-plum-600"> *</span> : <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`inq-${name}-error`} className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}

/** Customer enquiry form (Contact page): opens WhatsApp with the enquiry written out. */
export function InquiryForm({ products, whatsapp }: { products: ProductOption[]; whatsapp?: string | null }) {
  const params = useSearchParams()
  const preselected = params.get('product') ?? ''
  const statusRef = useRef<HTMLDivElement>(null)
  const { state, onSubmit, errors, values, key } = useWhatsAppForm({
    fields: FIELDS,
    schema: inquirySchema,
    whatsapp,
    message: (d) =>
      [
        'Hello SELESTIN Professional, I have an enquiry.',
        lines([
          ['Name', d.name],
          ['Email', d.email],
          ['Phone', d.phone],
          ['Salon / business', d.businessName],
          ['City', d.city],
          ['Enquiry type', ENQUIRY_TYPES[d.enquiryType]],
          ['Product', products.find((p) => p.slug === d.product)?.title],
        ]),
        d.message,
      ].join('\n\n'),
  })

  useEffect(() => {
    if (state.status !== 'idle') statusRef.current?.focus()
  }, [state])

  const a11y = (name: InquiryField) => ({
    id: `inq-${name}`,
    name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `inq-${name}-error` : undefined,
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5" key={key}>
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

      <p className="text-sm text-muted">
        Salon or distributor?{' '}
        <Link href="/salon-partner" className="font-medium text-plum-600 underline underline-offset-4">
          Use the salon partner form
        </Link>
        .
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="name" label="Your name" required error={errors.name}>
          <input {...a11y('name')} autoComplete="name" required maxLength={120} defaultValue={values.name} className={inputClass} />
        </Field>
        <Field name="email" label="Email" required error={errors.email}>
          <input {...a11y('email')} type="email" autoComplete="email" required defaultValue={values.email} className={inputClass} />
        </Field>
        <Field name="phone" label="Phone" error={errors.phone}>
          <input {...a11y('phone')} type="tel" autoComplete="tel" maxLength={30} defaultValue={values.phone} className={inputClass} />
        </Field>
        <Field name="businessName" label="Salon / business name" error={errors.businessName}>
          <input {...a11y('businessName')} autoComplete="organization" maxLength={160} defaultValue={values.businessName} className={inputClass} />
        </Field>
        <Field name="city" label="City" error={errors.city}>
          <input {...a11y('city')} autoComplete="address-level2" maxLength={80} defaultValue={values.city} className={inputClass} />
        </Field>
        <Field name="enquiryType" label="Enquiry type" required error={errors.enquiryType}>
          <select {...a11y('enquiryType')} defaultValue={values.enquiryType || 'product'} className={inputClass}>
            <option value="product">Product information</option>
            <option value="other">Other</option>
          </select>
        </Field>
      </div>

      {products.length > 0 && (
        <Field name="product" label="Product" error={errors.product}>
          <select {...a11y('product')} defaultValue={values.product ?? preselected} className={inputClass}>
            <option value="">— Not about a specific product —</option>
            {products.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title}
              </option>
            ))}
          </select>
        </Field>
      )}

      <Field name="message" label="Message" required error={errors.message}>
        <textarea {...a11y('message')} rows={5} required maxLength={3000} defaultValue={values.message} className={cn(inputClass, 'resize-y')} />
      </Field>

      <button type="submit" className={buttonClass('primary', 'w-full sm:w-auto')}>
        <MessageCircle className="size-4" aria-hidden />
        Send enquiry on WhatsApp
      </button>
      <p className="text-xs text-muted">WhatsApp opens with your enquiry written out; press Send there to reach our team.</p>
    </form>
  )
}
