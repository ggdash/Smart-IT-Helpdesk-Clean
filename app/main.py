"""Smart IT Helpdesk: fully local server and database-backed HTTP API."""
from contextlib import asynccontextmanager
from datetime import timedelta
import json
import logging
import os
import secrets
from pathlib import Path
from typing import Literal
from fastapi import Depends, FastAPI, File, HTTPException, Request, Response, UploadFile
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session as DBSession
from .db import Base, ROOT, UPLOAD_ROOT, engine, SessionLocal, session_scope
from .models import (AIMessage, Article, Attachment, AuditLog, Category, Conversation,
    Notification, PasswordReset, PasswordResetCode, EmailVerification, GoogleIdentity, Session, Ticket, TicketMessage, User, utcnow)
from .security import (SESSION_COOKIE, admin, admin_read, create_session, csrf_check,
    current_user, digest, hash_password, rate_limit, staff, staff_read, verify_password, validate_new_password)
from .seed import seed
from . import ai
from .email_delivery import send_password_reset_email, send_password_reset_code_email, send_verification_email, is_email_configured

logger = logging.getLogger('helpdesk')
@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed(db)
    yield

app = FastAPI(title='Smart IT Helpdesk',docs_url=None,redoc_url=None,lifespan=lifespan)
app.mount('/static',StaticFiles(directory=str(ROOT/'app'/'static')),name='static')

@app.middleware('http')
async def security_headers(request: Request, call_next):
    if request.method not in ('GET','HEAD','OPTIONS'):
        origin = request.headers.get('origin')
        is_cloud = os.getenv('APP_ENV', 'local').lower() == 'production'
        public_base = os.getenv('PUBLIC_BASE_URL', '').strip().rstrip('/')
        hostname = request.url.hostname
        allowed_origins = ({public_base} if public_base else set()) if is_cloud else {
            f'http://{hostname}:3000', 'http://localhost:3000', 'http://127.0.0.1:3000'
        }
        if origin and origin.rstrip('/') not in allowed_origins:
            return Response('მოთხოვნის წყარო დაუშვებელია.',status_code=403)
    response = await call_next(request)
    response.headers['X-Content-Type-Options']='nosniff'
    response.headers['X-Frame-Options']='DENY'
    response.headers['Referrer-Policy']='no-referrer'
    response.headers['Cache-Control']='no-store'
    response.headers['Content-Security-Policy']="default-src 'self'; img-src 'self' data: https://lh3.googleusercontent.com; media-src 'self' blob:; connect-src 'self' https://accounts.google.com; script-src 'self' https://accounts.google.com; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; font-src 'self' https://cdn.jsdelivr.net data:; frame-src https://accounts.google.com; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
    return response

@app.get('/')
def index():
    return FileResponse(ROOT/'app'/'static'/'index.html')

@app.get('/api/config')
def config(db:DBSession=Depends(session_scope)):
    return {'ai_enabled':ai.available(),'admin_exists':db.scalar(select(User.id).where(User.role=='ADMIN')) is not None,'locale':'ka-GE','local_only':os.getenv('APP_ENV', 'local').lower() != 'production','google_client_id':os.getenv('GOOGLE_CLIENT_ID',''),'email_verification_required':os.getenv('APP_ENV','local').lower()=='production'}

class Credentials(BaseModel):
    email:str=Field(min_length=5,max_length=255)
    password:str=Field(min_length=1,max_length=128)
    remember:bool=False
class Registration(BaseModel):
    first_name:str=Field(min_length=2,max_length=80)
    last_name:str=Field(min_length=2,max_length=80)
    email:str=Field(min_length=5,max_length=255)
    password:str=Field(min_length=12,max_length=128)
    department:str=Field(default='ზოგადი',max_length=100)
class UserInput(Registration):
    role: Literal['USER','AGENT','ADMIN']='USER'
class UserUpdate(BaseModel):
    first_name:str=Field(min_length=2,max_length=80)
    last_name:str=Field(min_length=2,max_length=80)
    department:str=Field(max_length=100)
    role: Literal['USER','AGENT','ADMIN']
    is_active:bool
class ProfileInput(BaseModel):
    first_name:str=Field(min_length=2,max_length=80)
    last_name:str=Field(min_length=2,max_length=80)
    department:str=Field(max_length=100)
class ChangePassword(BaseModel):
    old_password:str
    new_password:str=Field(min_length=12,max_length=128)
class ResetRequest(BaseModel):
    email:str
class ResetCodeComplete(BaseModel):
    email: str
    code: str=Field(min_length=6,max_length=6,pattern=r'^\d{6}$')
    new_password: str=Field(min_length=12,max_length=128)
class ResetComplete(BaseModel):
    token:str
    new_password:str=Field(min_length=12,max_length=128)
class VerificationRequest(BaseModel):
    email:str
    code:str=Field(min_length=6,max_length=6,pattern=r'^\d{6}$')
class VerificationResend(BaseModel):
    email:str
class GoogleCredentials(BaseModel):
    credential:str=Field(min_length=50,max_length=12000)
class ArticleInput(BaseModel):
    category_id:str
    title:str=Field(min_length=4,max_length=180)
    summary:str=Field(default='',max_length=5000)
    causes:list[str]=Field(default_factory=list,max_length=20)
    steps:list[str]=Field(min_length=1,max_length=25)
    verify:str=Field(default='',max_length=3000)
    escalate:str=Field(default='',max_length=3000)
class CategoryInput(BaseModel):
    name:str=Field(min_length=3,max_length=120)
    description:str=Field(default='',max_length=300)
    icon:str=Field(default='folder',max_length=40)
class TicketInput(BaseModel):
    title:str=Field(min_length=5,max_length=200)
    description:str=Field(min_length=10,max_length=6000)
    category_id:str|None=None
    priority: Literal['LOW','NORMAL','HIGH','URGENT']='NORMAL'
