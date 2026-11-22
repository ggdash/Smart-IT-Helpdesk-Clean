"""Opt-in real OpenAI integration. This module has no mocked AI responses."""
import os
import httpx
from fastapi import HTTPException

BASE='https://api.openai.com/v1'

def available():
    return bool(os.getenv('OPENAI_API_KEY','').strip())

def headers():
    key=os.getenv('OPENAI_API_KEY','').strip()
    if not key:
        raise HTTPException(503,'AI გასააქტიურებლად საჭიროა OPENAI_API_KEY გარემოს ცვლადი.')
    return {'Authorization':f'Bearer {key}'}

async def chat(history,knowledge):
    intro=("შენ ხარ Smart IT Helpdesk-ის ტექნიკური მხარდაჭერის ასისტენტი. "
           "მომხმარებელს ყოველთვის უპასუხე გამართული ქართულით, მოკლე და უსაფრთხო ნაბიჯებით. "
           "უპირველესად იხელმძღვანელე მოცემული ცოდნის ბაზით. თუ ინფორმაცია არ გაქვს, თქვი, რომ ვერ ადასტურებ და შესთავაზე IT მოთხოვნა. "
           "არ გამოიცნო დიაგნოზი ზედმეტი თავდაჯერებით. არასდროს მოითხოვო პაროლები, ერთჯერადი კოდები ან საიდუმლოები. "
           "არ ურჩიო BIOS-ის შეცვლა, დისკის ფორმატირება, ქსელის ან უსაფრთხოების კონტროლების გვერდის ავლა. "
           "დასვი თითო მნიშვნელოვანი დამატებითი კითხვა. "
           "ცოდნის ბაზა:\n" + knowledge[:10000])
    msgs=[{'role':'system','content':intro}]+history[-14:]
    try:
        async with httpx.AsyncClient(timeout=50.0) as client:
            r=await client.post(BASE+'/chat/completions',headers={**headers(),'Content-Type':'application/json'},
                json={'model':os.getenv('OPENAI_CHAT_MODEL','gpt-4o-mini'),'messages':msgs,'temperature':0.25,'max_tokens':850})
            r.raise_for_status()
            return r.json()['choices'][0]['message']['content']
    except httpx.HTTPStatusError as ex:
        raise HTTPException(502,f'AI სერვისმა დააბრუნა შეცდომა ({ex.response.status_code}). გადაამოწმეთ API პარამეტრები.')
    except (httpx.RequestError,KeyError,IndexError,TypeError):
        raise HTTPException(502,'AI სერვისთან კავშირი ვერ დამყარდა. სცადეთ მოგვიანებით.')

async def transcribe(audio:bytes, mime:str):
    if len(audio)>8*1024*1024:
        raise HTTPException(413,'ჩანაწერი ძალიან დიდია (მაქსიმუმ 8 მბ).')
    if mime not in ('audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav','audio/x-wav'):
        raise HTTPException(415,'აუდიოფაილის ფორმატი არ არის მხარდაჭერილი.')
    try:
        ext='webm' if 'webm' in mime else 'ogg' if 'ogg' in mime else 'wav' if 'wav' in mime else 'mp4' if 'mp4' in mime else 'mp3'
        async with httpx.AsyncClient(timeout=80.0) as client:
            r=await client.post(BASE+'/audio/transcriptions',headers=headers(),
                files={'file':(f'voice.{ext}',audio,mime)},
                data={'model':os.getenv('OPENAI_STT_MODEL','whisper-1'),'language':'ka','response_format':'json'})
            r.raise_for_status()
            return r.json().get('text','')
    except httpx.HTTPStatusError as ex:
        raise HTTPException(502,f'ხმოვანი ამოცნობის შეცდომა ({ex.response.status_code}).')
    except (httpx.RequestError,ValueError):
        raise HTTPException(502,'ხმოვანი ჩანაწერის ამოცნობა ვერ მოხერხდა.')

async def speak(message:str):
    if len(message)>2000:
        message=message[:2000]
    try:
        async with httpx.AsyncClient(timeout=80.0) as client:
            r=await client.post(BASE+'/audio/speech',headers={**headers(),'Content-Type':'application/json'},
                json={'model':os.getenv('OPENAI_TTS_MODEL','tts-1'),'voice':'alloy','input':message,'response_format':'mp3'})
            r.raise_for_status()
            return r.content
    except httpx.HTTPStatusError as ex:
        raise HTTPException(502,f'ხმოვანი პასუხის გენერაციის შეცდომა ({ex.response.status_code}).')
    except httpx.RequestError:
        raise HTTPException(502,'ხმოვანი პასუხის მიღება ვერ მოხერხდა.')
