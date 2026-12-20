FROM python:3.10-slim
WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd --create-home campus && mkdir uploads && chown campus uploads
COPY app app
COPY alembic alembic
COPY alembic.ini .
USER campus
CMD ["sh","-c","alembic upgrade head && exec uvicorn app.main:app --host 0.0.0.0"]
