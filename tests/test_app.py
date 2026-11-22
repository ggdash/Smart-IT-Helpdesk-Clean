"""Backend integration tests (run without OpenAI API or Docker)."""
import os
import tempfile
os.environ['DATABASE_URL']='sqlite:///'+os.path.join(tempfile.gettempdir(),'smart_it_helpdesk_test.sqlite3')
os.environ.pop('OPENAI_API_KEY',None)
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.db import Base,engine,SessionLocal
from app.models import User
from app.security import hash_password, RATE

PW='Safe-Test-Password-2026!'

@pytest.fixture
def client():
    RATE.clear()  # isolate per-IP login/register test rate limits
    Base.metadata.drop_all(bind=engine)
    with TestClient(app) as c:
        yield c

def register(c,email='user@test.ge',first='ლაშა'):
    r=c.post('/api/auth/register',json={'first_name':first,'last_name':'სატესტო','email':email,'password':PW,'department':'IT'})
    assert r.status_code==200,r.text
    return r.json()['user']

def csrf(c):
    r=c.get('/api/auth/me')
    assert r.status_code==200
    return {'X-CSRF-Token':r.json()['csrf']}

def add_admin():
    with SessionLocal() as db:
        db.add(User(first_name='ადმინისტრატორი',last_name='სატესტო',email='admin@test.ge',password_hash=hash_password(PW),role='ADMIN',department='IT'))
        db.commit()

def login_admin(c):
    r=c.post('/api/auth/login',json={'email':'admin@test.ge','password':PW})
    assert r.status_code==200,r.text
    return csrf(c)

def test_register_and_authorization(client):
    register(client)
    h=csrf(client)
    assert client.get('/api/users').status_code==403
    assert client.get('/api/articles').status_code==200
    assert client.post('/api/tickets',json={'title':'პრობლემა პრინტერზე','description':'პრინტერი არ ბეჭდავს'}).status_code==403
    assert client.post('/api/ai/chat',headers=h,json={'message':'მაქვს Wi-Fi პრობლემა'}).status_code==503
    assert client.get('/api/categories').json()['items']
    assert len(client.get('/api/articles').json()['items'])>=20
    client.post('/api/auth/logout',headers=h)
    assert client.get('/api/auth/me').status_code==401

def test_admin_user_create_edit_and_disable(client):
    add_admin();h=login_admin(client)
    r=client.post('/api/users',headers=h,json={'first_name':'მარიამ','last_name':'მაისურაძე','email':'agent@test.ge','password':PW,'role':'AGENT','department':'ქსელი'})
    assert r.status_code==200,r.text
    agent_id=r.json()['user']['id']
    assert client.get('/api/users').status_code==200
    edit={'first_name':'მარიამ','last_name':'მაისურაძე','role':'AGENT','department':'ქსელი','is_active':False}
    r=client.put('/api/users/'+agent_id,headers=h,json=edit)
    assert r.status_code==200,r.text
    assert not r.json()['user']['is_active']
    assert client.post('/api/auth/login',json={'email':'agent@test.ge','password':PW}).status_code==403

def test_ticket_workflow_and_permissions(client):
    first=register(client,'first@test.ge')
    h=csrf(client)
    r=client.post('/api/tickets',headers=h,json={'title':'პრინტერი არ ბეჭდავს','description':'ბეჭდვის მოთხოვნა ვერ სრულდება','priority':'HIGH'})
    assert r.status_code==200,r.text
    ticket=r.json()['ticket']
    assert ticket['code'].startswith('IT-')
    assert client.post('/api/tickets/'+str(ticket['id'])+'/messages',headers=h,json={'body':'შეტყობინება'}).status_code==200
    assert len(client.get('/api/tickets/'+str(ticket['id'])).json()['messages'])==1
    client.post('/api/auth/logout',headers=h)
    register(client,'second@test.ge')
    assert client.get('/api/tickets/'+str(ticket['id'])).status_code==403
    assert not client.get('/api/tickets').json()['items']
    h2=csrf(client)
    assert client.put('/api/tickets/'+str(ticket['id']),headers=h2,json={'status':'CLOSED','priority':'NORMAL'}).status_code==403
    add_admin();client.post('/api/auth/logout',headers=h2)
    ha=login_admin(client)
    r=client.put('/api/tickets/'+str(ticket['id']),headers=ha,json={'status':'RESOLVED','priority':'HIGH','assigned_to':None})
    assert r.status_code==200,r.text
    assert r.json()['ticket']['status']=='RESOLVED'
    assert client.get('/api/stats').json()['total_users']==3

def test_admin_articles_and_notifications(client):
    add_admin();h=login_admin(client)
    category_id=client.get('/api/categories').json()['items'][0]['id']
    payload={'category_id':category_id,'title':'სატესტო დიაგნოსტიკა','summary':'სატესტო სტატია','causes':['მიზეზი'],'steps':['შეამოწმეთ ფიზიკური კავშირი.'],'verify':'მუშაობს.','escalate':'მიმართეთ IT-ს.'}
    r=client.post('/api/articles',headers=h,json=payload)
    assert r.status_code==200,r.text
    article_id=r.json()['article']['id']
    payload['title']='რედაქტირებული დიაგნოსტიკა'
    assert client.put('/api/articles/'+article_id,headers=h,json=payload).status_code==200
    assert client.delete('/api/articles/'+article_id,headers=h).status_code==200
    assert client.get('/api/audit').status_code==200
    assert client.post('/api/notifications/read',headers=h).status_code==200