class TicketUpdate(BaseModel):
    status:Literal['OPEN','IN_PROGRESS','WAITING','RESOLVED','CLOSED']
    priority:Literal['LOW','NORMAL','HIGH','URGENT']
    assigned_to:str|None=None
class MessageInput(BaseModel):
    body:str=Field(min_length=1,max_length=4000)
class ChatInput(BaseModel):
    message:str=Field(min_length=2,max_length=2200)
    conversation_id:str|None=None

def ensure_email(email):
    result=email.strip().lower()
    if len(result)>255 or result.count('@')!=1 or '.' not in result.partition('@')[2] or ' ' in result:
        raise HTTPException(422,'მიუთითეთ სწორი ელფოსტის მისამართი.')
    return result

def as_user(u):
    return {'id':u.id,'first_name':u.first_name,'last_name':u.last_name,'email':u.email,
            'role':u.role,'department':u.department,'is_active':u.is_active,
            'created_at':u.created_at,'last_login':u.last_login,
            'avatar_url':f'/api/profile/avatar/{u.id}' if u.avatar_file else None}

def as_article(a):
    return {'id':a.id,'category_id':a.category_id,'category':a.category.name,
            'title':a.title,'summary':a.summary,'causes':a.causes,'steps':a.steps,
            'verify':a.verify,'escalate':a.escalate,'updated_at':a.updated_at}

def as_ticket(t):
    return {'id':t.id,'code':t.code,'title':t.title,'description':t.description,
            'category_id':t.category_id,'category':t.category.name if t.category else 'სხვა',
            'status':t.status,'priority':t.priority,'created_at':t.created_at,'updated_at':t.updated_at,
            'owner_id':t.owner_id,'owner_name':t.owner.first_name+' '+t.owner.last_name,
            'assigned_to':t.assigned_to,'assignee_name':(t.assignee.first_name+' '+t.assignee.last_name) if t.assignee else None}

def audit(db,actor,action,detail=''):
    db.add(AuditLog(actor_id=actor.id if actor else None,action=action,detail=detail[:500]))

def notify(db,user_id,text):
    db.add(Notification(user_id=user_id,text=text[:500]))

def set_cookie(response,token,remember):
    response.set_cookie(SESSION_COOKIE,token,httponly=True,secure=os.getenv('APP_ENV','local').lower()=='production',samesite='lax',path='/',max_age=(30*86400 if remember else None))

def verification_required() -> bool:
    return os.getenv('APP_ENV','local').lower() == 'production'


def new_email_code(db: DBSession, user: User) -> tuple[str, str]:
    # Never persist a plaintext verification code.
    for old in db.scalars(select(EmailVerification).where(EmailVerification.user_id==user.id, EmailVerification.used_at==None)).all():
        db.delete(old)
    code=f'{secrets.randbelow(1000000):06d}'
    challenge=EmailVerification(user_id=user.id,code_hash=hash_password(code),
        expires_at=utcnow()+timedelta(minutes=15))
    db.add(challenge)
    db.flush()
    return code, challenge.id


@app.post('/api/auth/register')
def register(inp:Registration,request:Request,response:Response,db:DBSession=Depends(session_scope)):
    rate_limit(request,'register',5,600)
    validate_new_password(inp.password)
    email=ensure_email(inp.email)
    if db.scalar(select(User.id).where(User.email==email)):
        raise HTTPException(409,'ეს ელფოსტა უკვე რეგისტრირებულია.')
    must_verify=verification_required()
    if must_verify and not is_email_configured():
        raise HTTPException(503,'ელფოსტის დადასტურება ჯერ არ არის გამართული. ადმინისტრატორმა უნდა დააკავშიროს Resend API.')
    user=User(first_name=inp.first_name.strip(),last_name=inp.last_name.strip(),email=email,
        password_hash=hash_password(inp.password),role='USER',department=inp.department.strip() or 'ზოგადი',is_active=not must_verify)
    db.add(user)
    db.flush()
    if must_verify:
        code, event_id=new_email_code(db,user)
        if not send_verification_email(email,code,event_id):
            db.rollback()
            raise HTTPException(502,'დადასტურების კოდი ვერ გაიგზავნა. გადაამოწმეთ ელფოსტის სერვისის კონფიგურაცია.')
    audit(db,user,'რეგისტრაცია','ახალი მომხმარებელი — '+('დადასტურების მოლოდინში' if must_verify else 'აქტიური'))
    db.commit()
    if must_verify:
        return {'verification_required':True,'message':'დადასტურების 6-ნიშნა კოდი გამოგზავნილია თქვენს ელფოსტაზე. შეიყვანეთ იგი ანგარიშის გასააქტიურებლად.'}
    token,_=create_session(db,user,False)
    set_cookie(response,token,False)
    return {'user':as_user(user),'verification_required':False}


@app.post('/api/auth/verify-email')
def verify_email(inp:VerificationRequest,request:Request,response:Response,db:DBSession=Depends(session_scope)):
    rate_limit(request,'verify-email',10,600)
    email=ensure_email(inp.email)
    user=db.scalar(select(User).where(User.email==email))
    if not user or user.is_active:
        raise HTTPException(400,'დადასტურების კოდი არასწორია ან ანგარიშის გააქტიურება აღარ არის საჭირო.')
    challenge=db.scalar(select(EmailVerification).where(EmailVerification.user_id==user.id,EmailVerification.used_at==None).order_by(EmailVerification.expires_at.desc()))
    if not challenge or challenge.expires_at.replace(tzinfo=None)<utcnow().replace(tzinfo=None):
        raise HTTPException(400,'კოდის ვადა ამოიწურა. მოითხოვეთ ახალი კოდი.')
    if challenge.attempts>=5:
        raise HTTPException(429,'კოდის შეყვანის მცდელობების ლიმიტი ამოიწურა. მოითხოვეთ ახალი კოდი.')
    challenge.attempts+=1
    if not verify_password(challenge.code_hash,inp.code):
        db.commit()
        raise HTTPException(400,'დადასტურების კოდი არასწორია.')
    challenge.used_at=utcnow()
    user.is_active=True
    audit(db,user,'ელფოსტის დადასტურება')
    db.commit()
    token,_=create_session(db,user,False)
    set_cookie(response,token,False)
    return {'user':as_user(user),'message':'ელფოსტა დადასტურებულია.'}


