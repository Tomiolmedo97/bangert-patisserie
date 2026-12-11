import {
  createSessionToken,
  makeClearSessionCookie,
  makeSessionCookie,
  saveStoredPassword,
  verifyCredentials,
  verifySessionRequest,
} from './_lib/session.js';

const NO_STORE = { 'Cache-Control': 'no-store' };

export async function GET(request) {
  try {
    const session = verifySessionRequest(request);
    return Response.json(session, { status: 200, headers: NO_STORE });
  } catch (err) {
    console.error('GET /api/presupuestos-auth error:', err);
    return Response.json(
      { authenticated: false, error: 'Error al verificar sesión.' },
      { status: 500, headers: NO_STORE }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const username = body?.username;
    const password = body?.password;

    if (!username || !password) {
      return Response.json(
        { ok: false, error: 'Ingresá tu usuario y contraseña.' },
        { status: 400, headers: NO_STORE }
      );
    }

    const valid = await verifyCredentials(username, password);
    if (!valid) {
      return Response.json(
        { ok: false, error: 'Usuario o contraseña incorrectos.' },
        { status: 401, headers: NO_STORE }
      );
    }

    const normalizedUser = String(username).trim().toLowerCase();
    const token = createSessionToken(normalizedUser);

    return Response.json(
      { ok: true, authenticated: true, user: normalizedUser },
      {
        status: 200,
        headers: {
          ...NO_STORE,
          'Set-Cookie': makeSessionCookie(request, token),
        },
      }
    );
  } catch (err) {
    console.error('POST /api/presupuestos-auth error:', err);
    return Response.json(
      { ok: false, error: 'Error interno al iniciar sesión.' },
      { status: 500, headers: NO_STORE }
    );
  }
}

export async function PUT(request) {
  const session = verifySessionRequest(request);
  if (!session.authenticated) {
    return Response.json(
      { ok: false, error: 'Sesión no autorizada.' },
      { status: 401, headers: NO_STORE }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    const currentPassword = String(body?.currentPassword || '');
    const newPassword = String(body?.newPassword || '');

    if (!currentPassword || !newPassword) {
      return Response.json(
        { ok: false, error: 'Completá la contraseña actual y la nueva.' },
        { status: 400, headers: NO_STORE }
      );
    }

    if (newPassword.length < 6) {
      return Response.json(
        { ok: false, error: 'La nueva contraseña debe tener al menos 6 caracteres.' },
        { status: 400, headers: NO_STORE }
      );
    }

    const validCurrent = await verifyCredentials(session.user, currentPassword);
    if (!validCurrent) {
      return Response.json(
        { ok: false, error: 'La contraseña actual es incorrecta.' },
        { status: 401, headers: NO_STORE }
      );
    }

    const { updatedAt } = await saveStoredPassword(session.user, newPassword);
    const freshToken = createSessionToken(session.user);

    return Response.json(
      { ok: true, updatedAt },
      {
        status: 200,
        headers: {
          ...NO_STORE,
          'Set-Cookie': makeSessionCookie(request, freshToken),
        },
      }
    );
  } catch (err) {
    console.error('PUT /api/presupuestos-auth error:', err);
    return Response.json(
      { ok: false, error: 'No se pudo actualizar la contraseña.' },
      { status: 500, headers: NO_STORE }
    );
  }
}

export async function DELETE(request) {
  return Response.json(
    { ok: true, authenticated: false },
    {
      status: 200,
      headers: {
        ...NO_STORE,
        'Set-Cookie': makeClearSessionCookie(request),
      },
    }
  );
}