def test_password_reset_terminal_link_security(client):
    register(client,'reset@test.ge')
    assert client.post('/api/auth/forgot',json={'email':'reset@test.ge'}).status_code==200
    assert client.post('/api/auth/reset',json={'token':'fake','new_password':PW}).status_code==400
    assert 'token' not in str(client.post('/api/auth/forgot',json={'email':'unknown@test.ge'}).json())


def test_role_workspaces_permissions_and_ticket_queues(client):
    """End-to-end access boundaries for admin / specialist / ordinary user."""
    register(client,'work-user@test.ge')
    user_headers=csrf(client)
    new_ticket=client.post('/api/tickets',headers=user_headers,json={
        'title':'ინტერნეტი არ მუშაობს','description':'ქსელის კავშირი დაკარგულია და ვერ ვხსნი ვებგვერდებს.'
    })
    assert new_ticket.status_code==200,new_ticket.text
    tid=new_ticket.json()['ticket']['id']
    assert client.get('/api/tickets?scope=queue').status_code==403
    assert client.get('/api/stats').json()['total_tickets']==1
    assert client.get('/api/stats').json()['total_users'] is None
    client.post('/api/auth/logout',headers=user_headers)

    add_admin(); ha=login_admin(client)
    assert client.get('/api/stats').json()['total_users']==2
    agent=client.post('/api/users',headers=ha,json={
        'first_name':'თემო','last_name':'სპეციალისტი','email':'worker@test.ge',
        'password':PW,'role':'AGENT','department':'IT'
    })
    assert agent.status_code==200,agent.text
    agent_id=agent.json()['user']['id']
    assert client.get('/api/audit').status_code==200
    assert client.get('/api/tickets?scope=queue').status_code==403
    client.post('/api/auth/logout',headers=ha)

    r=client.post('/api/auth/login',json={'email':'worker@test.ge','password':PW})
    assert r.status_code==200,r.text
    hs=csrf(client)
    assert client.get('/api/auth/me').json()['user']['role']=='AGENT'
    assert client.get('/api/users').status_code==403
    assert client.get('/api/audit').status_code==403
    stats=client.get('/api/stats').json()
    assert stats['my_assigned']==0 and stats['unassigned_open']==1
    assert len(client.get('/api/tickets?scope=queue').json()['items'])==1
    assert not client.get('/api/tickets?scope=mine').json()['items']
    update={'status':'IN_PROGRESS','priority':'NORMAL','assigned_to':agent_id}
    assert client.put(f'/api/tickets/{tid}',headers=hs,json=update).status_code==403
    assert client.post(f'/api/tickets/{tid}/messages',headers=hs,json={'body':'მანამდე პასუხი'}).status_code==403
    claimed=client.post(f'/api/tickets/{tid}/claim',headers=hs)
    assert claimed.status_code==200,claimed.text
    assert claimed.json()['ticket']['assigned_to']==agent_id
    assert client.get('/api/stats').json()['my_assigned']==1
    assert not client.get('/api/tickets?scope=queue').json()['items']
    assert len(client.get('/api/tickets?scope=mine').json()['items'])==1
    assert client.post(f'/api/tickets/{tid}/messages',headers=hs,json={'body':'შევამოწმებ ქსელს'}).status_code==200
    updated=client.put(f'/api/tickets/{tid}',headers=hs,json={'status':'RESOLVED','priority':'NORMAL','assigned_to':agent_id})
    assert updated.status_code==200,updated.text
    assert client.get('/api/stats').json()['my_assigned']==0
    assert client.get('/api/tickets?scope=unknown').status_code==422


def test_agent_cannot_take_or_modify_others_assigned_ticket(client):
    register(client,'reporter@test.ge')
    hu=csrf(client)
    ticket=client.post('/api/tickets',headers=hu,json={
        'title':'კომპიუტერი ვერ ირთვება','description':'დაკვირვების შემდეგ სისტემა არ იტვირთება.'
    }).json()['ticket']
    client.post('/api/auth/logout',headers=hu)
    add_admin(); ha=login_admin(client)
    agent_ids=[]
    for i in range(2):
        r=client.post('/api/users',headers=ha,json={
            'first_name':'დავით','last_name':f'ტექნიკოსი{i}', 'email':f'agent{i}@test.ge',
            'password':PW,'role':'AGENT','department':'IT'
        })
        assert r.status_code==200,r.text
        agent_ids.append(r.json()['user']['id'])
    r=client.put(f'/api/tickets/{ticket["id"]}',headers=ha,json={
        'status':'IN_PROGRESS','priority':'NORMAL','assigned_to':agent_ids[0]
    })
    assert r.status_code==200,r.text
    client.post('/api/auth/logout',headers=ha)
    client.post('/api/auth/login',json={'email':'agent1@test.ge','password':PW})
    h=csrf(client)
    assert client.get('/api/tickets?scope=mine').json()['items']==[]
    assert client.post(f'/api/tickets/{ticket["id"]}/claim',headers=h).status_code==409
    assert client.put(f'/api/tickets/{ticket["id"]}',headers=h,json={
        'status':'RESOLVED','priority':'HIGH','assigned_to':agent_ids[1]
    }).status_code==403
    assert client.post(f'/api/tickets/{ticket["id"]}/messages',headers=h,json={'body':'არ უნდა დაიწეროს'}).status_code==403
