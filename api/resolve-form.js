const SHORT_ID_PATTERN = /^[A-Za-z0-9_-]{4,128}$/;
const ALLOWED_REDIRECT_HOSTS = new Set(['forms.gle', 'docs.google.com']);

/**
 * Normalize a docs.google.com/forms URL into external and iframe-embeddable variants.
 * @param {URL} parsedUrl
 */
function buildGoogleFormUrls(parsedUrl) {
  const external = new URL(parsedUrl.toString());
  external.searchParams.delete('embedded');

  const embed = new URL(parsedUrl.toString());
  embed.searchParams.set('embedded', 'true');

  return {
    embedUrl: embed.toString(),
    externalUrl: external.toString(),
  };
}

/**
 * Resolve a forms.gle short ID server-side to its docs.google.com/forms embed URL.
 * @param {string} id
 */
export async function resolveGoogleForm(id) {
  if (!SHORT_ID_PATTERN.test(id)) {
    throw new Error('Invalid form ID');
  }

  let currentUrl = `https://forms.gle/${id}`;

  for (let hop = 0; hop < 5; hop++) {
    let response = await fetch(currentUrl, {
      method: 'HEAD',
      redirect: 'manual',
      signal: AbortSignal.timeout(8000),
    });

    if (response.status === 405) {
      response = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: AbortSignal.timeout(8000),
      });
      await response.body?.cancel();
    }

    const location = response.headers.get('location');
    if (!location) {
      break;
    }

    const nextUrl = new URL(location, currentUrl);
    if (!ALLOWED_REDIRECT_HOSTS.has(nextUrl.hostname)) {
      throw new Error('Unexpected redirect host');
    }

    currentUrl = nextUrl.toString();

    if (nextUrl.hostname === 'docs.google.com' && nextUrl.pathname.startsWith('/forms/')) {
      return buildGoogleFormUrls(nextUrl);
    }
  }

  const finalUrl = new URL(currentUrl);
  if (finalUrl.hostname === 'docs.google.com' && finalUrl.pathname.startsWith('/forms/')) {
    return buildGoogleFormUrls(finalUrl);
  }

  throw new Error('Could not resolve to a Google Form URL');
}

export default async function handler(req, res) {
  const requestUrl = new URL(req.url || '/', 'http://localhost');
  const id = requestUrl.searchParams.get('id')?.trim() ?? '';

  if (!SHORT_ID_PATTERN.test(id)) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Invalid form ID' }));
    return;
  }

  try {
    const result = await resolveGoogleForm(id);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.end(JSON.stringify(result));
  } catch (err) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Failed to resolve form URL',
      })
    );
  }
}

