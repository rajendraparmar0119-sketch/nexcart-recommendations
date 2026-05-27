#!/bin/bash
cd /home/gs/Desktop/rajendra/Learning/python/others/recommendation-system/backend
source venv/bin/activate
pip install -r requirements.txt pydantic-settings scikit-learn pandas
set -a
source .env
set +a
nohup python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 > backend.log 2>&1 &
echo "Script finished, uvicorn launched."
