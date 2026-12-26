import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/session';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import { MarketPriceModel, PriceAuditLogModel } from '@/lib/db/models';
import { csvImportRequestSchema } from '@/lib/validation/schemas';
import { buildDuplicateKey, parsePriceCsv } from '@/lib/market/utils';

export async function POST(req: NextRequest) {
  const guard = await requireSession(['admin', 'editor']);
  if (!guard.ok) return guard.response;

  const body = await req.json().catch(() => null);
  const parsedReq = csvImportRequestSchema.safeParse(body);
  if (!parsedReq.success) {
    return NextResponse.json(
      { error: 'Invalid CSV import payload.', details: parsedReq.error.flatten() },
      { status: 400 }
    );
  }

  const parsedCsv = parsePriceCsv(parsedReq.data.csvText, {
    marketName: parsedReq.data.defaultMarketName,
    sourceName: parsedReq.data.defaultSourceName,
    dataStatus: parsedReq.data.defaultDataStatus,
  });

  if (parsedCsv.headerErrors.length > 0) {
    return NextResponse.json(
      {
        error: 'CSV header validation failed.',
        headerErrors: parsedCsv.headerErrors,
        headersFound: parsedCsv.headersFound,
      },
      { status: 400 }
    );
  }

  if (!isDbConfigured()) {
    return NextResponse.json(
      {
        error: 'Database is not configured. Preview validated rows locally once MONGODB_URI is set.',
        preview: {
          totalRows: parsedCsv.totalRows,
          validCount: parsedCsv.validRows.length,
          invalidCount: parsedCsv.invalidRows.length,
          duplicateInFileCount: parsedCsv.duplicateInFileCount,
          duplicateInDbCount: 0,
          invalidRows: parsedCsv.invalidRows.slice(0, 50),
        },
      },
      { status: 503 }
    );
  }

  await connectToDatabase();

  // Check existing duplicates in MongoDB
  const candidateDates = [...new Set(parsedCsv.validRows.map((r) => r.data!.tradingDate))];
  const existingDocs = candidateDates.length
    ? await MarketPriceModel.find({ tradingDate: { $in: candidateDates } })
        .select('tradingDate marketName varietySlug tableType grade dataStatus')
        .lean()
    : [];

  const existingKeys = new Set(existingDocs.map((d) => buildDuplicateKey(d)));
  const newRows = parsedCsv.validRows.filter(
    (r) => !r.duplicateKey || !existingKeys.has(r.duplicateKey)
  );
  const duplicateInDbRows = parsedCsv.validRows.filter(
    (r) => r.duplicateKey && existingKeys.has(r.duplicateKey)
  );

  if (parsedReq.data.mode === 'preview') {
    return NextResponse.json({
      mode: 'preview',
      totalRows: parsedCsv.totalRows,
      validNewCount: newRows.length,
      invalidCount: parsedCsv.invalidRows.length,
      duplicateInFileCount: parsedCsv.duplicateInFileCount,
      duplicateInDbCount: duplicateInDbRows.length,
      sampleNewRows: newRows.slice(0, 15).map((r) => r.data),
      invalidRows: parsedCsv.invalidRows.slice(0, 50).map((r) => ({
        rowNumber: r.rowNumber,
        errors: r.errors,
        isDuplicateInFile: r.isDuplicateInFile,
      })),
      duplicateInDbRows: duplicateInDbRows.slice(0, 30).map((r) => ({
        rowNumber: r.rowNumber,
        varietyName: r.data?.varietyName,
        tradingDate: r.data?.tradingDate,
        grade: r.data?.grade,
      })),
    });
  }

  // Commit mode: insert only valid, non-duplicate rows
  if (newRows.length === 0) {
    return NextResponse.json(
      {
        error: 'No new valid non-duplicate rows to import.',
        duplicateInDbCount: duplicateInDbRows.length,
        invalidCount: parsedCsv.invalidRows.length,
      },
      { status: 400 }
    );
  }

  const now = new Date();
  const docsToInsert = newRows.map((r) => ({
    ...r.data!,
    sourceType: 'csv_import' as const,
    recordedAtIst: now,
    createdBy: guard.session.userId,
    updatedBy: guard.session.userId,
  }));

  const inserted = await MarketPriceModel.insertMany(docsToInsert, { ordered: false });

  await PriceAuditLogModel.create({
    action: 'csv_import',
    actorId: guard.session.userId,
    actorEmail: guard.session.email,
    summary: `CSV import committed ${inserted.length} new record(s) (skipped ${duplicateInDbRows.length} DB duplicate(s), ${parsedCsv.invalidRows.length} invalid row(s)).`,
    newValues: {
      insertedCount: inserted.length,
      duplicateInDbCount: duplicateInDbRows.length,
      duplicateInFileCount: parsedCsv.duplicateInFileCount,
      invalidCount: parsedCsv.invalidRows.length,
      datesAffected: candidateDates,
    },
  });

  return NextResponse.json(
    {
      ok: true,
      mode: 'commit',
      insertedCount: inserted.length,
      skippedDuplicates: duplicateInDbRows.length + parsedCsv.duplicateInFileCount,
      invalidCount: parsedCsv.invalidRows.length,
    },
    { status: 201 }
  );
}
