"""Start the local site and open it in the browser after server boot."""
import os
import threading
import webbrowser
from dotenv import load_dotenv
import uvicorn

load_dotenv()
HOST='127.0.0.1'  # Keep localhost-only; avoid accidental exposure on local network.
PORT=int(os.getenv('PORT','3000'))
URL=f'http://{HOST}:{PORT}'
if __name__=='__main__':
    print(f'Smart IT Helpdesk: {URL}')
    print('To stop the server press Ctrl+C. Do not close this window while using the site.')
    threading.Timer(2,lambda:webbrowser.open(URL)).start()
    uvicorn.run('app.main:app',host=HOST,port=PORT,log_level='info')
