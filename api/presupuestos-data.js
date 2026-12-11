import { get, put } from '@vercel/blob';
import { verifySessionRequest } from './_lib/session.js';

const BLOB_PATHNAME = 'presupuestos/workspace.json';
const NO_STORE = { 'Cache-Control': 'no-store' };

export async function GET(request) {
  const session = verifySessionRequest(request);
  if (!session.authenticated) {
    return Response.json(
      { error: 'Sesión no autorizada.' },
      { status: 401, headers: NO_STORE }
    );
  }

  try {
    const result = await get(BLOB_PATHNAME, {
      access: 'private',
      useCache: false,
    });

    if (!result || result.statusCode !== 200) {
      return Response.json(
        { initialized: false, data: null },
        { status: 200, headers: NO_STORE }
      );
    }

    const data = await new Response(result.stream).json();
    return Response.json(
      { initialized: true, data },
      { status: 200, headers: NO_STORE }
    );
  } catch (err) {
    const status = err?.statusCode || err?.status;
    if (status === 404 || String(err?.name || '').includes('NotFound')) {
      return Response.json(
        { initialized: false, data: null },
        { status: 200, headers: NO_STORE }
      );
    }

    console.error('GET /api/presupuestos-data error:', err);
    return Response.json(
      { error: 'No se pudieron cargar los datos de la nube.' },
      { status: 500, headers: NO_STORE }
    );
  }
}

export async function PUT(request) {
  const session = verifySessionRequest(request);
  if (!session.authenticated) {
    return Response.json(
      { error: 'Sesión no autorizada.' },
      { status: 401, headers: NO_STORE }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    if (
      !body ||
      !Array.isArray(body.ingredients) ||
      !Array.isArray(body.quotes) ||
      typeof body.settings !== 'object'
    ) {
      return Response.json(
        { error: 'Formato de datos inválido.' },
        { status: 400, headers: NO_STORE }
      );
    }

    const updatedAt = new Date().toISOString();
    const payload = {
      version: 1,
      updatedAt,
      updatedBy: session.user,
      ingredients: body.ingredients,
      quotes: body.quotes,
      settings: body.settings,
    };

    await put(BLOB_PATHNAME, JSON.stringify(payload, null, 2), {
      access: 'private',
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: 'application/json',
    });

    return Response.json(
      { ok: true, updatedAt },
      { status: 200, headers: NO_STORE }
    );
  } catch (err) {
    console.error('PUT /api/presupuestos-data error:', err);
    return Response.json(
      { error: 'No se pudieron guardar los datos en la nube.' },
      { status: 500, headers: NO_STORE }
    );
  }
}