@app.post('/api/auth/resend-verification')
def resend_verification(inp:VerificationResend,request:Request,db:DBSession=Depends(session_scope)):
    rate_limit(request,'resend-verification',3,600)
    email=ensure_email(inp.email)
    user=db.scalar(select(User).where(User.email==email,User.is_active==False))
    # Do not allow reactivation of accounts disabled by admins.
    pending=(db.scalar(select(EmailVerification.id).where(EmailVerification.user_id==user.id)) if user else None)
    if user and pending and is_email_configured():
        code,event_id=new_email_code(db,user)
        if not send_verification_email(email,code,event_id):
            db.rollback()
            raise HTTPException(502,'კოდის გაგზავნა ვერ მოხერხდა. სცადეთ მოგვიანებით.')
        db.commit()
    return {'message':'თუ ელფოსტა ელოდება დადასტურებას, ახალი კოდი გაიგზავნება.'}


def verify_google_id_token(credential: str, client_id: str) -> dict:
    # Google-signed ID token must be verified server-side for signature, aud,
    # issuer, exp. Client code is not trusted with establishing identity.
    from google.oauth2 import id_token
    from google.auth.transport import requests as google_requests
    claims=id_token.verify_oauth2_token(credential,google_requests.Request(),client_id)
    if claims.get('iss') not in ('https://accounts.google.com','accounts.google.com'):
        raise ValueError('Invalid issuer')
    if claims.get('email_verified') is not True or not claims.get('sub') or not claims.get('email'):
        raise ValueError('Email is not verified')
    return claims


@app.post('/api/auth/google')
def login_google(inp:GoogleCredentials,request:Request,response:Response,db:DBSession=Depends(session_scope)):
    rate_limit(request,'google',10,600)
    client_id=os.getenv('GOOGLE_CLIENT_ID','').strip()
    if not client_id:
        raise HTTPException(503,'Google-ით შესვლა ჯერ არ არის კონფიგურირებული.')
    try:
        claims=verify_google_id_token(inp.credential,client_id)
    except Exception:
        raise HTTPException(401,'Google ანგარიშის დადასტურება ვერ მოხერხდა.')
    email=ensure_email(claims['email'])
    subject=str(claims['sub'])
    identity=db.get(GoogleIdentity,subject)
    user=db.get(User,identity.user_id) if identity else db.scalar(select(User).where(User.email==email))
    if user and user.role!='USER' and not identity:
        raise HTTPException(403,'ადმინისტრატორისა და IT სპეციალისტის ანგარიშისთვის გამოიყენეთ ელფოსტა და პაროლი.')
    if user and not user.is_active:
        pending=db.scalar(select(EmailVerification).where(EmailVerification.user_id==user.id,EmailVerification.used_at==None))
        if not pending or pending.expires_at.replace(tzinfo=None)<utcnow().replace(tzinfo=None):
            raise HTTPException(403,'ეს ანგარიში დაბლოკილია.')
        user.is_active=True
        pending.used_at=utcnow()
    if not user:
        # Google-created accounts get an unusable random local password.
        user=User(first_name=str(claims.get('given_name') or 'მომხმარებელი')[:80],
                  last_name=str(claims.get('family_name') or 'Google')[:80],
                  email=email,password_hash=hash_password(secrets.token_urlsafe(64)),role='USER',department='ზოგადი')
        db.add(user)
        db.flush()
    if not identity:
        linked=db.scalar(select(GoogleIdentity).where(GoogleIdentity.user_id==user.id))
        if linked:
            raise HTTPException(403,'ეს მომხმარებელი უკვე დაკავშირებულია სხვა Google ანგარიშთან.')
        db.add(GoogleIdentity(google_sub=subject,user_id=user.id))
    elif identity.user_id!=user.id:
        raise HTTPException(403,'Google ანგარიში უკვე დაკავშირებულია სხვა მომხმარებელთან.')
    if not user.is_active:raise HTTPException(403,'ანგარიში დაბლოკილია.')
    user.last_login=utcnow()
    audit(db,user,'Google-ით შესვლა')
    db.commit()
    token,_=create_session(db,user,False)
    set_cookie(response,token,False)
    return {'user':as_user(user)}


@app.post('/api/auth/login')
def login(inp:Credentials,request:Request,response:Response,db:DBSession=Depends(session_scope)):
    rate_limit(request,'login',10,300)
    email=ensure_email(inp.email)
    user=db.scalar(select(User).where(User.email==email))
    if not user or not verify_password(user.password_hash,inp.password):
        raise HTTPException(401,'ელფოსტა ან პაროლი არასწორია.')
    if not user.is_active:
        raise HTTPException(403,'ანგარიში დროებით დაბლოკილია.')
    user.last_login=utcnow()
    audit(db,user,'სისტემაში შესვლა','წარმატებული ავტორიზაცია')
    db.commit()
    token,_=create_session(db,user,inp.remember)
    set_cookie(response,token,inp.remember)
    return {'user':as_user(user)}

@app.get('/api/auth/me')
def me(request:Request,user:User=Depends(current_user)):
    return {'user':as_user(user),'csrf':request.state.session.csrf}

@app.post('/api/auth/logout')
def logout(request:Request,response:Response,user:User=Depends(csrf_check),db:DBSession=Depends(session_scope)):
    db.delete(db.get(Session,request.state.session.id))
    db.commit()
    response.delete_cookie(SESSION_COOKIE,path='/')
    return {'ok':True}

