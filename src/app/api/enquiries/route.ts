import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { businessEnquirySchema } from '@/lib/validation/schemas';
import { checkRateLimit, extractClientIp, hashClientKey } from '@/lib/auth/rate-limit';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import { EnquiryModel } from '@/lib/db/models';
import { sendEnquiryNotification } from '@/lib/email/mailer';
import { getSiteSettings } from '@/lib/services/data-service';

function makeReferenceCode(): string {
  const stamp = new Date().toISOString().slice(2, 10).replaceAll('-', '');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `GM-${stamp}-${rand}`;
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const parsed = businessEnquirySchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Please review the highlighted fields.',
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // Honeypot check — silently accept bots without storing or emailing
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json(
        {
          ok: true,
          referenceCode: 'GM-RECEIVED',
          notificationSent: false,
        },
        { status: 201 }
      );
    }

    const ipHash = hashClientKey(extractClientIp(req.headers));
    const rl = await checkRateLimit({
      namespace: 'enquiry',
      identifier: ipHash,
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });

    if (!rl.allowed) {
      return NextResponse.json(
        {
          error:
            'Too many enquiries submitted from this network. Please wait a few minutes and try again.',
        },
        { status: 429 }
      );
    }

    if (!isDbConfigured()) {
      return NextResponse.json(
        {
          error:
            'Enquiry storage is not connected yet (MONGODB_URI is unset). Please configure MongoDB Atlas before accepting live enquiries.',
        },
        { status: 503 }
      );
    }

    await connectToDatabase();
    const referenceCode = makeReferenceCode();
    const now = new Date();

    await EnquiryModel.create({
      referenceCode,
      fullName: parsed.data.fullName,
      company: parsed.data.company,
      email: parsed.data.email,
      phone: parsed.data.phone,
      country: parsed.data.country,
      enquiryType: parsed.data.enquiryType,
      productOrVariety: parsed.data.productOrVariety,
      estimatedQuantity: parsed.data.estimatedQuantity,
      quantityUnit: parsed.data.quantityUnit,
      message: parsed.data.message,
      consentAccepted: true,
      consentTimestamp: now,
      status: 'new',
      internalNotes: '',
      ipHash,
    });

    const settings = await getSiteSettings();
    const emailResult = await sendEnquiryNotification({
      referenceCode,
      fullName: parsed.data.fullName,
      company: parsed.data.company,
      email: parsed.data.email,
      phone: parsed.data.phone,
      country: parsed.data.country,
      enquiryType: parsed.data.enquiryType,
      productOrVariety: parsed.data.productOrVariety,
      estimatedQuantity: parsed.data.estimatedQuantity,
      quantityUnit: parsed.data.quantityUnit,
      message: parsed.data.message,
      recipientOverride: settings.enquiryNotificationEmail,
    });

    return NextResponse.json(
      {
        ok: true,
        referenceCode,
        notificationSent: emailResult.sent,
        notificationProvider: emailResult.provider,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[api/enquiries]', err);
    return NextResponse.json(
      { error: 'Unable to submit your enquiry right now. Please try again.' },
      { status: 500 }
    );
  }
}
