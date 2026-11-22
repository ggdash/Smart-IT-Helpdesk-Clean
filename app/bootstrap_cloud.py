"""Create the first cloud administrator from temporary, secret platform env vars."""
import os
from sqlalchemy import select
from .db import Base, engine, SessionLocal
from .models import User
from .security import hash_password
from .seed import seed


def main():
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed(db)
        if db.scalar(select(User.id).where(User.role=='ADMIN')) is not None:
            print('ADMIN ანგარიში უკვე არსებობს.')
            return
        email=os.getenv('INITIAL_ADMIN_EMAIL','').strip().lower()
        password=os.getenv('INITIAL_ADMIN_PASSWORD','')
        first=os.getenv('INITIAL_ADMIN_FIRST_NAME','ადმინისტრატორი').strip()
        last=os.getenv('INITIAL_ADMIN_LAST_NAME','მომხმარებელი').strip()
        if not (email and '@' in email and '.' in email.split('@')[-1] and first and last and 12<=len(password)<=128):
            raise RuntimeError('პირველი გაშვებისას მიუთითეთ საიდუმლო INITIAL_ADMIN_EMAIL და INITIAL_ADMIN_PASSWORD (მინ. 12 სიმბოლო).')
        if db.scalar(select(User.id).where(User.email==email)):
            raise RuntimeError('ეს ელფოსტა უკვე ეკუთვნის USER ანგარიშს. გამოიყენეთ სხვა ადმინისტრატორის ელფოსტა.')
        db.add(User(first_name=first,last_name=last,email=email,password_hash=hash_password(password),role='ADMIN',department='ადმინისტრაცია'))
        db.commit()
        print('პირველი ADMIN ანგარიში უსაფრთხოდ შეიქმნა. წაშალეთ INITIAL_ADMIN_PASSWORD ჰოსტინგის პარამეტრებიდან.')

if __name__=='__main__':
    main()