@app.post('/api/auth/forgot')
def forgot(inp:ResetRequest,request:Request,db:DBSession=Depends(session_scope)):
    rate_limit(request,'forgot',3,600)
    email=ensure_email(inp.email)
    production=verification_required()
    if production and not is_email_configured():
        raise HTTPException(503,'ელფოსტის სერვისი ჯერ არ არის გამართული. ადმინისტრატორმა უნდა დააკავშიროს Resend API.')
    user=db.scalar(select(User).where(User.email==email,User.is_active==True))
    if user:
        if production:
            for old in db.scalars(select(PasswordResetCode).where(PasswordResetCode.user_id==user.id,PasswordResetCode.used_at==None)).all():
                db.delete(old)
            code=f'{secrets.randbelow(1000000):06d}'
            challenge=PasswordResetCode(user_id=user.id,code_hash=hash_password(code),expires_at=utcnow()+timedelta(minutes=15))
            db.add(challenge)
            db.flush()
            if not send_password_reset_code_email(email,code,challenge.id):
                db.rollback()
                logger.error('პაროლის აღდგენის კოდი ვერ გაიგზავნა (კოდი ლოგში არ ჩანს).')
                # Avoid confirming whether this email belongs to a registered user.
                return {'message':'თუ ანგარიში არსებობს, პაროლის აღდგენის კოდი გაიგზავნება ელფოსტაზე.', 'code_mode':True}
            db.commit()
        else:
            token=secrets.token_urlsafe(36)
            db.add(PasswordReset(id=digest(token),user_id=user.id,expires_at=utcnow()+timedelta(minutes=20)))
            db.commit()
            logger.warning('ლოკალური პაროლის აღდგენის ბმული: http://127.0.0.1:3000/#/reset?token=%s',token)
    return {'message':'თუ ანგარიში არსებობს, პაროლის აღდგენის კოდი გაიგზავნება ელფოსტაზე.' if production else 'ლოკალური აღდგენის ბმული ჩაიწერა კონსოლში.', 'code_mode':production}


@app.post('/api/auth/reset-with-code')
def reset_with_code(inp:ResetCodeComplete,request:Request,db:DBSession=Depends(session_scope)):
    rate_limit(request,'reset-code',8,600)
    validate_new_password(inp.new_password)
    email=ensure_email(inp.email)
    user=db.scalar(select(User).where(User.email==email,User.is_active==True))
    challenge=(db.scalar(select(PasswordResetCode).where(PasswordResetCode.user_id==user.id,PasswordResetCode.used_at==None).order_by(PasswordResetCode.expires_at.desc())) if user else None)
    if not challenge or challenge.expires_at.replace(tzinfo=None)<utcnow().replace(tzinfo=None):
        raise HTTPException(400,'აღდგენის კოდი არასწორია ან ვადა ამოიწურა.')
    if challenge.attempts>=5:
        raise HTTPException(429,'კოდის შეყვანის მცდელობები ამოიწურა. მოითხოვეთ ახალი კოდი.')
    challenge.attempts+=1
    if not verify_password(challenge.code_hash,inp.code):
        db.commit()
        raise HTTPException(400,'აღდგენის კოდი არასწორია.')
    user.password_hash=hash_password(inp.new_password)
    challenge.used_at=utcnow()
    for session in db.scalars(select(Session).where(Session.user_id==user.id)).all():
        db.delete(session)
    audit(db,user,'პაროლის აღდგენა — ელფოსტის კოდი')
    db.commit()
    return {'message':'პაროლი შეიცვალა. ახლა შედით ახალი პაროლით.'}

@app.post('/api/auth/reset')
def reset(inp:ResetComplete,request:Request,db:DBSession=Depends(session_scope)):
    rate_limit(request,'reset',5,600)
    rec=db.get(PasswordReset,digest(inp.token))
    if not rec or rec.used_at or rec.expires_at.replace(tzinfo=None)<utcnow().replace(tzinfo=None):
        raise HTTPException(400,'აღდგენის ბმული არასწორია ან ვადა გაუვიდა.')
    user=db.get(User,rec.user_id)
    if not user or not user.is_active:raise HTTPException(403,'ანგარიში მიუწვდომელია.')
    validate_new_password(inp.new_password)
    user.password_hash=hash_password(inp.new_password)
    rec.used_at=utcnow()
    for s in db.scalars(select(Session).where(Session.user_id==user.id)).all():db.delete(s)
    audit(db,user,'პაროლის აღდგენა')
    db.commit()
    return {'message':'პაროლი განახლდა. ახლა შედით ახალი პაროლით.'}

@app.put('/api/profile')
def update_profile(inp:ProfileInput,user:User=Depends(csrf_check),db:DBSession=Depends(session_scope)):
    user=db.get(User,user.id)
    user.first_name=inp.first_name.strip();user.last_name=inp.last_name.strip();user.department=inp.department.strip()
    db.commit()
    return {'user':as_user(user)}

@app.post('/api/profile/avatar')
async def upload_avatar(file:UploadFile=File(...),user:User=Depends(csrf_check),db:DBSession=Depends(session_scope)):
    mime=(file.content_type or '').lower()
    if mime not in ('image/png','image/jpeg'):
        raise HTTPException(415,'პროფილის სურათი უნდა იყოს PNG ან JPG.')
    content=await file.read(2*1024*1024+1)
    if len(content)>2*1024*1024:
        raise HTTPException(413,'სურათის ზომა არ უნდა აღემატებოდეს 2 მბ-ს.')
    if mime=='image/png' and not content.startswith(b'\x89PNG\r\n\x1a\n'):
        raise HTTPException(415,'არასწორი PNG ფაილი.')
    if mime=='image/jpeg' and not content.startswith(b'\xff\xd8\xff'):
        raise HTTPException(415,'არასწორი JPG ფაილი.')
    path=secrets.token_hex(18)+('.png' if mime=='image/png' else '.jpg')
    (UPLOAD_ROOT/path).write_bytes(content)
    u=db.get(User,user.id)
    prev=u.avatar_file
    u.avatar_file=path
    audit(db,user,'პროფილის სურათის შეცვლა')
    db.commit()
    if prev:
        (UPLOAD_ROOT/prev).unlink(missing_ok=True)
    return {'user':as_user(u)}

