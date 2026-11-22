import hashlib
import secrets
import time
from collections import defaultdict, deque
from datetime import timedelta
from fastapi import Depends, HTTPException, Request
from sqlalchemy.orm import Session as DBSession
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError, VerificationError
from .db import session_scope
from .models import Session, User, utcnow

hasher = PasswordHasher(time_cost=2, memory_cost=65536, parallelism=2)
SESSION_COOKIE = 'helpdesk_session'
RATE = defaultdict(deque)

def hash_password(password: str) -> str:
    return hasher.hash(password)

def verify_password(hash_value: str, password: str) -> bool:
    try:
        return hasher.verify(hash_value,password)
    except (VerifyMismatchError, VerificationError, ValueError):
        return False

def digest(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()

def rate_limit(request: Request, key: str, limit: int=8, window: int=60):
    ip = request.client.host if request.client else 'unknown'
    id_ = f'{ip}:{key}'
    q=RATE[id_]
    now=time.monotonic()
    while q and q[0]<now-window:
        q.popleft()
    if len(q)>=limit:
        raise HTTPException(429, 'მოთხოვნა ძალიან ხშირია. სცადეთ მოგვიანებით.')
    q.append(now)

def create_session(db:DBSession,user:User,remember:bool):
    opaque=secrets.token_urlsafe(48)
    expires = utcnow()+timedelta(days=30 if remember else 0,hours=0 if remember else 8)
    db.add(Session(id=digest(opaque),user_id=user.id,csrf=secrets.token_urlsafe(32),expires_at=expires))
    db.commit()
    return opaque,expires

def current_user(request:Request, db: DBSession = Depends(session_scope)) -> User:
    token = request.cookies.get(SESSION_COOKIE)
    if not token:
        raise HTTPException(401,'გთხოვთ, შეხვიდეთ სისტემაში.')
    session=db.get(Session,digest(token))
    if not session or session.expires_at.replace(tzinfo=None) < utcnow().replace(tzinfo=None):
        if session:
            db.delete(session)
            db.commit()
        raise HTTPException(401,'სესია დასრულდა. ხელახლა შედით.')
    user=db.get(User,session.user_id)
    if not user or not user.is_active:
        raise HTTPException(401,'ანგარიში მიუწვდომელია.')
    request.state.session=session
    return user

def csrf_check(request:Request,user: User=Depends(current_user)) -> User:
    token=request.headers.get('X-CSRF-Token','')
    if not token or not secrets.compare_digest(token,request.state.session.csrf):
        raise HTTPException(403,'უსაფრთხოების ტოკენი არასწორია. განაახლეთ გვერდი.')
    return user

def admin(user: User=Depends(csrf_check)) -> User:
    if user.role!='ADMIN':
        raise HTTPException(403,'ამ მოქმედების უფლება არ გაქვთ.')
    return user

def staff(user: User=Depends(csrf_check)) -> User:
    if user.role not in ('ADMIN','AGENT'):
        raise HTTPException(403,'ამ მოქმედების უფლება არ გაქვთ.')
    return user

def admin_read(user: User=Depends(current_user)) -> User:
    if user.role!='ADMIN':
        raise HTTPException(403,'ამ გვერდზე წვდომა შეზღუდულია.')
    return user

def staff_read(user: User=Depends(current_user)) -> User:
    if user.role not in ('ADMIN','AGENT'):
        raise HTTPException(403,'ამ გვერდზე წვდომა შეზღუდულია.')
    return user


# Product policy: at least 12 characters plus a capital, a digit and a symbol.
# NIST SP 800-63B-4 itself recommends length + compromised-password checks,
# and explicitly discourages mandatory character classes. This is a requested
# organization-specific policy, not an attribution to NIST.
def validate_new_password(password: str) -> None:
    if not (12 <= len(password) <= 128):
        raise HTTPException(422, 'პაროლი უნდა შეიცავდეს 12-დან 128-მდე სიმბოლოს.')
    if not any(char.isupper() for char in password):
        raise HTTPException(422, 'პაროლი უნდა შეიცავდეს მინიმუმ ერთ დიდ ასოს.')
    if not any(char.isdigit() for char in password):
        raise HTTPException(422, 'პაროლი უნდა შეიცავდეს მინიმუმ ერთ ციფრს.')
    import unicodedata
    if not any(unicodedata.category(char).startswith(('P','S')) for char in password):
        raise HTTPException(422, 'პაროლი უნდა შეიცავდეს მინიმუმ ერთ სპეციალურ სიმბოლოს (!@#₾...).')
