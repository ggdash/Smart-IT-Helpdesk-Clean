# Smart IT Helpdesk — GitHub-ზე სწორად ატვირთვა (Windows)

**ეს არის ახალი, სუფთა განთავსების პაკეტი.** ძველი არასწორად ატვირთული ფაილები არ გამოიყენოთ. საიტის კოდი და სამი პორტალი შენარჩუნებულია, მაგრამ GitHub-ისა და Railway-ის განთავსება ნულიდან იწყება.

## ნაბიჯი A — ZIP და შემოწმება

1. ZIP ამოარქივეთ Windows Explorer-ში: **Right click → Extract All**.
2. გახსენით ამოღებული `Smart_IT_Helpdesk` საქაღალდე.
3. გაუშვით `CHECK_STRUCTURE_WINDOWS.bat`. უნდა გამოჩნდეს `[OK] PROJECT STRUCTURE IS CORRECT`.
4. დააკვირდით: `Smart_IT_Helpdesk\app\main.py` და `Smart_IT_Helpdesk\app\bootstrap_cloud.py` უნდა არსებობდეს. **არ გადმოიტანოთ ამ საქაღალდის შიგნით არსებული `.py` ფაილები მთავარ დონეზე.**

## ნაბიჯი B — ახალი GitHub Repository

1. გადადით https://github.com/new და შედით თქვენი ანგარიშით.
2. Repository name: `Smart-IT-Helpdesk-Clean` (სხვა სახელიც შეიძლება, მაგრამ ამ ინსტრუქციაში ეს გამოიყენება).
3. Visibility: **Private**.
4. **არ მონიშნოთ** Add README, Add .gitignore ან Choose a license — საცავი იყოს ცარიელი.
5. დააჭირეთ **Create repository**.
6. **არ ატვირთოთ ფაილები GitHub-ის ვებგვერდიდან**: წინა ჯერზე ამ გზით `app` საქაღალდის ფაილები გაიფანტა.

## ნაბიჯი C — GitHub Desktop-ით ატვირთვა (მნიშვნელოვანი)

1. ჩამოტვირთეთ და დააყენეთ https://desktop.github.com/ .
2. გახსენით GitHub Desktop და შედით GitHub ანგარიშით (File → Options → Accounts, ან შესვლის ღილაკი).
3. აირჩიეთ **File → Clone repository... → URL**.
4. URL: `https://github.com/ggdash/Smart-IT-Helpdesk-Clean` (თუ სხვა სახელი აირჩიეთ, გამოიყენეთ თქვენი რეალური URL).
5. მიუთითეთ ადგილობრივი საქაღალდე, მაგალითად `C:\Users\<username>\Documents\GitHub` და დააჭირეთ **Clone**.
6. GitHub Desktop-ში აირჩიეთ **Repository → Show in Explorer**. გაიხსნება `Smart-IT-Helpdesk-Clean` საქაღალდე. ის ჯერ ცარიელია (შესაძლოა დამალული `.git` შეიცავდეს).
7. **გახსენით სხვა File Explorer ფანჯარაში ZIP-იდან ამოღებული `Smart_IT_Helpdesk` საქაღალდე**.
8. ამ საქაღალდეში დააჭირეთ **Ctrl+A**, შემდეგ **Ctrl+C**.
9. დაბრუნდით GitHub Desktop-ის გახსნილ `Smart-IT-Helpdesk-Clean` საქაღალდეში და დააჭირეთ **Ctrl+V**. **არ წაშალოთ `.git` საქაღალდე** და **არ გადაიტანოთ შიგნით ერთი დამატებითი `Smart_IT_Helpdesk` საქაღალდე**; გადაიტანეთ მხოლოდ მისი *შიგთავსი*, სადაც `app` საქაღალდე ცალკე ელემენტია.
10. შედეგი უნდა იყოს:

```
Smart-IT-Helpdesk-Clean/        <-- GitHub repository root
├── app/
│   ├── __init__.py
│   ├── bootstrap_cloud.py
│   ├── main.py
│   ├── db.py
│   ├── static/
│   └── migrations/
├── Dockerfile
├── railway.json
├── requirements.txt
├── .dockerignore
├── .gitignore
├── .env.example
└── CHECK_STRUCTURE_WINDOWS.bat
```

