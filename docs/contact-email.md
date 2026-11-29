# Contact delivery — private SMTP runner
New verified form submissions enter cafe_contacts with email_status=pending.
Migration 006 adds queue status; existing contacts remain not_queued and will not be emailed retroactively.
Use scripts/send_contacts.py on the private SMTP host (e.g. cPanel home outside public_html).
Python 3 standard library only. Configure a private environment file with chmod 600:
SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SMTP_HOST, SMTP_PORT (465 or 587),
SMTP_USER (newsletter@cafecomia.cc), SMTP_PASSWORD, CAFE_CONTACT_TO, CAFE_CONTACT_CC
(comma-separated), CAFE_CONTACT_SMTP_ENABLED=true. Never commit these actual values.
Run once manually, then schedule every minute (or shortest hosting-supported interval)
using cPanel Cron Jobs and the verified Python 3 path. Source the private environment
with set -a in a wrapper; do not put credentials on the cron command line.
Only pending messages are claimed atomically; concurrent runners cannot claim the same row.
A sent status means SMTP accepted all recipients, not inbox delivery. Partial, failed and
stuck sending require review before manual requeue, to avoid duplicate delivery.
Do not auto-enable newsletter or use its subscriber list for contact notifications.
Test with a synthetic contact from the production form, verify all three inboxes and Reply-To.
Unit tests: python3 -m unittest discover -s scripts -p test_send_contacts.py

The contact message uses multipart/alternative (plain text and responsive editorial HTML). The black logo is served from https://assets.cafecomia.cc/email/Logo.png on a white panel; all visitor fields are HTML-escaped. The dark outer background has a CSS gradient with a solid fallback. The SMTP host must download the updated script explicitly; GitHub/Worker builds do not update the private cPanel copy. Existing sent messages are not replayed.
