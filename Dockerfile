# Smart IT Helpdesk — production Docker image (Railway)
FROM python:3.13-slim

WORKDIR /opt/smart-it-helpdesk
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/opt/smart-it-helpdesk

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY . .

# Fail at BUILD time if GitHub upload lost the app/ directory.
RUN test -f app/__init__.py && test -f app/bootstrap_cloud.py && test -f app/main.py && \
    python -c "import importlib.util; assert importlib.util.find_spec('app.bootstrap_cloud'); print('APP_IMPORT_OK')"

ENV PORT=3000
EXPOSE 3000
CMD ["sh", "-c", "python -m app.bootstrap_cloud && exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-3000} --proxy-headers"]
