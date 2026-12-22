FROM python:3.12-slim

WORKDIR /app/daemon

COPY daemon/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY daemon/ ./

EXPOSE 8000 8001