@app.get('/api/profile/avatar/{user_id}')
def avatar(user_id:str,user:User=Depends(current_user),db:DBSession=Depends(session_scope)):
    target=db.get(User,user_id)
    if not target or not target.avatar_file:
        raise HTTPException(404,'სურათი არ არსებობს.')
    file=UPLOAD_ROOT/target.avatar_file
    return FileResponse(file,media_type='image/png' if file.suffix=='.png' else 'image/jpeg',headers={'Cache-Control':'no-cache'})

@app.put('/api/profile/password')
def update_password(inp:ChangePassword,user:User=Depends(csrf_check),db:DBSession=Depends(session_scope)):
    user=db.get(User,user.id)
    if not verify_password(user.password_hash,inp.old_password):raise HTTPException(400,'მიმდინარე პაროლი არასწორია.')
    validate_new_password(inp.new_password)
    user.password_hash=hash_password(inp.new_password)
    db.commit()
    return {'message':'პაროლი შეიცვალა.'}

@app.get('/api/stats')
def stats(user:User=Depends(current_user),db:DBSession=Depends(session_scope)):
    tickets=select(Ticket)
    if user.role=='USER':tickets=tickets.where(Ticket.owner_id==user.id)
    values=db.scalars(tickets).all()
    ongoing={'OPEN','IN_PROGRESS','WAITING'}
    own_active=[t for t in values if t.assigned_to==user.id and t.status in ongoing]
    queue=[t for t in values if t.assigned_to is None and t.status in ongoing]
    return {'my_assigned':len(own_active) if user.role=='AGENT' else None,
            'unassigned_open':len(queue) if user.role=='AGENT' else None,
            'waiting_for_user':sum(t.status=='WAITING' for t in own_active) if user.role=='AGENT' else None,
            'my_latest':[as_ticket(t) for t in sorted(own_active,key=lambda t:t.updated_at,reverse=True)[:5]] if user.role=='AGENT' else [],
            'total_tickets':len(values),'open_tickets':sum(t.status=='OPEN' for t in values),
            'in_progress':sum(t.status in ('IN_PROGRESS','WAITING') for t in values),
            'resolved':sum(t.status in ('RESOLVED','CLOSED') for t in values),
            'total_users':db.scalar(select(func.count(User.id))) if user.role=='ADMIN' else None,
            'active_agents':db.scalar(select(func.count(User.id)).where(User.role=='AGENT',User.is_active==True)) if user.role=='ADMIN' else None,
            'active_users':db.scalar(select(func.count(User.id)).where(User.is_active==True)) if user.role=='ADMIN' else None,
            'ai_conversations':db.scalar(select(func.count(Conversation.id))) if user.role=='ADMIN' else None,
            'knowledge_articles':db.scalar(select(func.count(Article.id))) or 0,
            'latest': [as_ticket(t) for t in sorted(values,key=lambda x:x.created_at,reverse=True)[:5]],
            'statuses':[{ 'status':s,'count':sum(t.status==s for t in values)} for s in ('OPEN','IN_PROGRESS','WAITING','RESOLVED','CLOSED')]}

@app.get('/api/users')
def users(query:str='',user:User=Depends(admin_read),db:DBSession=Depends(session_scope)):
    stmt=select(User)
    if query:
        like=f'%{query[:100]}%'
        stmt=stmt.where(or_(User.first_name.ilike(like),User.last_name.ilike(like),User.email.ilike(like)))
    items=db.scalars(stmt.order_by(User.created_at.desc()).limit(300)).all()
    return {'items':[as_user(u) for u in items]}

@app.get('/api/agents')
def agents(user:User=Depends(staff_read),db:DBSession=Depends(session_scope)):
    return {'items':[as_user(u) for u in db.scalars(select(User).where(User.role.in_(['AGENT','ADMIN']),User.is_active==True)).all()]}

@app.post('/api/users')
def add_user(inp:UserInput,user:User=Depends(admin),db:DBSession=Depends(session_scope)):
    email=ensure_email(inp.email)
    if db.scalar(select(User.id).where(User.email==email)):
        raise HTTPException(409,'ეს ელფოსტა უკვე გამოყენებულია.')
    validate_new_password(inp.password)
    created=User(first_name=inp.first_name.strip(),last_name=inp.last_name.strip(),email=email,
        password_hash=hash_password(inp.password),role=inp.role,department=inp.department.strip() or 'ზოგადი')
    db.add(created);db.flush()
    audit(db,user,'მომხმარებლის დამატება',email)
    db.commit()
    return {'user':as_user(created)}

@app.put('/api/users/{user_id}')
def edit_user(user_id:str,inp:UserUpdate,user:User=Depends(admin),db:DBSession=Depends(session_scope)):
    target=db.get(User,user_id)
    if not target:raise HTTPException(404,'მომხმარებელი ვერ მოიძებნა.')
    if target.id==user.id and (inp.role!='ADMIN' or not inp.is_active):
        raise HTTPException(400,'საკუთარ თავს ადმინისტრატორის უფლებას ვერ ჩამოართმევთ და ვერ დაბლოკავთ.')
    if target.role=='ADMIN' and (inp.role!='ADMIN' or not inp.is_active):
        remaining=db.scalar(select(func.count(User.id)).where(User.role=='ADMIN',User.is_active==True))
        if remaining<=1: raise HTTPException(400,'ბოლო აქტიური ადმინისტრატორის გათიშვა დაუშვებელია.')
    target.first_name=inp.first_name.strip();target.last_name=inp.last_name.strip()
    target.department=inp.department.strip();target.role=inp.role;target.is_active=inp.is_active
    if not target.is_active:
        for sess in db.scalars(select(Session).where(Session.user_id==target.id)).all():db.delete(sess)
    audit(db,user,'მომხმარებლის ცვლილება',target.email)
    db.commit()
    return {'user':as_user(target)}

