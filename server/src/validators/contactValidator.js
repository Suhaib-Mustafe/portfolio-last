import { z } from 'zod'
import { inquiryTypes } from '../models/Message.js'

const headerUnsafe = /[\r\n]/u

export const contactSchema = z.object({
  name: z.string({
    error: 'Please enter your full name.',
  }).trim().min(2, 'Name must be at least 2 characters.').max(100, 'Name must be 100 characters or fewer.')
    .refine((value) => value.trim().length > 0, 'Please enter your full name.')
    .refine((value) => !headerUnsafe.test(value), 'Please enter a valid name.'),
  email: z.string({
    error: 'Please enter your email address.',
  }).trim().toLowerCase().max(254, 'Email must be 254 characters or fewer.')
    .email('Please enter a valid email address.')
    .refine((value) => !headerUnsafe.test(value), 'Please enter a valid email address.'),
  inquiryType: z.enum(inquiryTypes, {
    error: 'Please select a valid inquiry type.',
  }),
  message: z.string({
    error: 'Please enter a message.',
  }).trim().min(10, 'Message must be at least 10 characters.').max(3000, 'Message must be 3000 characters or fewer.')
    .refine((value) => value.trim().length > 0, 'Please enter a message.')
    .refine((value) => !headerUnsafe.test(value.replaceAll('\n', '').replaceAll('\r', '')), 'Please enter a valid message.'),
  website: z.string().max(200).optional(),
  idempotencyKey: z.string().trim().min(1).max(128).optional(),
}).strict()
