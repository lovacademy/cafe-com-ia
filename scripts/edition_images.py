"""Prepare actual JPEG covers, with public HTTPS only and bounded downloads."""
import http.client
import ipaddress
import socket
import ssl
from io import BytesIO
from urllib.parse import urlsplit, urljoin, quote
from PIL import Image, ImageOps

WIDTH, HEIGHT = 1200, 675
MAX_DOWNLOAD = 8 * 1024 * 1024
Image.MAX_IMAGE_PIXELS = 25_000_000


def publication_image(item, site):
    raw = item.get('image_url')
    if not isinstance(raw, str) or not raw.strip():
        return None, None
    raw = raw.strip()
    if raw.startswith('/') and not raw.startswith('//'):
        raw = urljoin(site + '/', raw)
    if any(c.isspace() or ord(c) < 32 for c in raw) or '\\' in raw:
        return None, None
    try:
        u = urlsplit(raw)
        if u.scheme == 'https' and u.hostname and not u.username and not u.password and u.port in (None, 443):
            return raw, item.get('image_alt') or item['title']
    except ValueError:
        pass
    return None, None


def public_https_bytes(url):
    """Resolve and pin public IP addresses; validate each redirect, preserve TLS hostname."""
    context = ssl.create_default_context()
    for _ in range(5):
        u = urlsplit(url)
        if (u.scheme != 'https' or not u.hostname or u.username or u.password or
                u.port not in (None, 443) or '\\' in url or any(ord(c) < 32 for c in url)):
            raise ValueError('URL de imagem inválida')
        host = u.hostname.encode('idna').decode('ascii')
        ips = list(dict.fromkeys(row[4][0] for row in socket.getaddrinfo(host, 443, type=socket.SOCK_STREAM)))
        if not ips or any(not ipaddress.ip_address(ip).is_global for ip in ips):
            raise ValueError('Origem de imagem não pública')
        path = quote(u.path or '/', safe="/%:@!$&'()*+,;=-._~")
        if u.query:
            path += '?' + quote(u.query, safe="%/:@!$&'()*+,;=?-._~")
        response = None
        conn = None
        for ip in ips[:4]:
            conn = http.client.HTTPSConnection(host, 443, timeout=10, context=context)
            # HTTPConnection.connect calls this function; HTTPSConnection still verifies host via TLS/SNI.
            conn._create_connection = lambda addr, timeout, source_address=None, fixed=ip: socket.create_connection((fixed, 443), timeout, source_address)
            try:
                conn.request('GET', path, headers={'User-Agent': 'CafeComIA-Newsletter/2.0', 'Accept': 'image/jpeg,image/png,image/webp,image/*', 'Accept-Encoding': 'identity'})
                response = conn.getresponse()
                break
            except (OSError, http.client.HTTPException):
                conn.close()
        if response is None:
            raise OSError('Não foi possível conectar à origem da imagem')
        try:
            if response.status in (301, 302, 303, 307, 308):
                target = response.getheader('Location')
                if not target:
                    raise ValueError('Redirecionamento inválido')
                url = urljoin(url, target)
                continue
            if response.status != 200:
                raise ValueError('Origem retornou HTTP {}'.format(response.status))
            length = response.getheader('Content-Length')
            if length and int(length) > MAX_DOWNLOAD:
                raise ValueError('Imagem muito grande')
            data = response.read(MAX_DOWNLOAD + 1)
            if len(data) > MAX_DOWNLOAD:
                raise ValueError('Imagem muito grande')
            return data
        finally:
            conn.close()
    raise ValueError('Excesso de redirecionamentos')


def cover_jpeg(raw):
    """Center crop: physical 1200x675 pixels, no distortion, JPEG for email."""
    with Image.open(BytesIO(raw)) as original:
        if original.width * original.height > Image.MAX_IMAGE_PIXELS:
            raise ValueError('Imagem excede limite de pixels')
        original.load()
        im = ImageOps.exif_transpose(original)
        if im.mode in ('RGBA', 'LA') or 'transparency' in im.info:
            rgba = im.convert('RGBA')
            base = Image.new('RGB', rgba.size, 'white')
            base.paste(rgba, mask=rgba.getchannel('A'))
            im = base
        else:
            im = im.convert('RGB')
        im = ImageOps.fit(im, (WIDTH, HEIGHT), method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))
        for quality in (85, 78, 70, 62, 54, 46):
            out = BytesIO()
            im.save(out, format='JPEG', quality=quality, optimize=True)
            result = out.getvalue()
            if len(result) <= 160 * 1024:
                break
        return result


def prepare_cover(item, site):
    url, alt = publication_image(item, site)
    if not url:
        return None, None
    return cover_jpeg(public_https_bytes(url)), alt