@app.get('/api/categories')
def categories(user:User=Depends(current_user),db:DBSession=Depends(session_scope)):
    cats=db.scalars(select(Category).order_by(Category.name)).all()
    return {'items':[{'id':c.id,'name':c.name,'description':c.description,'icon':c.icon,
        'count':db.scalar(select(func.count(Article.id)).where(Article.category_id==c.id))} for c in cats]}

@app.post('/api/categories')
def create_category(inp:CategoryInput,user:User=Depends(admin),db:DBSession=Depends(session_scope)):
    if db.scalar(select(Category.id).where(Category.name==inp.name.strip())):raise HTTPException(409,'კატეგორია უკვე არსებობს.')
    c=Category(name=inp.name.strip(),description=inp.description.strip(),icon=inp.icon)
    db.add(c);audit(db,user,'კატეგორიის დამატება',inp.name);db.commit()
    return {'id':c.id}

@app.get('/api/articles')
def articles(query:str='',category_id:str='',user:User=Depends(current_user),db:DBSession=Depends(session_scope)):
    stmt=select(Article)
    if category_id:stmt=stmt.where(Article.category_id==category_id)
    if query:
        like=f'%{query[:100]}%'
        stmt=stmt.where(or_(Article.title.ilike(like),Article.summary.ilike(like)))
    rows=db.scalars(stmt.order_by(Article.title).limit(300)).all()
    return {'items':[as_article(a) for a in rows]}

@app.post('/api/articles')
def add_article(inp:ArticleInput,user:User=Depends(admin),db:DBSession=Depends(session_scope)):
    if not db.get(Category,inp.category_id):raise HTTPException(404,'კატეგორია ვერ მოიძებნა.')
    item=Article(**inp.model_dump())
    db.add(item);audit(db,user,'სტატიის დამატება',inp.title);db.commit();db.refresh(item)
    return {'article':as_article(item)}

@app.put('/api/articles/{article_id}')
def update_article(article_id:str,inp:ArticleInput,user:User=Depends(admin),db:DBSession=Depends(session_scope)):
    a=db.get(Article,article_id)
    if not a:raise HTTPException(404,'სტატია ვერ მოიძებნა.')
    if not db.get(Category,inp.category_id):raise HTTPException(404,'კატეგორია ვერ მოიძებნა.')
    for key,val in inp.model_dump().items():setattr(a,key,val)
    audit(db,user,'სტატიის განახლება',a.title);db.commit();db.refresh(a)
    return {'article':as_article(a)}

@app.delete('/api/articles/{article_id}')
def delete_article(article_id:str,user:User=Depends(admin),db:DBSession=Depends(session_scope)):
    a=db.get(Article,article_id)
    if not a:raise HTTPException(404,'სტატია ვერ მოიძებნა.')
    audit(db,user,'სტატიის წაშლა',a.title);db.delete(a);db.commit()
    return {'ok':True}

@app.get('/api/tickets')
def tickets(status:str='',scope:str='',user:User=Depends(current_user),db:DBSession=Depends(session_scope)):
    stmt=select(Ticket)
    if scope not in ('','mine','queue'):
        raise HTTPException(422,'მოთხოვნების ფილტრი არასწორია.')
    if user.role=='USER':
        if scope:raise HTTPException(403,'ამ ფილტრის გამოყენების უფლება არ გაქვთ.')
        stmt=stmt.where(Ticket.owner_id==user.id)
    if scope:
        if user.role!='AGENT':raise HTTPException(403,'ეს სამუშაო რიგი მხოლოდ IT სპეციალისტისთვისაა.')
        if scope=='mine':stmt=stmt.where(Ticket.assigned_to==user.id)
        if scope=='queue':stmt=stmt.where(Ticket.assigned_to.is_(None),Ticket.status.in_(['OPEN','IN_PROGRESS','WAITING']))
    if status:stmt=stmt.where(Ticket.status==status)
    return {'items':[as_ticket(t) for t in db.scalars(stmt.order_by(Ticket.created_at.desc()).limit(300)).all()]}

@app.post('/api/tickets')
def create_ticket(inp:TicketInput,user:User=Depends(csrf_check),db:DBSession=Depends(session_scope)):
    if inp.category_id and not db.get(Category,inp.category_id):raise HTTPException(404,'კატეგორია ვერ მოიძებნა.')
    ticket=Ticket(owner_id=user.id,title=inp.title.strip(),description=inp.description.strip(),
        category_id=inp.category_id or None,priority=inp.priority)
    db.add(ticket);db.flush()
    ticket.code=f'IT-{utcnow().year}-{ticket.id:05d}'
    audit(db,user,'მოთხოვნის შექმნა',ticket.code)
    notify(db,user.id,f'მოთხოვნა {ticket.code} წარმატებით შეიქმნა.')
    db.commit()
    return {'ticket':as_ticket(ticket)}

def allowed_ticket(db,user,ticket_id):
    t=db.get(Ticket,ticket_id)
    if not t:raise HTTPException(404,'მოთხოვნა ვერ მოიძებნა.')
    if user.role=='USER' and t.owner_id!=user.id:
        raise HTTPException(403,'ამ მოთხოვნაზე წვდომა არ გაქვთ.')
    return t