11. დაბრუნდით **GitHub Desktop**-ში. `Changes` ჩანართში გამოჩნდება ფაილები, მათ შორის `app/main.py` და `app/bootstrap_cloud.py` (არ უნდა ეწეროს მარტო `main.py`!).
12. ქვედა მარცხენა **Summary** ველში ჩაწერეთ `Initial clean deployment` და დააჭირეთ **Commit to main**.
13. ზედა ღილაკზე დააჭირეთ **Push origin** (ან **Publish branch**).
14. ბრაუზერში გახსენით `https://github.com/ggdash/Smart-IT-Helpdesk-Clean`. მთავარ გვერდზე უნდა ჩანდეს `app` **საქაღალდე**, ხოლო `Dockerfile` — ცალკე ფაილი. შედით `app`-ში: უნდა გამოჩნდეს `bootstrap_cloud.py` და `main.py`.

## ნაბიჯი D — Railway (GitHub-ის შემდეგ)

1. Railway-ში *ჯერ არ წაშალოთ* არსებული PostgreSQL ან Volume. ახალი კოდის გამოსაცდელად გამოიყენეთ ახალი აპლიკაციის სერვისი ან შეცვალეთ ძველი აპლიკაციის წყარო მხოლოდ მას შემდეგ, რაც GitHub სტრუქტურა სწორია.
2. გახსენით Railway პროექტი → **New → GitHub Repo** → `Smart-IT-Helpdesk-Clean`.
3. **Service → Settings → Build**: Builder იყოს **Dockerfile**, Dockerfile Path — `Dockerfile`, Root Directory — `/` ან ცარიელი; **Custom Start Command** — ცარიელი. არასოდეს ჩაწეროთ `python -m app.bootstrap_cloud` მხოლოდ როგორც დამოუკიდებელი Start Command, რადგან Dockerfile თვითონ უზრუნველყოფს სრულ გაშვებას.
4. მონაცემთა ბაზის სერვისი სახელით `Postgres` თუ უკვე გაქვთ, შეგიძლიათ მას დაუკავშიროთ ახალი აპლიკაცია Railway Variables-ში. არ გახადოთ Postgres საჯარო.
5. ამავე აპლიკაციის **Variables**:
   - `APP_ENV=production`
   - `DATABASE_URL=${{Postgres.DATABASE_URL}}` *(თუ Postgres სერვისს სხვა სახელი აქვს, შეასწორეთ)*
   - `INITIAL_ADMIN_EMAIL=შენი_ელფოსტა`
   - `INITIAL_ADMIN_PASSWORD=ახალი_ძლიერი_პაროლი_მინიმუმ_12_სიმბოლო`
   - `INITIAL_ADMIN_FIRST_NAME=ადმინისტრატორი`
   - `INITIAL_ADMIN_LAST_NAME=მომხმარებელი`
   - `UPLOAD_DIR=/data/uploads` *(თუ Volume `/data`-ზეა მიმაგრებული)*
   - `PUBLIC_BASE_URL=https://თქვენი-ნამდვილი-railway-domain.up.railway.app` *(შეავსეთ დომენის შექმნის შემდეგ)*
6. აპლიკაციის **Volume mount path**: `/data` (არა `/app`, არც `/opt/smart-it-helpdesk`); საჭირო თუ გაქვთ ატვირთული ფაილები. Postgres-ს თავისი საცავი უნდა ჰქონდეს.
7. **Deployments → Build Logs**: მოძებნეთ `APP_IMPORT_OK` — ეს ადასტურებს, რომ ფაილები სწორად აიტვირთა და Python პოულობს `app` პაკეტს.
8. **Deploy Logs**: შეამოწმეთ `Uvicorn running on http://0.0.0.0:...`; და **Settings → Networking → Generate Domain**. Target Port მიუთითეთ სერვერის რეალურ პორტზე (ნაგულისხმევად 3000).
9. წარმატებით ADMIN ანგარიშში შესვლის შემდეგ წაშალეთ `INITIAL_ADMIN_PASSWORD` Railway Variables-იდან. ახალი ცარიელი ბაზის შემთხვევაში საწყისი ანგარიში თავიდან შეიქმნება; თუ ძველი Postgres გამოიყენეთ და ADMIN უკვე არსებობს, იგივე მონაცემები შენარჩუნდება.

## უსაფრთხოება

- **არ ატვირთოთ GitHub-ზე** `.env`, API გასაღებები, პაროლები, `data/*.sqlite3`, რეალური `uploads`, პერსონალური მონაცემები.
- ამ ვერსიაში საჯარო რეგისტრაცია ჩართულია; რეალური მომხმარებლების დამატებამდე აუცილებელია უსაფრთხოების გადამოწმება.
- Railway-ზე არ გააზიაროთ Variables-ის სქრინშოთები პაროლებით ან მონაცემთა ბაზის URI-ებით.
- ლოკალური SQLite ანგარიშები PostgreSQL-ში თავისით არ გადაიტანება.
- Railway-ს შეიძლება ჰქონდეს ფასიანი გამოყენება და საჭირო გახდეს ბილინგის კონფიგურაცია.
