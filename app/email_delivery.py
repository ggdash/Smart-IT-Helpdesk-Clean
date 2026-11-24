"""Password reset delivery for Railway (HTTPS Resend API; optional SMTP legacy fallback).

Never log a password reset token or an API credential. In production, prefer
RESEND_API_KEY (HTTPS) because Railway Free/Trial/Hobby block outbound SMTP.
"""
import hashlib
import json
import logging
import os
import smtplib
from email.message import EmailMessage
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

logger = logging.getLogger('helpdesk.mail')



def _classify_resend_rejection(exc):
    """Read the provider error privately and emit only a safe diagnostic label.

    The provider's raw response may contain personal addresses or request
    metadata, so never put the raw response into a production log.
    """
    try:
        body = exc.read(4096).decode('utf-8', errors='replace')
        try:
            payload = json.loads(body)
        except ValueError:
            # CDN / edge blocks often return HTML rather than Resend JSON.
            # Log only a fixed classification, never raw response content.
            lower = body.lower()
            if 'error code: 1010' in lower or 'error 1010' in lower:
                return 'edge_block', 'possible_cloudflare_1010'
            if '<!doctype html' in lower or '<html' in lower:
                return 'non_json_response', 'html_error_page'
            return 'non_json_response', 'empty_response' if not body.strip() else 'unclassified'
        if not isinstance(payload, dict):
            return 'unknown', 'unclassified'
        kind = str(payload.get('name') or payload.get('error') or '').strip().lower()
        if kind not in {'validation_error', 'restricted_api_key',
                        'suspended_api_key', 'invalid_permission',
                        'missing_api_key', 'email_above_quota'}:
            kind = 'unknown'
        message = str(payload.get('message') or '').lower()
        if 'only send testing emails' in message or ('testing emails' in message and 'own email' in message):
            reason = 'testing_recipient_restriction'
        elif 'domain' in message and ('not verified' in message or 'verify a domain' in message):
            reason = 'sender_domain_not_verified'
        elif 'api key' in message and ('not active' in message or 'inactive' in message):
            reason = 'api_key_inactive'
        elif 'api key' in message and 'suspend' in message:
            reason = 'api_key_suspended'
        elif 'required scopes' in message or 'permission' in message:
            reason = 'api_key_permissions'
        elif 'quota' in message or 'limit' in message:
            reason = 'account_limit'
        elif 'invalid' in message and ('key' in message or 'token' in message):
            reason = 'invalid_api_key'
        else:
            reason = 'unclassified'
        return kind, reason
    except (ValueError, UnicodeError, OSError, TypeError):
        return 'unknown', 'unclassified'

def is_email_configured() -> bool:
    return bool(os.getenv('RESEND_API_KEY', '').strip() or (os.getenv('SMTP_HOST', '').strip() and os.getenv('SMTP_FROM', '').strip()))


def send_service_email(recipient: str, subject: str, message: str, event_id: str) -> bool:
    key = os.getenv('RESEND_API_KEY', '').strip()
    if key:
        sender = os.getenv('RESEND_FROM', 'Smart IT Helpdesk <onboarding@resend.dev>').strip()
        if not sender:
            logger.warning('RESEND_FROM ცარიელია; აღდგენის წერილი არ გაიგზავნა.')
            return False
        payload = {
            'from': sender,
            'to': [recipient],
            'subject': subject,
            'text': message,
        }
        request = Request(
            'https://api.resend.com/emails',
            data=json.dumps(payload, ensure_ascii=False).encode('utf-8'),
            headers={
                'Authorization': 'Bearer ' + key,
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                # A declared app User-Agent avoids Python-urllib's default UA.
                # Some edge protections block generic Python-urllib requests.
                'User-Agent': 'SmartITHelpdesk/6.0',
                'Idempotency-Key': hashlib.sha256(event_id.encode('utf-8')).hexdigest(),
            },
            method='POST',
        )
        try:
            with urlopen(request, timeout=12) as response:
                if response.status not in (200, 201, 202):
                    logger.error('Resend ელფოსტა ვერ გაიგზავნა (HTTP %d).', response.status)
                    return False
            logger.info('Resend-მა მიიღო პაროლის აღდგენის წერილის მოთხოვნა.')
            return True
        except HTTPError as exc:
            # Logs only known-safe error categories, never email, code or API key.
            kind, reason = _classify_resend_rejection(exc)
            logger.error('Resend API-მ უარყო წერილი (HTTP %d; ტიპი=%s; მიზეზი=%s).',
                         exc.code, kind, reason)
            return False
        except (URLError, TimeoutError, OSError, ValueError):
            logger.error('Resend API-თან კავშირი ვერ შედგა (დეტალები დამალულია).')
            return False

    host = os.getenv('SMTP_HOST', '').strip()
    sender = os.getenv('SMTP_FROM', '').strip()
    if not (host and sender):
        logger.warning('ელფოსტის სერვისი არ არის კონფიგურირებული; მიუთითეთ RESEND_API_KEY.')
        return False

    msg = EmailMessage()
    msg['Subject'] = subject
    msg['From'] = sender
    msg['To'] = recipient
    msg.set_content(message)
    try:
        port = int(os.getenv('SMTP_PORT', '587'))
        smtp = smtplib.SMTP_SSL(host, port, timeout=10) if port == 465 else smtplib.SMTP(host, port, timeout=10)
        with smtp:
            if port != 465:
                smtp.starttls()
            username = os.getenv('SMTP_USERNAME', '').strip()
            password = os.getenv('SMTP_PASSWORD', '')
            if username:
                smtp.login(username, password)
            smtp.send_message(msg)
        return True
    except Exception:
        logger.error('SMTP წერილის გაგზავნა ვერ მოხერხდა (მონაცემები დამალულია).')
        return False


def send_password_reset_email(recipient: str, reset_link: str) -> bool:
    return send_service_email(recipient, 'Smart IT Helpdesk — პაროლის აღდგენა',
        'გამარჯობა!\n\nპაროლის აღსადგენად გახსენით ბმული (20 წუთის განმავლობაში):\n'
        + reset_link + '\n\nთუ აღდგენა თქვენ არ მოგითხოვიათ, უგულებელყავით წერილი.',
        'reset:' + reset_link)


def send_verification_email(recipient: str, code: str, event_id: str) -> bool:
    return send_service_email(recipient, 'Smart IT Helpdesk — ელფოსტის დადასტურება',
        'გამარჯობა!\n\nთქვენი ელფოსტის დადასტურების კოდია: ' + code +
        '\n\nკოდი მოქმედებს 15 წუთი.\nთუ ანგარიში თქვენ არ შეგიქმნიათ, უგულებელყავით წერილი.',
        'verify:' + event_id)


def send_password_reset_code_email(recipient: str, code: str, event_id: str) -> bool:
    return send_service_email(recipient, 'Smart IT Helpdesk — პაროლის აღდგენის კოდი',
        'გამარჯობა!\n\nპაროლის შეცვლის დასადასტურებელი კოდია: '+code+
        '\n\nკოდი მოქმედებს 15 წუთი.\nთუ მოთხოვნა თქვენ არ გაგიგზავნიათ, უგულებელყავით წერილი.',
        'reset-code:' + event_id)