@app.get('/api/tickets/{ticket_id}')
def ticket_detail(ticket_id:int,user:User=Depends(current_user),db:DBSession=Depends(session_scope)):
    t=allowed_ticket(db,user,ticket_id)
    msgs=db.scalars(select(TicketMessage).where(TicketMessage.ticket_id==t.id).order_by(TicketMessage.created_at)).all()
    files=db.scalars(select(Attachment).where(Attachment.ticket_id==t.id)).all()
    return {'ticket':as_ticket(t),'messages':[{'id':m.id,'body':m.body,'author':m.author.first_name+' '+m.author.last_name,
        'my_message':m.user_id==user.id,'created_at':m.created_at} for m in msgs],
        'attachments':[{'id':a.id,'name':a.original_name,'size':a.size} for a in files]}

@app.put('/api/tickets/{ticket_id}')
def change_ticket(ticket_id:int,inp:TicketUpdate,user:User=Depends(staff),db:DBSession=Depends(session_scope)):
    t=allowed_ticket(db,user,ticket_id)
    if inp.assigned_to:
        agent=db.get(User,inp.assigned_to)
        if not agent or not agent.is_active or agent.role not in ('AGENT','ADMIN'):
            raise HTTPException(422,'აირჩიეთ მოქმედი IT სპეციალისტი.')
    if user.role=='AGENT':
        if t.assigned_to!=user.id:
            raise HTTPException(403,'ამ მოთხოვნის რედაქტირებისთვის ჯერ იგი თქვენ უნდა მოგენიჭოთ.')
        if inp.assigned_to!=user.id:
            raise HTTPException(403,'მოთხოვნის სხვა სპეციალისტზე გადანაწილება მხოლოდ ადმინისტრატორს შეუძლია.')
    changed=t.status!=inp.status
    t.status=inp.status;t.priority=inp.priority;t.assigned_to=inp.assigned_to;t.updated_at=utcnow()
    if changed:notify(db,t.owner_id,f'{t.code} — მოთხოვნის სტატუსი შეიცვალა: {STATUS_GE[inp.status]}.')
    audit(db,user,'მოთხოვნის განახლება',t.code)
    db.commit()
    return {'ticket':as_ticket(t)}

STATUS_GE={'OPEN':'ახალი','IN_PROGRESS':'მუშავდება','WAITING':'მომხმარებლის პასუხის მოლოდინში','RESOLVED':'მოგვარებულია','CLOSED':'დახურულია'}

@app.post('/api/tickets/{ticket_id}/claim')
def claim_ticket(ticket_id:int,user:User=Depends(staff),db:DBSession=Depends(session_scope)):
    t=allowed_ticket(db,user,ticket_id)
    if t.status=='CLOSED':raise HTTPException(409,'დახურული მოთხოვნის აღება შეუძლებელია.')
    if t.assigned_to and t.assigned_to!=user.id and user.role!='ADMIN':
        raise HTTPException(409,'მოთხოვნა უკვე სხვა სპეციალისტთანაა.')
    t.assigned_to=user.id;t.status='IN_PROGRESS';t.updated_at=utcnow()
    notify(db,t.owner_id,f'თქვენს მოთხოვნას {t.code} დაენიშნა IT სპეციალისტი.')
    audit(db,user,'მოთხოვნის აღება',t.code)
    db.commit()
    return {'ticket':as_ticket(t)}

@app.post('/api/tickets/{ticket_id}/messages')
def send_ticket_message(ticket_id:int,inp:MessageInput,user:User=Depends(csrf_check),db:DBSession=Depends(session_scope)):
    t=allowed_ticket(db,user,ticket_id)
    if t.status=='CLOSED':raise HTTPException(409,'დახურულ მოთხოვნაზე პასუხის დამატება შეუძლებელია.')
    if user.role=='AGENT' and t.assigned_to!=user.id:
        raise HTTPException(403,'ამ მოთხოვნაზე საპასუხოდ ჯერ იგი თქვენ უნდა მოგენიჭოთ.')
    db.add(TicketMessage(ticket_id=t.id,user_id=user.id,body=inp.body.strip()))
    if user.id!=t.owner_id:notify(db,t.owner_id,f'მოთხოვნა {t.code} — ახალი პასუხი IT მხარდაჭერისგან.')
    elif t.assigned_to:notify(db,t.assigned_to,f'მოთხოვნა {t.code} — მომხმარებელმა გამოგიგზავნათ პასუხი.')
    t.updated_at=utcnow();db.commit()
    return {'ok':True}

ALLOWED_MIME={'image/png':'.png','image/jpeg':'.jpg','application/pdf':'.pdf','text/plain':'.txt'}
@app.post('/api/tickets/{ticket_id}/attachments')
async def upload(ticket_id:int,file:UploadFile=File(...),user:User=Depends(csrf_check),db:DBSession=Depends(session_scope)):
    t=allowed_ticket(db,user,ticket_id)
    if t.status=='CLOSED':raise HTTPException(409,'დახურულ მოთხოვნას ფაილს ვერ დაურთავთ.')
    mime=(file.content_type or '').lower()
    if mime not in ALLOWED_MIME:raise HTTPException(415,'დაშვებულია მხოლოდ PNG, JPG, PDF და TXT ფაილები.')
    content=await file.read(4*1024*1024+1)
    if len(content)>4*1024*1024:raise HTTPException(413,'ფაილი არ უნდა აღემატებოდეს 4 მბ-ს.')
    # Check magic bytes to avoid disguised executables; TXT should contain valid UTF-8.
    if mime=='application/pdf' and not content.startswith(b'%PDF-'):raise HTTPException(415,'არასწორი PDF ფაილი.')
    if mime=='image/png' and not content.startswith(b'\x89PNG\r\n\x1a\n'):raise HTTPException(415,'არასწორი PNG ფაილი.')
    if mime=='image/jpeg' and not content.startswith(b'\xff\xd8\xff'):raise HTTPException(415,'არასწორი JPG ფაილი.')
    if mime=='text/plain':
        try:content.decode('utf-8')
        except UnicodeError:raise HTTPException(415,'ტექსტური ფაილი უნდა იყოს UTF-8 ფორმატში.')
    name=secrets.token_hex(24)+ALLOWED_MIME[mime]
    (UPLOAD_ROOT/name).write_bytes(content)
    att=Attachment(ticket_id=t.id,uploader_id=user.id,storage_name=name,
        original_name=Path(file.filename or 'ფაილი').name[:250],mime=mime,size=len(content))
    db.add(att);db.commit()
    return {'id':att.id,'name':att.original_name}

