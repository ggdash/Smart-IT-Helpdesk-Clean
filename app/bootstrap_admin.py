"""Secure, explicit first administrator setup. Run: python -m app.bootstrap_admin"""
import getpass
from sqlalchemy import select
from .db import Base,engine,SessionLocal
from .models import User
from .security import hash_password
from .seed import seed

def main():
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed(db)
        if db.scalar(select(User).where(User.role=='ADMIN')):
            print('ადმინისტრატორი უკვე არსებობს. ახალი საწყისი ანგარიში არ შეიქმნება.')
            return
        print('=== პირველი ადმინისტრატორის შექმნა ===')
        first=input('სახელი: ').strip()
        last=input('გვარი: ').strip()
        email=input('ელფოსტა: ').strip().lower()
        pw=getpass.getpass('პაროლი (მინიმუმ 12 სიმბოლო): ')
        if not first or not last or '@' not in email or len(pw)<12 or len(pw)>128:
            print('მონაცემები არასწორია. ანგარიშის შექმნა გაუქმდა.')
            return
        if db.scalar(select(User).where(User.email==email)):
            print('ამ ელფოსტით ანგარიში უკვე არსებობს.')
            return
        db.add(User(first_name=first,last_name=last,email=email,password_hash=hash_password(pw),role='ADMIN',department='ადმინისტრაცია'))
        db.commit()
        print('ადმინისტრატორი წარმატებით შეიქმნა! ახლა შეგიძლიათ შეხვიდეთ საიტზე.')
if __name__=='__main__':main()
