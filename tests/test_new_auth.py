"""Additive auth flows: new tables only, preserve existing users."""
import os
import tempfile
os.environ['DATABASE_URL']='sqlite:///'+os.path.join(tempfile.gettempdir(),'smart_it_helpdesk_test.sqlite3')
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from app.main import app
from app.db import Base, engine, SessionLocal
from app.models import User,EmailVerification,GoogleIdentity
from app.security import RATE,hash_password,verify_password

PW='Valid-Test-Password-2026!'
@pytest.fixture
def client(monkeypatch):
    RATE.clear()
    Base.metadata.drop_all(bind=engine)
    monkeypatch.delenv('APP_ENV',raising=False)
    monkeypatch.delenv('GOOGLE_CLIENT_ID',raising=False)
    with TestClient(app,base_url="https://testserver") as c: yield c

def payload(email='new@test.ge',password=PW):
    return dict(first_name='ნინო',last_name='ტესტი',email=email,password=password,department='IT')

def test_password_policy_new_registration_and_reset(client):
    for weak in ['short','aaaaaaaaaaaa','alllowercase123!','AlllettersSpecial!']:
        assert client.post('/api/auth/register',json=payload(password=weak)).status_code==422
    assert client.post('/api/auth/register',json=payload()).status_code==200

def test_email_verification_real_code_flow(client,monkeypatch):
    import app.main as main
    sent=[]
    monkeypatch.setenv('APP_ENV','production')
    monkeypatch.setattr(main,'is_email_configured',lambda:True)
    monkeypatch.setattr(main,'send_verification_email',lambda recipient,code,event_id:(sent.append((recipient,code)) or True))
    r=client.post('/api/auth/register',json=payload())
    assert r.status_code==200 and r.json()['verification_required']
    assert len(sent)==1 and sent[0][0]=='new@test.ge'
    assert client.post('/api/auth/login',json=dict(email='new@test.ge',password=PW)).status_code==403
    assert client.post('/api/auth/verify-email',json=dict(email='new@test.ge',code='00000')).status_code==422
    assert client.post('/api/auth/verify-email',json=dict(email='new@test.ge',code='999999' if sent[0][1]!='999999' else '888888')).status_code==400
    r=client.post('/api/auth/verify-email',json=dict(email='new@test.ge',code=sent[0][1]))
    assert r.status_code==200 and r.json()['user']['role']=='USER'
    assert client.get('/api/auth/me').status_code==200
    with SessionLocal() as db:
        assert db.scalar(select(User).where(User.email=='new@test.ge')).is_active

def test_registration_requires_delivery_when_cloud(client,monkeypatch):
    import app.main as main
    monkeypatch.setenv('APP_ENV','production')
    monkeypatch.setattr(main,'is_email_configured',lambda:False)
    assert client.post('/api/auth/register',json=payload()).status_code==503
    with SessionLocal() as db:
        assert not db.scalar(select(User).where(User.email=='new@test.ge'))

def test_google_sso_does_not_silently_elevate_admin(client,monkeypatch):
    import app.main as main
    monkeypatch.setenv('GOOGLE_CLIENT_ID','demo-client-id')
    monkeypatch.setattr(main,'verify_google_id_token',lambda cred,cid:dict(email='google@test.ge',email_verified=True,sub='google-id-01',given_name='ნინო',family_name='ტესტი',iss='https://accounts.google.com'))
    r=client.post('/api/auth/google',json=dict(credential='x'*100))
    assert r.status_code==200 and r.json()['user']['role']=='USER'
    with SessionLocal() as db:
        assert db.get(GoogleIdentity,'google-id-01')
    monkeypatch.setattr(main,'verify_google_id_token',lambda cred,cid:dict(email='admin@test.ge',email_verified=True,sub='google-id-02',iss='https://accounts.google.com'))
    with SessionLocal() as db:
        db.add(User(first_name='ადმინი',last_name='ტესტი',email='admin@test.ge',password_hash=hash_password(PW),role='ADMIN'))
        db.commit()
    assert client.post('/api/auth/google',json=dict(credential='x'*100)).status_code==403

def test_password_reset_via_email_code(client,monkeypatch):
    import app.main as main
    assert client.post('/api/auth/register',json=payload('recover@test.ge')).status_code==200
    sent=[]
    monkeypatch.setenv('APP_ENV','production')
    monkeypatch.setattr(main,'is_email_configured',lambda:True)
    monkeypatch.setattr(main,'send_password_reset_code_email',lambda recipient,code,event_id:(sent.append((recipient,code)) or True))
    r=client.post('/api/auth/forgot',json={'email':'recover@test.ge'})
    assert r.status_code==200 and r.json()['code_mode']
    assert sent and len(sent[-1][1])==6
    assert client.post('/api/auth/reset-with-code',json=dict(email='recover@test.ge',code='0000',new_password='Brand-New-Pass-2026!')).status_code==422
    actual_code=sent[-1][1]
    r=client.post('/api/auth/reset-with-code',json=dict(email='recover@test.ge',code=actual_code,new_password='Brand-New-Pass-2026!'))
    assert r.status_code==200
    assert client.post('/api/auth/login',json=dict(email='recover@test.ge',password='Brand-New-Pass-2026!')).status_code==200
    assert client.post('/api/auth/reset-with-code',json=dict(email='recover@test.ge',code=actual_code,new_password=PW)).status_code==400