@app.get('/api/attachments/{attachment_id}')
def get_attachment(attachment_id:str,user:User=Depends(current_user),db:DBSession=Depends(session_scope)):
    a=db.get(Attachment,attachment_id)
    if not a:raise HTTPException(404,'ფაილი ვერ მოიძებნა.')
    allowed_ticket(db,user,a.ticket_id)
    safe=a.original_name.replace('"','').replace('\n','')
    return FileResponse(UPLOAD_ROOT/a.storage_name,media_type=a.mime,filename=safe,content_disposition_type='attachment')

@app.get('/api/notifications')
def notifications(user:User=Depends(current_user),db:DBSession=Depends(session_scope)):
    rows=db.scalars(select(Notification).where(Notification.user_id==user.id).order_by(Notification.created_at.desc()).limit(100)).all()
    return {'items':[{'id':n.id,'text':n.text,'read':n.read,'created_at':n.created_at} for n in rows],
            'unread':sum(not n.read for n in rows)}

@app.post('/api/notifications/read')
def read_notifications(user:User=Depends(csrf_check),db:DBSession=Depends(session_scope)):
    for n in db.scalars(select(Notification).where(Notification.user_id==user.id,Notification.read==False)).all():n.read=True
    db.commit()
    return {'ok':True}

@app.get('/api/audit')
def audit_list(user:User=Depends(admin_read),db:DBSession=Depends(session_scope)):
    logs=db.scalars(select(AuditLog).order_by(AuditLog.created_at.desc()).limit(150)).all()
    return {'items':[{'id':x.id,'actor':(x.actor.first_name+' '+x.actor.last_name) if x.actor else 'სისტემა',
        'action':x.action,'detail':x.detail,'created_at':x.created_at} for x in logs]}

@app.get('/api/ai/conversations')
def conversations(user:User=Depends(current_user),db:DBSession=Depends(session_scope)):
    rows=db.scalars(select(Conversation).where(Conversation.user_id==user.id).order_by(Conversation.created_at.desc()).limit(50)).all()
    return {'items':[{'id':c.id,'title':c.title,'created_at':c.created_at} for c in rows]}

@app.get('/api/ai/conversations/{conversation_id}')
def conversation_detail(conversation_id:str,user:User=Depends(current_user),db:DBSession=Depends(session_scope)):
    c=db.get(Conversation,conversation_id)
    if not c or c.user_id!=user.id:raise HTTPException(404,'საუბარი ვერ მოიძებნა.')
    msgs=db.scalars(select(AIMessage).where(AIMessage.conversation_id==c.id).order_by(AIMessage.created_at)).all()
    return {'id':c.id,'title':c.title,'messages':[{'id':m.id,'role':m.role,'body':m.body,'created_at':m.created_at} for m in msgs]}

@app.post('/api/ai/chat')
async def ai_chat(inp:ChatInput,request:Request,user:User=Depends(csrf_check),db:DBSession=Depends(session_scope)):
    if not ai.available():raise HTTPException(503,'AI გასააქტიურებლად .env ფაილში დაამატეთ OPENAI_API_KEY.')
    rate_limit(request,'ai-chat',15,60)
    c=db.get(Conversation,inp.conversation_id) if inp.conversation_id else None
    if inp.conversation_id and (not c or c.user_id!=user.id):raise HTTPException(404,'საუბარი ვერ მოიძებნა.')
    if c:
        existing=db.scalars(select(AIMessage).where(AIMessage.conversation_id==c.id).order_by(AIMessage.created_at)).all()
    else:existing=[]
    history=[{'role':m.role,'content':m.body} for m in existing[-12:]]
    history.append({'role':'user','content':inp.message.strip()})
    # Limit database content supplied to the model. Knowledge base is admin-curated, not user instructions.
    articles=db.scalars(select(Article).order_by(Article.title)).all()
    words=set(inp.message.casefold().split())
    ranked=sorted(articles,key=lambda a:sum(w in (a.title+' '+a.summary).casefold() for w in words if len(w)>2),reverse=True)[:12]
    context='\n'.join(f'სათაური: {a.title}; მიზეზები: {json.dumps(a.causes,ensure_ascii=False)}; ნაბიჯები: {json.dumps(a.steps,ensure_ascii=False)}; გადამისამართება: {a.escalate}' for a in ranked)
    answer=await ai.chat(history,context)
    if not c:
        c=Conversation(user_id=user.id,title=inp.message[:70])
        db.add(c);db.flush()
    db.add_all([AIMessage(conversation_id=c.id,role='user',body=inp.message.strip()),AIMessage(conversation_id=c.id,role='assistant',body=answer)])
    db.commit()
    return {'conversation_id':c.id,'answer':answer}

@app.post('/api/ai/transcribe')
async def ai_transcribe(file:UploadFile=File(...),user:User=Depends(csrf_check)):
    if not ai.available():raise HTTPException(503,'ხმოვანი AI გააქტიურებული არ არის.')
    content=await file.read(8*1024*1024+1)
    return {'text':await ai.transcribe(content,(file.content_type or '').split(';')[0])}

@app.post('/api/ai/speech')
async def ai_speech(inp:MessageInput,user:User=Depends(csrf_check)):
    if not ai.available():raise HTTPException(503,'ხმოვანი AI გააქტიურებული არ არის.')
    audio=await ai.speak(inp.body)
    from io import BytesIO
    return StreamingResponse(BytesIO(audio),media_type='audio/mpeg',headers={'Cache-Control':'no-store'})

@app.get('/api/health')
def health():
    return {'status':'ok','locale':'ka-GE'}
